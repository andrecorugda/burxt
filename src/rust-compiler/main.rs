//! The `burxt` compiler driver.
//!
//! Usage:
//!   burxt lsp                              language server over stdio
//!   burxt where   <import>                 where a package import lands on disk
//!   burxt check <file.bx>                  parse and typecheck only, no codegen
//!   burxt check -                          ... reading the program from stdin
//!   burxt build <file.bx> [link arguments...]   compile to a native executable
//!   burxt run   <file.bx> [link arguments...]   compile, then run it
//!   burxt emit-ir <file.bx>                print the LLVM IR (for the curious)
//!
//! Anything after the source file is handed to the system linker unchanged
//! (`cside.o`, `-lm`, `-L/opt/lib -lfoo`). An `extern fn` declaration is only
//! half of an FFI: the other half is a real object to link against, and Burxt
//! delegates linking to system tools rather than owning it.

mod effects;
mod fmt;
mod ast;
mod manifest;
mod diag;
mod json;
mod lsp;
mod lexer;
mod parser;
mod typeck;
mod codegen;
mod review;
mod schema;

use inkwell::context::Context;
use std::path::Path;
use std::process::Command;

/// The parser, typechecker and codegen all recurse over expression trees, so
/// deeply nested source needs stack. Machine-generated Burxt (and eventually
/// the self-hosted compiler's own output) can nest thousands deep, so run the
/// whole compilation on a thread with a large stack rather than aborting.
const COMPILER_STACK_BYTES: usize = 512 * 1024 * 1024;

fn main() {
    let child = std::thread::Builder::new()
        .stack_size(COMPILER_STACK_BYTES)
        .spawn(compile_main)
        .expect("failed to start the compiler thread");
    match child.join() {
        Ok(()) => {}
        // The thread already reported the failure; don't double-print.
        Err(_) => std::process::exit(101),
    }
}

fn compile_main() {
    let arguments: Vec<String> = std::env::args().collect();

    // `lsp` takes no file: the editor sends the buffers. Handled before the
    // usage check for that reason.
    // C2. `burxt fetch` — the ONLY place this compiler touches the network, and only when asked.
    // Handled here, beside `lsp`, because it takes no source file: it works on the package the
    // current directory is in.
    if arguments.len() == 2 && arguments[1] == "fetch" {
        match manifest::Manifest::discover(Path::new(".")) {
            Err(e) => {
                eprintln!("burxt fetch: {}", e);
                std::process::exit(1);
            }
            Ok(None) => {
                eprintln!(
                    "burxt fetch: no `{}` here or in any directory above. A package declares what \
                     it depends on; without one there is nothing to fetch.",
                    manifest::MANIFEST_NAME
                );
                std::process::exit(1);
            }
            Ok(Some(package)) => match manifest::fetch(&package) {
                Err(e) => {
                    eprintln!("burxt fetch: {}", e);
                    std::process::exit(1);
                }
                Ok(report) => {
                    if report.is_empty() {
                        println!("nothing to fetch — every dependency is a local directory");
                    } else {
                        print!("{}", report);
                        println!("wrote {}", manifest::LOCK_NAME);
                    }
                    return;
                }
            },
        }
    }

    // `burxt new` and `burxt add` — the rest of the package manager, beside `fetch` because they
    // take no source file either. Stage-1 has the same two, printing the same lines.
    if arguments.len() >= 2 && arguments[1] == "add" {
        if arguments.len() < 3 || arguments.len() > 4 {
            eprintln!("usage: burxt add <star|bmx|git-url> [tag]");
            std::process::exit(2);
        }
        if let Err(e) = manifest::add(&arguments[2], arguments.get(3).map(|s| s.as_str())) {
            eprintln!("burxt add: {}", e);
            std::process::exit(1);
        }
        return;
    }
    // `burxt update <package> [tag]`: a name after `update` is a package in this project; nothing,
    // a version or a flag is Burxt itself, below. Stage-1 draws the line in the same place.
    if arguments.len() >= 3
        && (arguments[1] == "update" || arguments[1] == "upgrade")
        && !arguments[2].starts_with('-')
        && !(arguments[2].starts_with(|c: char| c.is_ascii_digit())
             && arguments[2].len() >= 5
             && manifest::tag_version(&arguments[2]).is_some())
    {
        if arguments.len() > 4 {
            eprintln!("usage: burxt update <package> [tag]   (or `burxt update [X.Y.Z]` for Burxt itself)");
            std::process::exit(2);
        }
        if let Err(e) = manifest::update_package(&arguments[2], arguments.get(3).map(|s| s.as_str())) {
            eprintln!("burxt update: {}", e);
            std::process::exit(1);
        }
        return;
    }
    // `burxt update [X.Y.Z]` and `burxt uninstall`: the installer, run again for the place this
    // binary is installed in. Stage-1's `lifecycle_command` is the same, with the Windows branch
    // this build never needs (it does not ship on Windows); `--dry-run` prints the same command.
    if arguments.len() >= 2
        && (arguments[1] == "update" || arguments[1] == "upgrade" || arguments[1] == "uninstall")
    {
        let command = if arguments[1] == "uninstall" { "uninstall" } else { "update" };
        std::process::exit(lifecycle(command, &arguments[2..]));
    }
    if arguments.len() >= 2 && arguments[1] == "new" {
        if arguments.len() != 3 {
            eprintln!("usage: burxt new <name>");
            std::process::exit(2);
        }
        if let Err((code, e)) = manifest::new_project(&arguments[2]) {
            eprintln!("burxt new: {}", e);
            std::process::exit(code);
        }
        return;
    }

    // `burxt where <import>` — where a package import lands on this machine.
    //
    // **Asked for by star-burxt, and the reason is the point.** star reads `.sbmx` files itself, so
    // this compiler never sees them; to publish a reusable component library it has to turn a package
    // name into a directory, which is derived from `burxt.package`, `burxt.lock` and a cache-key rule
    // that is deliberately NOT a contract — `cache_key` is documented as derived rather than stored,
    // readable only so a human browsing the directory can tell what they are looking at. A second
    // implementation of that rule, on the path every user's build takes, is the "two implementations
    // of one thing" failure this repository keeps finding; and the one that already existed could not
    // see a **path** dependency at all, because nothing about one goes near `.burxt/packages`.
    //
    // So the layout stays private and the ANSWER becomes public. It takes the string a `use` takes,
    // rather than a package name and a path to join, so a caller passes through what the user wrote
    // instead of splitting it and rebuilding it — and a bare name is the same question with no rest.
    // Both go through `Manifest::dependency_root`, which every build already depends on: an entry
    // point that could drift from the resolver would recreate the problem one level down.
    if arguments.len() == 3 && arguments[1] == "where" {
        let import = &arguments[2];
        let quit = |message: String| -> ! {
            eprintln!("burxt where: {}", message);
            std::process::exit(1);
        };
        let package = match manifest::Manifest::discover(Path::new(".")) {
            Err(e) => quit(e),
            Ok(None) => quit(format!(
                "no `{}` here or in any directory above. A package import is resolved against the \
                 manifest that declares the dependency; without one there is nothing to resolve.",
                manifest::MANIFEST_NAME
            )),
            Ok(Some(package)) => package,
        };
        let first = import.split('/').next().unwrap_or(import);
        let Some(found) = (match import.split_once('/') {
            Some(_) => package.resolve_package_import(import),
            None => package.dependency_root(import),
        }) else {
            // Naming the manifest that was consulted, because the usual cause is the right question
            // asked in the wrong directory, and a bare "no such dependency" cannot tell you that.
            quit(format!(
                "`{}` is not a dependency of `{}`, declared at {}. `{}` lists: {}",
                first,
                package.name,
                package.root.join(manifest::MANIFEST_NAME).display(),
                manifest::MANIFEST_NAME,
                if package.dependencies.is_empty() {
                    "nothing".to_string()
                } else {
                    package.dependencies.keys().cloned().collect::<Vec<_>>().join(", ")
                }
            ))
        };
        // **Three different absences, three different answers**, because collapsing them is the
        // failure this command was written next to: `burxt lsp` reported an unresolvable import as a
        // syntax error for months because one return value carried two meanings. A dependency that
        // was never fetched, a vendored directory that is not on this machine, and a file that is
        // simply not in the package are three separate mistakes with three separate remedies, and
        // "Run `burxt fetch`" is actively wrong for two of them.
        let root = package.dependency_root(first).expect("the lookup above found it");
        if !root.exists() {
            match &package.dependencies[first].source {
                manifest::Source::Git { .. } => quit(format!(
                    "`{}` needs the dependency `{}`, and it has not been fetched. Run `burxt fetch`.",
                    import, first
                )),
                // `burxt fetch` answers "nothing to fetch — every dependency is a local directory",
                // so sending them there would be a dead end. The directory is the whole problem.
                manifest::Source::Path(dir) => quit(format!(
                    "`{}` is a local directory dependency at `{}`, and {} does not exist. Nothing \
                     can fetch it — either the path in `{}` is wrong or the checkout is missing.",
                    first,
                    dir,
                    // The manifest's directory resolves; the dependency's does not, so canonicalise
                    // the part that exists rather than printing `./../vendor/x` at somebody.
                    std::fs::canonicalize(&package.root)
                        .unwrap_or_else(|_| package.root.clone())
                        .join(dir)
                        .display(),
                    manifest::MANIFEST_NAME
                )),
            }
        }
        if !found.exists() {
            // "present" rather than "fetched": a path dependency is never fetched, and telling
            // someone their vendored directory has been fetched is a small lie that makes them
            // doubt the rest of the sentence.
            let rest = import.split_once('/').map(|(_, rest)| rest).unwrap_or(import);
            quit(format!(
                "`{}` is present and `{}` is not in it. Looked at {}.",
                first,
                rest,
                std::fs::canonicalize(&root).unwrap_or(root).join(rest).display()
            ));
        }
        // Absolute, because the caller is a tool in some other directory. One line, nothing else on
        // stdout: anything a human would like to read here belongs on stderr, or it lands in the
        // variable somebody assigned this to.
        println!(
            "{}",
            std::fs::canonicalize(&found).unwrap_or(found).display()
        );
        return;
    }

    if arguments.len() == 2 && arguments[1] == "lsp" {
        if let Err(e) = lsp::serve() {
            eprintln!("burxt lsp: {}", e);
            std::process::exit(1);
        }
        return;
    }

    // `--version` is a QUESTION, and answering it is a success.
    //
    // It had no arm at all, so it fell through to the usage block below and exited **2** — the code
    // for "you typed something wrong". A caller piping `burxt --version` therefore had to ignore the
    // exit status to read the answer, which is the opposite of what a status is for. Reported
    // against 0.2.0 by a consumer who had been piping it since.
    //
    // stdout, not stderr, for the same reason: this is the output that was asked for, not a
    // diagnostic about the request. The usage block below stays on stderr and keeps exiting 2,
    // because there nothing was answered.
    if arguments.len() == 2 && (arguments[1] == "--version" || arguments[1] == "-V") {
        println!("burxt {}", env!("CARGO_PKG_VERSION"));
        return;
    }

    if arguments.len() < 3 {
        eprintln!("burxt {} — the Burxt compiler", env!("CARGO_PKG_VERSION"));
        eprintln!("usage:");
        eprintln!("  burxt check   <file.bx>                  parse and typecheck only");
        eprintln!("                <file.bx> --json         ... as JSON, for editors and CI");
        eprintln!("                -                        ... reading the program from stdin");
        eprintln!("  burxt lsp                                language server over stdio");
        eprintln!("  burxt new     <name>                     a new project, ready to run");
        eprintln!("  burxt add     <star|bmx|git-url> [tag]   add a package and what it needs");
        eprintln!("  burxt fetch                              get the dependencies, write burxt.lock");
        eprintln!("  burxt update  [X.Y.Z]                    install the newest release, or exactly X.Y.Z");
        eprintln!("  burxt update  <package> [tag]            move a dependency to its newest tag, or to tag");
        eprintln!("  burxt uninstall                          remove this installation");
        eprintln!("  burxt where   <import>                   where a package import lands on disk");
        eprintln!("  burxt build   <file.bx> [link args...]   compile to a native executable");
        eprintln!("                <file.bx> --target <triple> ... an object for another machine");
        eprintln!("                --library <file.bx> -o <x.o> ... an object of `export`s for C to link");
        eprintln!("  burxt run     <file.bx> [link args] [-- program args]   compile then run");
        eprintln!("  burxt emit-ir <file.bx> [--target ...]   print LLVM IR");
        eprintln!("  burxt fmt     <file.bx>...               set indentation, in place");
        eprintln!("                <file.bx>... --check     ... change nothing; exit 1 if it would");
        eprintln!("  burxt layout  <file.bx>                  print class layouts");
        eprintln!("  burxt explain memory <file.bx>           what each function builds");
        // One `eprintln!` per row. These two were a single call holding a raw newline, which
        // read the same on a terminal and broke the scrape: `scripts/site-reference.bx` matches
        // `eprintln!("(  burxt [^"]*)")`, so `[^"]*` ran through the newline and produced one
        // reference row whose "what it does" column was the whole `mcp-schema` line. The
        // published page said so for months. A generated document is only as honest as the
        // shape it is generated from.
        eprintln!("  burxt review  <old.bx> <new.bx>          what changed about what it PROMISES");
        eprintln!("  burxt mcp-schema <file.bx>               the MCP tool manifest, from the preconditions");
        eprintln!();
        eprintln!("  -o <path>     where to write the executable (default ./<name>)");
        eprintln!("  -g            emit DWARF debug info: a line table, and every parameter");
        eprintln!("                and `let` with its name, type and stack slot. A debugger");
        eprintln!("                can then stop on a line and read a local — which is the");
        eprintln!("                alternative to inserting a `print`, and a `print` MOVES THE");
        eprintln!("                STACK and can change the answer. Off by default: debug info");
        eprintln!("                carries absolute paths and a producer string, so it would");
        eprintln!("                make the emitted IR differ between machines.");
        eprintln!("  -O0           do not optimise. Independent of -g on purpose: -O2 -g is");
        eprintln!("                for a crash report from the field, -O0 -g is for stepping.");
        eprintln!("                Use both to follow a program statement by statement.");
        eprintln!("  --target <triple>  build for another machine, e.g. aarch64-apple-darwin.");
        eprintln!("                Emits an OBJECT and stops: linking needs that target\'s libc");
        eprintln!("                and linker, so it is left to that target\'s toolchain. The");
        eprintln!("                emitted IR is identical for every target, which is what makes");
        eprintln!("                the decimal answers identical too.");
        eprintln!("  --library     build an OBJECT with no `main`, whose exported functions");
        eprintln!("                a C program calls by plain name. A runtime error in one returns");
        eprintln!("                zero (0, false or NULL) and `burxt_last_error()` gives its message.");
        eprintln!("                The file may hold declarations only, and Linux is the only target.");
        eprintln!();
        eprintln!("Arguments after the source file go to the linker unchanged,");
        eprintln!("e.g. `burxt run pay.bx cside.o -lm` to link the C you call.");
        std::process::exit(2);
    }
    let cmd = &arguments[1];

    // `burxt fmt <file.bx>...` rewrites in place; `--check` changes nothing and exits 1 if it would.
    //
    // **Two modes because they have two audiences.** A person wants the file fixed; CI wants to be
    // told without its checkout being modified. A formatter with only the first mode gets wrapped in
    // `git diff --exit-code` by everyone who needs the second, and that wrapper is where the
    // interesting failures live — see `the_reference_is_not_stale`, whose remedy performs the damage
    // it guards against.
    //
    // `--check` NAMES every file it would change rather than exiting quietly, because "run the
    // formatter" is not actionable in a repository of two hundred files.
    if cmd == "fmt" {
        let check = arguments.iter().any(|a| a == "--check");
        let files: Vec<String> = arguments[2..]
            .iter()
            .filter(|a| !a.starts_with('-'))
            .cloned()
            .collect();
        if files.is_empty() {
            eprintln!("usage: burxt fmt <file.bx>...  — rewrite in place");
            eprintln!("or:    burxt fmt --check <file.bx>...  — change nothing, exit 1 if it would");
            eprintln!();
            eprintln!("Sets leading indentation and strips trailing whitespace. It does not");
            eprintln!("re-wrap lines, move blank lines, or touch anything inside a line.");
            std::process::exit(2);
        }
        let mut would_change = Vec::new();
        for path in &files {
            let src = match std::fs::read_to_string(path) {
                Ok(s) => s,
                Err(e) => {
                    eprintln!("cannot read {}: {}", path, e);
                    std::process::exit(1);
                }
            };
            // A file that does not lex is left alone. Reformatting broken source moves its braces
            // and relocates its error, which turns one problem into two.
            let formatted = match fmt::format(&src) {
                Ok(f) => f,
                Err(d) => {
                    eprintln!("{}", diag::render(path, &src, &d));
                    std::process::exit(1);
                }
            };
            if formatted == src {
                continue;
            }
            would_change.push(path.clone());
            if !check {
                if let Err(e) = std::fs::write(path, &formatted) {
                    eprintln!("cannot write {}: {}", path, e);
                    std::process::exit(1);
                }
            }
        }
        if check && !would_change.is_empty() {
            eprintln!("these files are not formatted:");
            for p in &would_change {
                eprintln!("    {}", p);
            }
            eprintln!();
            eprintln!("Run `burxt fmt` on them.");
            std::process::exit(1);
        }
        if !check {
            for p in &would_change {
                println!("formatted {}", p);
            }
        }
        return;
    }

    // `burxt explain memory <file>` — the subject is written out, per M14 §7's spelling, because
    // memory is not the only thing a program could be asked to explain and a bare `explain` would
    // have to be guessed at later. Refused rather than defaulted: guessing which subject was meant
    // is the shape of thing this language does not do.
    let mut arguments = arguments.clone();
    if cmd == "explain" {
        if arguments.len() < 4 || arguments[2] != "memory" {
            eprintln!("usage: burxt explain memory <file.bx>");
            eprintln!();
            eprintln!("Answers what each function builds, from the same inference `allocates` is");
            eprintln!("derived from. `memory` is written out because it is not the only thing a");
            eprintln!("program could be asked to explain.");
            std::process::exit(2);
        }
        arguments.remove(2);
    }

    // Flags may come BEFORE the source file: `burxt build -O0 -g prog.bx -o prog` is how
    // anyone who has used a C compiler will write it, and until C1 it produced
    // "cannot read -O0", which blames the user for the compiler's parser. The file is
    // moved to slot 2 and the flags left in their order after it, so everything below —
    // which has always assumed `arguments[2]` is the path — is unchanged.
    //
    // `-o` and `--target` take an operand, so their next argument is skipped rather than
    // mistaken for the file. A bare `-` is the stdin spelling, not a flag.
    {
        let mut i = 2;
        while i < arguments.len() {
            let a = arguments[i].clone();
            if a == "-o" || a == "--target" {
                i += 2;
            } else if a.starts_with('-') && a != "-" {
                i += 1;
            } else {
                break;
            }
        }
        if i > 2 && i < arguments.len() {
            let file = arguments.remove(i);
            arguments.insert(2, file);
        }
    }

    let cmd = &arguments[1];
    let path = &arguments[2];
    // `review` is the odd one out: two paths, no output file, no linking. It answers what changed
    // about what the program PROMISES — signatures, contracts, privacy — rather than what changed
    // in the text. Handled here, before the flags every other command shares.
    if cmd == "review" {
        // C2. `--semver` answers a DIFFERENT question from the default, which is why it is a mode
        // rather than a replacement: the default asks "did this promise less" (a reviewer of an
        // agent's diff), `--semver` asks "can a consumer upgrade without editing their code".
        // Those disagree — a stricter `requires` promises more and breaks callers.
        let semver = arguments.iter().any(|a| a == "--semver");
        let required = arguments
            .iter()
            .position(|a| a == "--require")
            .and_then(|i| arguments.get(i + 1))
            .cloned();
        let files: Vec<String> = arguments[2..]
            .iter()
            .filter(|a| !a.starts_with("--"))
            .cloned()
            .collect();
        // `--require` takes an operand, and that operand is not a file.
        let files: Vec<String> = match &required {
            Some(word) => files.into_iter().filter(|f| f != word).collect(),
            None => files,
        };
        if files.len() < 2 {
            eprintln!("usage: burxt review <old.bx> <new.bx>");
            eprintln!("       burxt review --semver <old.bx> <new.bx> [--require patch|minor|major]");
            eprintln!();
            eprintln!("Compares what two versions of a program GUARANTEE. Exits 1 if any promise");
            eprintln!("was weakened, so it works as a gate without parsing the output.");
            eprintln!();
            eprintln!("--semver  answers the smallest version bump this change may ship under.");
            eprintln!("          A stricter `requires` is a MAJOR — it promises more and breaks");
            eprintln!("          callers. A public function that gains an effect is a major too,");
            eprintln!("          because effects propagate and every caller must declare it.");
            eprintln!("          It reads the interface, not the behaviour: it can prove a change");
            eprintln!("          is AT LEAST a major, never that an upgrade is safe.");
            eprintln!("--require exits 1 when the bump you claim is smaller than the one demanded.");
            std::process::exit(2);
        }
        if semver {
            match review::semver(&files[0], &files[1], required.as_deref()) {
                Ok(code) => std::process::exit(code),
                Err(message) => {
                    eprintln!("error: {}", message);
                    std::process::exit(2);
                }
            }
        }
        match review::review(&files[0], &files[1]) {
            Ok(code) => std::process::exit(code),
            Err(message) => {
                eprintln!("error: {}", message);
                std::process::exit(2);
            }
        }
    }
    // §Q1. What can this program reach, and where did each reach enter? See src/rust-compiler/effects.rs —
    // it reads declarations the checker already REFUSED to let be incomplete, which is why the
    // answer is what the program CAN do rather than what one run happened to do.
    if cmd == "effects" {
        let json = arguments.iter().any(|a| a == "--json");
        let allow = arguments
            .iter()
            .position(|a| a == "--allow")
            .and_then(|i| arguments.get(i + 1))
            .cloned();
        match effects::report(path, allow.as_deref(), json) {
            Ok(code) => std::process::exit(code),
            Err(message) => {
                eprintln!("error: {}", message);
                std::process::exit(2);
            }
        }
    }
    if cmd == "mcp-schema" {
        // The manifest for an MCP server, derived from the preconditions the tools already carry.
        // See src/rust-compiler/schema.rs — the schema and the check are one sentence, so they cannot drift.
        match schema::emit(path) {
            Ok(code) => std::process::exit(code),
            Err(message) => {
                eprintln!("error: {}", message);
                std::process::exit(2);
            }
        }
    }
    let rest = &arguments[3..];
    // `--json` makes diagnostics machine-readable: one JSON object per line, for
    // editors and CI. It is not passed on to the linker.
    let json = rest.iter().any(|a| a == "--json");
    // `-o <path>` says where the executable goes. Without it the compiler writes into
    // the working directory, which is convenient for one program and a litter of
    // extensionless binaries for fifty — the repository root learned this the hard way.
    let mut out: Option<String> = None;
    // `--target <triple>` says which machine the code is FOR. Absent means the host, which is what
    // every build did before v0.0.197.
    //
    // Linking is deliberately not attempted for a foreign target: it needs that target's libc,
    // sysroot and linker, and owning that is how a compiler grows a second job it is bad at. The
    // roadmap's decision (M3) is to delegate linking and own only the triple and the object — so a
    // cross build emits a `.o` and says so, and the caller links it with the toolchain that already
    // knows about its platform.
    let mut target: Option<String> = None;
    // C1. Two flags, kept INDEPENDENT, and the spelling is `-g` and `-O0` because those
    // are the two every C toolchain has spelled the same way for forty years — a person
    // debugging is already typing them from muscle memory.
    //
    // Why they are not one flag. `-g` says "describe this program to a debugger" and
    // `-O0` says "do not rearrange it". They are genuinely different requests: `-O2 -g`
    // is what you want for a profiler or a crash report from the field, and `-O0` alone
    // is what you want when a miscompilation is suspected. Folding either into the other
    // would be the compiler guessing which was meant, which is the shape of thing this
    // language refuses (see `explain memory` above, refused rather than defaulted).
    //
    // What IS done is to say so once: `-g` without `-O0` warns, because a line table over
    // optimised code is honest about instructions and misleading about statements, and a
    // reader who did not know that would blame the debugger. A warning is neither
    // guessing nor silence.
    let mut debug_info = false;
    let mut optimise = true;
    // A10. `--library`: an object with no `main`, for C to link. spec/A10.0-C-EXPORT.md §4.
    let mut library = false;
    let mut link_args: Vec<String> = Vec::new();
    // **Everything after `--` belongs to the PROGRAM, not to the linker.**
    //
    // Without this there was no way to hand `burxt run` an argument at all: every unrecognised word
    // became a link argument, so `burxt run prog.bx x` sent `x` to `cc` and `burxt run prog.bx -- x`
    // sent `--` to `cc`, where it dies with `unrecognized command-line option '--'`. The only working
    // shape was `build -o` and then run the binary — which is fine for a person and impossible for a
    // documented one-liner.
    //
    // **It was found in another repository's docs rather than here**: BMX's `burxt/examples/parse.bx`
    // carried `burxt run … -- document.bmx` in its usage block since it was written, in a program
    // whose entire interface is its argument, and it had never worked. It survived because CI only
    // ever built that file. A usage line nobody executes is prose.
    let mut program_args: Vec<String> = Vec::new();
    let mut i = 0;
    while i < rest.len() {
        match rest[i].as_str() {
            "--" => {
                program_args = rest[i + 1..].to_vec();
                break;
            }
            "--json" => {}
            "--library" => library = true,
            "-g" => debug_info = true,
            "-O0" => optimise = false,
            // Named explicitly so `-O2` is a way to say "the default, and I mean it"
            // next to a `-g`, rather than an unknown flag handed to the linker.
            "-O2" => optimise = true,
            "--target" => {
                if i + 1 >= rest.len() {
                    eprintln!("error: --target needs a triple after it, e.g. aarch64-unknown-linux-gnu");
                    std::process::exit(2);
                }
                target = Some(rest[i + 1].clone());
                i += 1;
            }
            "-o" => {
                if i + 1 >= rest.len() {
                    eprintln!("error: -o needs a path after it");
                    std::process::exit(2);
                }
                out = Some(rest[i + 1].clone());
                i += 1;
            }
            other => link_args.push(other.to_string()),
        }
        i += 1;
    }

    if library {
        if !matches!(cmd.as_str(), "build" | "check" | "emit-ir") {
            eprintln!(
                "error: `{} --library`: a library has no `main` to run. Build it with \
                 `burxt build --library {} -o {}.o` and link the object into a C program.",
                cmd,
                path,
                Path::new(path).file_stem().and_then(|s| s.to_str()).unwrap_or("library")
            );
            std::process::exit(2);
        }
        if let Some(named) = out.as_deref() {
            if cmd == "build" && !named.ends_with(".o") {
                eprintln!(
                    "error: `--library` writes an object file, and `{}` does not end in `.o`. Name \
                     it `.o`, then make what your toolchain wants from it: `ar rcs libx.a x.o` for \
                     a static library, `cc -shared x.o -o libx.so` for a shared one.",
                    named
                );
                std::process::exit(2);
            }
        }
    }

    if debug_info && optimise && cmd != "check" {
        eprintln!(
            "warning: -g without -O0. The line table will be correct about instructions and \
             misleading about statements, because optimisation moves, merges and deletes them. \
             Add -O0 for a build a debugger can follow."
        );
    }

    if let Err(e) = run(
        cmd,
        path,
        &link_args,
        &program_args,
        json,
        out.as_deref(),
        target.as_deref(),
        debug_info,
        optimise,
        library,
    ) {
        match e {
            // Diagnostics know where they are, so they can be shown properly —
            // all of them, in the order a reader meets them.
            Failure::At(ds, src, files) => {
                let total = ds.len();
                for (i, d) in ds.iter().enumerate() {
                    // An error in a used module names THAT module, and the line number is
                    // the one in it — not an offset into a buffer nobody wrote. The span
                    // is a plain byte range; the map is what turns it back into a place.
                    let mut shown_path: &str = path;
                    let mut shown_src = src.as_str();
                    let mut shown = d.clone();
                    // Always through the map, even for one file: the buffer carries a
                    // separator the file does not, so rendering the buffer would count a
                    // line the programmer never wrote.
                    {
                        if let Some((file, local)) = locate_file(&files, d.span.start as usize) {
                            shown_path = file.path.as_str();
                            shown_src = &src[file.start..file.start + file.len];
                            shown = diag::Diagnostic::new(
                                d.message.clone(),
                                diag::Span::new(
                                    local,
                                    local + (d.span.end - d.span.start) as usize,
                                ),
                            );
                        }
                    }
                    if json {
                        println!("{}", diag::to_json(shown_path, shown_src, &shown));
                    } else {
                        if i > 0 {
                            eprintln!();
                        }
                        eprint!("{}", diag::render(shown_path, shown_src, &shown));
                    }
                }
                if !json && total > 1 {
                    eprintln!("\n{} errors", total);
                }
            }
            // Something with no position: a missing file, a failed link.
            Failure::Plain(message) => {
                if json {
                    println!(
                        "{{\"file\":{},\"severity\":\"error\",\"message\":{}}}",
                        diag::json_string(path),
                        diag::json_string(&message)
                    );
                } else {
                    eprintln!("error: {}", message);
                }
            }
        }
        std::process::exit(1);
    }
}

/// A failure that either knows where it happened or does not. Keeping the two
/// apart means the position is never invented — a link error has no line.
enum Failure {
    At(Vec<diag::Diagnostic>, String, Vec<SourceFile>),
    Plain(String),
}

impl From<String> for Failure {
    fn from(message: String) -> Self {
        Failure::Plain(message)
    }
}

/// One file inside the concatenated buffer: where it starts, how long it is, and what to
/// call it in a diagnostic.
#[derive(Clone)]
pub struct SourceFile {
    pub path: String,
    pub start: usize,
    pub len: usize,
}

/// Which file an offset fell in, and how far into it — so an error in a used module names
/// that module rather than an offset into a buffer the programmer never saw.
fn locate_file<'a>(files: &'a [SourceFile], offset: usize) -> Option<(&'a SourceFile, usize)> {
    // Inclusive at the end: a diagnostic about the END of a file — "expected `;`, found the
    // end of the file" — points one past its last byte, and that position belongs to the
    // file it ended rather than to the separator after it.
    files
        .iter()
        .find(|f| offset >= f.start && offset <= f.start + f.len)
        .map(|f| (f, offset - f.start))
}

/// Read a program and everything it `use`s, into ONE buffer with a map back to the files.
///
/// The imports are resolved as a pre-pass over the text rather than as a parser feature,
/// and the `use` lines are BLANKED OUT — replaced by spaces of the same length — so every
/// byte offset in what follows is unchanged and the lexer, parser and typechecker need to
/// know nothing about modules at all. See spec/1.0/M6-MODULES.md §1.5.
///
/// Imports come first in a file, before any other item. That is what makes the pre-pass
/// safe: it stops at the first line that is not blank, a comment, or a `use`, so a `use`
/// appearing later inside a string or a comment is never mistaken for one.
pub fn load_program(path: &str) -> Result<(String, Vec<SourceFile>), String> {
    load_program_from(path, None)
}

/// The same, when the root file's bytes did not come from `path` — `check -`, where the program
/// arrived on stdin and `path` is the name it is GIVEN, `-`, in the current directory.
///
/// **One loader, told where the root's text came from**, rather than a second path for stdin. The
/// first version handed piped text straight to the parser, so `use` reached it and every program
/// with an import was a syntax error on line 1 — the "imports never reach the parser" rule broken
/// by the one caller that did not go through here. Everything after the root's first read is
/// unchanged: its `use` lines resolve against `path`'s directory (`-` has none, so the current
/// one), `std/` through the same roots, packages through the manifest found from `path`.
pub fn load_program_from(
    path: &str,
    root_text: Option<&str>,
) -> Result<(String, Vec<SourceFile>), String> {
    let mut buffer = String::new();
    let mut files: Vec<SourceFile> = Vec::new();
    let mut seen: Vec<String> = Vec::new();
    // C2. The manifest is found ONCE, from the root source file, and every package import in the
    // whole program is answered from it. Not once per file: a dependency of a dependency is
    // resolved by ITS own manifest, and mixing the two would let a nested package quietly rebind a
    // name its parent had already bound.
    let found = manifest::Manifest::discover(std::path::Path::new(path))?;
    load_into(path, root_text, &mut buffer, &mut files, &mut seen, true, found.as_ref())?;
    Ok((buffer, files))
}


/// Where the standard library is, for `use "std/…"`. C2b.
///
/// **A package cannot reach the standard library by a relative path, and that is what makes a
/// framework a separate technology rather than a folder in this repository.** `use` resolves
/// relative to the importing file, so a dependency asking for `lib/html.bx` looks for `lib/` under
/// *itself*. Laravel works because PHP has an include path; React works because Node resolves
/// modules. This is that, in three roots, first match wins:
///
///   1. `BURXT_LIB`, said explicitly
///   2. `../lib/burxt` **relative to this binary** — the install that owns this compiler
///   3. `lib/` **beside this binary**, only when it is the release archive's own library (its
///      README opens with the library's title) — the archive unpacked and not installed
///
/// (`/usr/local/lib/burxt` was once a root and was removed; see the note in the body.)
///
/// **THE STANDARD LIBRARY IS IDENTIFIED BY THE COMPILER'S INSTALLATION, NEVER BY PROXIMITY TO THE
/// PROGRAM.** A `lib/` beside a user's program is the user's directory; it is never evidence about
/// where the language's library lives. That sentence is the whole rule and it was learned three
/// times:
///
/// **First**, stage-0 used `CARGO_MANIFEST_DIR` — the tree the binary was BUILT from — while
/// stage-1 used `"lib"`, relative to where the compiler RUNS. Same directory only when someone runs
/// from the repository root, so `cd` elsewhere and the two compilers disagreed about which programs
/// exist. **A root one compiler cannot implement is a root that will diverge**, so the fix was to
/// delete it rather than mirror it; `argv[0]` exists in both stages and a build-time constant does
/// not.
///
/// **Second**, stage-1's relative `"lib"` was worse than a miss: any directory named `lib` beside
/// the user became the standard library, silently, and the program compiled against it.
///
/// **Third — and this is why "walk up from the program" is not here** — replacing cwd-proximity
/// with program-proximity moved that same adoption bug into stage-0, which is the compiler that
/// ships. A program inside a directory holding `lib/option.bx` compiled against a stranger's file
/// and reported no errors, where the previous release had correctly refused it. `option.bx` is a
/// filename any project can have; it is not a signature of the standard library, and a project that
/// vendors one file would have captured all twenty-seven.
///
/// It also produced a false sentence: with a vendored `lib/option.bx` and an import of something
/// else, the compiler said *"the standard library has no `string.bx`"* — which is untrue. It had
/// adopted the wrong directory and then reported the real library as incomplete, sending the reader
/// to look for a missing module when the problem was that their own `lib/` had been mistaken for
/// the stdlib.
///
/// **The cost, stated rather than discovered:** `./target/release/burxt` run in this repository with
/// `BURXT_LIB` unset will not resolve `std/`, because it walks to `target/lib/burxt`, which does not
/// exist. That is correct rather than merely tolerable — a build directory has no installed library,
/// and saying so is honest.
/// The first line of `lib/README.md`: what marks a `lib/` beside the binary as the library that
/// shipped with it (see `stdlib_roots`). Stage-1 holds the same line, in `std_roots`.
const RELEASE_LIBRARY_TITLE: &str = "# The Burxt standard library";

fn is_release_library(dir: &std::path::Path) -> bool {
    match std::fs::read_to_string(dir.join("README.md")) {
        Ok(text) => text.lines().next().map(|l| l.trim_end_matches('\r')) == Some(RELEASE_LIBRARY_TITLE),
        Err(_) => false,
    }
}

fn stdlib_roots() -> Vec<std::path::PathBuf> {
    let mut roots = Vec::new();

    if let Ok(from_env) = std::env::var("BURXT_LIB") {
        if !from_env.is_empty() {
            roots.push(std::path::PathBuf::from(from_env));
        }
    }

    // Beside this binary: `$PREFIX/bin/burxt` -> `$PREFIX/lib/burxt`. This is what lets a custom
    // `PREFIX` install find its own library — `scripts/install.sh` honours `PREFIX` and
    // `docs/install/` advertises `PREFIX=~/.local`, and nothing derived a root from it, so that
    // user got an error naming `/usr/local/lib/burxt`: the one directory they did not use.
    if let Ok(exe) = std::env::current_exe() {
        if let Some(bin) = exe.parent() {
            if let Some(prefix) = bin.parent() {
                roots.push(prefix.join("lib").join("burxt"));
            }
        }
    }

    // The release archive, unpacked and not installed: `burxt-X/burxt` beside `burxt-X/lib/`. That
    // directory is this compiler's own library, shipped in the same archive, so it is identified by
    // the installation as the rule above requires; it was never found, and a user who unpacked the
    // archive and ran `./burxt` was told there was no standard library, though it sat beside the
    // binary (found by the Burxt Game Engine's CI, 2027-01-02). The Windows zip never had this
    // problem: it is laid out `bin/` and `lib/burxt/` already.
    //
    // It counts only when its README opens with the library's own first line. A directory merely
    // named `lib` beside a copied binary is somebody's project, and adopting one is the bug this
    // function's history is about. A filename is not a signature (`option.bx` was tried and
    // failed); the library's own title, the first line of the file that explains it, is.
    if let Ok(exe) = std::env::current_exe() {
        if let Some(bin) = exe.parent() {
            let beside = bin.join("lib");
            if is_release_library(&beside) {
                roots.push(beside);
            }
        }
    }

    // `/usr/local/lib/burxt` WAS a third root and has been removed, because it is redundant when
    // right and wrong when it fires.
    //
    // `scripts/install.sh` puts the binary at `$PREFIX/bin/burxt` and the library at
    // `$PREFIX/lib/burxt`, so for a standard install the exe-relative root above ALREADY resolves to
    // `/usr/local/lib/burxt`. The hardcoded root can therefore only be reached when the exe-relative
    // one missed — which means the binary is somewhere else, which means that library belongs to a
    // DIFFERENT installation.
    //
    // It was live: a compiler built in this repository has no `target/lib/burxt`, so on any machine
    // with Burxt installed it fell through and compiled against the INSTALLED library. That is the
    // version skew we chased on 2026-08-17 and thought we had closed by deleting
    // `CARGO_MANIFEST_DIR` — it came back through a different door.
    //
    // It also contradicted the reason `std/` refuses a silent fallback, stated at the resolution
    // arm: *a fallback would make the same program resolve differently on two machines*. A root list
    // tried in order is that fallback, one layer down. And it undercut the argument for not
    // version-pinning the standard library — *"the compiler and library ship in one tarball, so
    // `burxt --version` already pins it"* — which is only true while a compiler uses its OWN library.
    //
    // What remains: an explicit `BURXT_LIB`, and the library that shipped beside this binary. A
    // missing library is now a named refusal rather than silently somebody else's.
    roots
}

fn load_into(
    path: &str,
    // The file's text when it is not on disk under `path` — only ever the root, from stdin.
    given: Option<&str>,
    buffer: &mut String,
    files: &mut Vec<SourceFile>,
    seen: &mut Vec<String>,
    is_root: bool,
    package: Option<&manifest::Manifest>,
) -> Result<(), String> {
    let canonical = std::fs::canonicalize(path)
        .map(|p| p.to_string_lossy().into_owned())
        .unwrap_or_else(|_| path.to_string());
    if seen.contains(&canonical) {
        // Used twice — directly and through another module — is compiled once. Cycles
        // work for the same reason, since declarations are collected before any body is
        // checked and nothing needs a forward declaration.
        return Ok(());
    }
    seen.push(canonical);

    let text = match given {
        Some(text) => text.to_string(),
        None => std::fs::read_to_string(path).map_err(|e| format!("cannot read {}: {}", path, e))?,
    };
    let (blanked, imports) = strip_imports(&text);

    // Dependencies first, so their declarations precede the file that asked for them.
    // Nothing requires this — the checker collects declarations in a pass of its own — but
    // a buffer that reads in dependency order is a buffer a person can debug.
    let here = std::path::Path::new(path).parent().map(|p| p.to_path_buf());
    for import in &imports {
        let relative = match &here {
            Some(dir) => dir.join(import),
            None => std::path::PathBuf::from(import),
        };
        // C2b. `use "std/…"` is the STANDARD LIBRARY, wherever it is installed. An explicit
        // prefix rather than a fallback that tries the library when a relative path misses:
        // a fallback would make resolution depend on whether a file happens to exist, so the
        // same program would resolve differently on two machines — which is the objection the
        // ambiguity refusal below already makes about dependencies, one layer out.
        if let Some(rest) = import.strip_prefix("std/") {
            // A directory named `std/` beside the importing file means the author wrote one and
            // meant it. Refuse rather than pick, exactly as for a dependency.
            if relative.exists() {
                return Err(format!(
                    "`use \"{}\"` in {} could mean two things: the standard library, or the \
                     file at {}. Rename one of them — `std/` is reserved for the library that \
                     ships with the compiler.",
                    import, path, relative.display()
                ));
            }
            let roots = stdlib_roots();
            match roots.iter().map(|r| r.join(rest)).find(|c| c.exists()) {
                Some(found) => {
                    load_into(&found.to_string_lossy(), None, buffer, files, seen, false, package)
                        .map_err(|e| format!("{}\n  ...used by {}", e, path))?;
                    continue;
                }
                // **Two different failures, and saying the wrong one sends a reader to the
                // wrong problem.** A library that is not installed and a module that does not
                // exist look identical from here — one is fixed by installing, the other by
                // correcting a name — so the message says which by asking whether any root is
                // a directory at all.
                None => {
                    let present: Vec<&std::path::PathBuf> =
                        roots.iter().filter(|r| r.is_dir()).collect();
                    return Err(if present.is_empty() {
                        format!(
                            "`use \"{}\"` — no standard library found. Looked in:\n{}\n\
                             Set BURXT_LIB to the directory holding the library's .bx files.",
                            import,
                            // **Every root is named, unfiltered.** A "plausible" filter was here
                            // and it hid the binary-relative root — the one that exists precisely
                            // for a custom `PREFIX` install. It tested whether a root's PARENT
                            // exists, which is a proxy for plausible and wrong for this root: a
                            // path derived from `current_exe()` is never implausible, because the
                            // binary provably exists. So a `PREFIX=~/.local` user who had not yet
                            // installed the library was told to look in `/usr/local/lib/burxt` —
                            // the one directory they deliberately did not use, which is the exact
                            // confusion the root was added to end. A missing `$PREFIX/lib` is when
                            // naming it helps most.
                            roots.iter()
                                .map(|r| format!("    {}", r.display()))
                                .collect::<Vec<_>>()
                                .join("\n")
                        )
                    } else {
                        format!(
                            "`use \"{}\"` — the standard library has no `{}`. Looked in:\n{}",
                            import,
                            rest,
                            present.iter()
                                .map(|r| format!("    {}", r.join(rest).display()))
                                .collect::<Vec<_>>()
                                .join("\n")
                        )
                    })
                }
            }
        }

        // C2. An import whose first segment names a declared dependency is a PACKAGE import.
        // Everything else is what it has always been: a path relative to the importing file.
        let from_package = package.and_then(|m| m.resolve_package_import(import));
        let resolved = match from_package {
            // Both readings exist, and picking one silently would make resolution depend on the
            // shape of a directory tree — so the failure would appear on somebody else's machine,
            // with a program that compiled here. Refused where it is written instead.
            Some(_via) if relative.exists() => {
                return Err(format!(
                    "`use \"{}\"` in {} could mean two things: the dependency `{}` declared in \
                     {}, or the file at {}. Rename one of them — a dependency's name is the first \
                     segment of every import that reaches it.",
                    import,
                    path,
                    import.split('/').next().unwrap_or(import),
                    manifest::MANIFEST_NAME,
                    relative.display()
                ))
            }
            // A git dependency that has not been fetched. "cannot read
            // .burxt/packages/…/tax.bx" is true and sends the reader looking for a file they were
            // never meant to create; this names the command instead. Deliberately NOT fetched
            // automatically — a build that reaches the network does different things on different
            // days, which is the opposite of every other guarantee here.
            Some(via) if !via.exists() => {
                let first = import.split('/').next().unwrap_or(import);
                return Err(format!(
                    "`use \"{}\"` needs the dependency `{}`, and it has not been fetched. \
                     Run `burxt fetch`.",
                    import, first
                ));
            }
            Some(via) => via.to_string_lossy().into_owned(),
            None => relative.to_string_lossy().into_owned(),
        };
        load_into(&resolved, None, buffer, files, seen, false, package).map_err(|e| {
            format!("{}\n  ...used by {}", e, path)
        })?;
    }

    // A newline BETWEEN files, never after the last one: it exists so the final token of
    // one file cannot run into the first of the next, and after the last file there is
    // nothing to run into. Appending it unconditionally moved the end-of-file position one
    // byte past the program, and "expected `;`, found the end of the file" started
    // reporting a line the programmer had not written.
    if !buffer.is_empty() {
        buffer.push('\n');
    }
    let start = buffer.len();
    buffer.push_str(&blanked);
    files.push(SourceFile { path: path.to_string(), start, len: blanked.len() });
    let _ = is_root;
    Ok(())
}

/// Find the leading `use "path";` lines, and answer the text with them blanked out.
pub fn strip_imports(text: &str) -> (String, Vec<String>) {
    let mut imports = Vec::new();
    let mut out = String::with_capacity(text.len());
    // A UTF-8 byte-order mark, which Notepad on Windows 10 writes at the start of a file, becomes
    // three spaces: as wide as it was, so no offset moves, and invisible to the lexer, which
    // refused it as `byte 187 starts no token`. Stage-1's `blank_imports` does the same.
    let text = match text.strip_prefix('\u{feff}') {
        Some(rest) => {
            out.push_str("   ");
            rest
        }
        None => text,
    };
    let mut in_header = true;
    for line in text.split_inclusive('\n') {
        let trimmed = line.trim();
        if in_header {
            if trimmed.is_empty() || trimmed.starts_with("//") {
                out.push_str(line);
                continue;
            }
            if let Some(rest) = trimmed.strip_prefix("use ") {
                let quoted = rest.trim().trim_end_matches(';').trim();
                if quoted.len() >= 2 && quoted.starts_with('"') && quoted.ends_with('"') {
                    imports.push(quoted[1..quoted.len() - 1].to_string());
                    // Blanked, not removed: every offset after this line stays exactly
                    // where it was, which is why no span anywhere needs adjusting.
                    for ch in line.chars() {
                        out.push(if ch == '\n' { '\n' } else { ' ' });
                    }
                    continue;
                }
            }
            in_header = false;
        }
        out.push_str(line);
    }
    (out, imports)
}

/// One shell word, as stage-1's `shell_word` quotes it.
fn shell_word(text: &str) -> String {
    format!("'{}'", text.replace('\'', "'\\''"))
}

fn lifecycle(command: &str, rest: &[String]) -> i32 {
    let mut dry = false;
    let mut version = String::new();
    for arg in rest {
        if arg == "--dry-run" {
            dry = true;
        } else if command == "update" && version.is_empty() && arg.starts_with(|c: char| c.is_ascii_digit())
            && arg.len() >= 5 && manifest::tag_version(arg).is_some()
        {
            version = arg.clone();
        } else {
            eprintln!("usage: burxt update [X.Y.Z] [--dry-run]   |   burxt uninstall [--dry-run]");
            return 2;
        }
    }
    let exe = std::env::current_exe().map(|p| p.display().to_string()).unwrap_or_default();
    let bin = match exe.rfind('/') { Some(cut) if cut > 0 => exe[..cut].to_string(), _ => String::new() };
    if !bin.ends_with("/bin") {
        eprintln!(
            "burxt {}: this burxt ({}) is not in a `bin` folder the installer made, so there is no \
             installation to {}. A compiler built from source updates with `git pull` and a rebuild; \
             to install: curl -fsSL https://burxt-lang.org/install.sh | sh",
            command, exe, command
        );
        return 1;
    }
    let prefix = &bin[..bin.len() - 4];
    let mut args = if prefix == "/usr/local" { " --all-users".to_string() } else { format!(" --prefix {}", shell_word(prefix)) };
    args.push_str(if command == "uninstall" { " --uninstall" } else { " --no-deps" });
    if !version.is_empty() { args.push_str(&format!(" --version {}", version)); }
    let line = match std::env::var("BURXT_INSTALLER") {
        Ok(from) if !from.is_empty() => {
            if from.contains("://") { format!("curl -fsSL {} | sh -s --{}", shell_word(&from), args) }
            else { format!("sh {}{}", shell_word(&from), args) }
        }
        _ => format!("curl -fsSL https://burxt-lang.org/install.sh | sh -s --{}", args),
    };
    if dry {
        println!("{}", line);
        return 0;
    }
    match Command::new("sh").arg("-c").arg(&line).status() {
        Ok(s) if s.success() => 0,
        _ => 1,
    }
}

fn run(
    cmd: &str,
    path: &str,
    link_args: &[String],
    program_args: &[String],
    json: bool,
    out: Option<&str>,
    target: Option<&str>,
    debug_info: bool,
    optimise: bool,
    library: bool,
) -> Result<(), Failure> {
    // `-` means "the program is on stdin": what an editor has in its buffer is
    // not what is on disk, and checking the file would report yesterday's errors.
    // Only `check` accepts it — there is no sensible name for the executable
    // otherwise.
    // Which file each byte came from, for diagnostics. A single-file program has one
    // entry, which costs nothing and keeps one path through the renderer.
    let files: Vec<SourceFile>;
    let src = if path == "-" {
        if cmd != "check" {
            return Err(format!(
                "`{}` needs a file: reading the program from stdin only makes sense \
                 for `check`, since there would be no name for the output.",
                cmd
            )
            .into());
        }
        use std::io::Read;
        let mut text = String::new();
        std::io::stdin()
            .read_to_string(&mut text)
            .map_err(|e| format!("cannot read stdin: {}", e))?;
        // Loaded exactly as a file named `-` in the current directory would be, so its `use`
        // lines resolve rather than reaching the parser. Positions still refer to the piped
        // text: the source map records where the root's bytes begin in the buffer.
        let (buffer, loaded) = load_program_from(path, Some(&text))?;
        files = loaded;
        buffer
    } else {
        // The program AND everything it uses, in one buffer with a map back to the files.
        let (buffer, loaded) = load_program(path)?;
        files = loaded;
        buffer
    };

/// Hide what a dependency did not declare `public`. C2.
///
/// The boundary is the PACKAGE and not the file, which M6 Decision 5 forces rather than suggests:
/// `use` concatenates every source into one buffer, so no file boundary survives to be private
/// across. What does survive is which directory a file was read from, and a dependency's files all
/// sit under its root.
///
/// **Removed from the program rather than marked and refused later.** A private declaration that is
/// still in the tree is one every later pass has to remember to ignore — the checker, `review`, the
/// language server, `mcp-schema` — and the first one that forgets makes the privacy a suggestion.
/// Dropping it means a use of it fails as an unknown name, through the machinery that already
/// exists, everywhere at once.
///
/// The names are kept so the message can be the right one. "unknown function: `helper`" is true and
/// unhelpful when `helper` is sitting in the dependency the reader is looking at.
fn hide_private_dependencies(
    program: &ast::Program,
    files: &[SourceFile],
    package: Option<&manifest::Manifest>,
) -> std::collections::BTreeMap<String, String> {
    let mut hidden = std::collections::BTreeMap::new();
    let Some(package) = package else {
        return hidden;
    };
    // Which package each file belongs to: the root package, or the dependency whose directory it
    // sits under. Longest match wins, so a dependency vendored inside another one is attributed to
    // the inner package rather than the outer.
    let owner = |offset: usize| -> Option<String> {
        let (file, _) = locate_file(files, offset)?;
        let path = std::fs::canonicalize(&file.path).ok()?;
        let mut best: Option<(usize, String)> = None;
        for (name, dependency) in &package.dependencies {
            let root = match &dependency.source {
                manifest::Source::Path(dir) => package.root.join(dir),
                manifest::Source::Git { url, tag } => package
                    .root
                    .join(".burxt")
                    .join("packages")
                    .join(manifest::cache_key(url, tag)),
            };
            let Ok(root) = std::fs::canonicalize(&root) else { continue };
            if path.starts_with(&root) {
                let depth = root.components().count();
                if best.as_ref().map(|(d, _)| depth > *d).unwrap_or(true) {
                    best = Some((depth, name.clone()));
                }
            }
        }
        best.map(|(_, name)| name)
    };

    let mut note = |name: &str, span: diag::Span, public: bool| {
        if let Some(from) = owner(span.start as usize) {
            if !public {
                hidden.insert(name.to_string(), from);
            }
        }
    };
    for f in &program.fns {
        note(&f.name, f.span, f.public);
    }
    for d in &program.structs {
        note(&d.name, d.span, d.public);
    }
    for d in &program.enums {
        note(&d.name, d.span, d.public);
    }
    for d in &program.interfaces {
        note(&d.name, d.span, d.public);
    }
    hidden
}

/// Which package each byte range of the buffer belongs to. C2.
///
/// Only foreign ranges are listed: an offset that matches nothing is in the root package, which is
/// the common case and the one worth making free.
fn package_ranges(
    files: &[SourceFile],
    package: Option<&manifest::Manifest>,
) -> Vec<(usize, usize, String)> {
    let mut ranges = Vec::new();
    let Some(package) = package else {
        return ranges;
    };
    for file in files {
        let Ok(path) = std::fs::canonicalize(&file.path) else { continue };
        let mut best: Option<(usize, String)> = None;
        for (name, dependency) in &package.dependencies {
            let root = match &dependency.source {
                manifest::Source::Path(dir) => package.root.join(dir),
                manifest::Source::Git { url, tag } => package
                    .root
                    .join(".burxt")
                    .join("packages")
                    .join(manifest::cache_key(url, tag)),
            };
            let Ok(root) = std::fs::canonicalize(&root) else { continue };
            if path.starts_with(&root) {
                let depth = root.components().count();
                if best.as_ref().map(|(d, _)| depth > *d).unwrap_or(true) {
                    best = Some((depth, name.clone()));
                }
            }
        }
        if let Some((_, name)) = best {
            ranges.push((file.start, file.start + file.len, name));
        }
    }
    ranges
}

    // ---- front end (backend-independent) ----
    // Every front-end failure carries a span, so it can be rendered with the
    // offending line and a caret under it.
    // The lexer and parser stop at the first problem (recovering a token stream
    // is its own design question); the typechecker reports everything it finds.
    let one = |d: diag::Diagnostic| Failure::At(vec![d], src.clone(), files.clone());
    let all = |ds: Vec<diag::Diagnostic>| Failure::At(ds, src.clone(), files.clone());
    let tokens = lexer::Lexer::new(&src).tokenize().map_err(one)?;
    let program = parser::Parser::with_source(tokens, &src).parse().map_err(one)?;
    // C2. What a dependency did not declare `public`, and which bytes belong to which package.
    // Both are needed because privacy is a RELATION between the use and the declaration: a helper
    // a package keeps to itself is still perfectly visible to the rest of that package, and an
    // earlier attempt that simply removed such declarations broke the dependency's own code.
    let package = manifest::Manifest::discover(Path::new(path)).map_err(Failure::Plain)?;
    let hidden = hide_private_dependencies(&program, &files, package.as_ref());
    let owners = package_ranges(&files, package.as_ref());

    // A module holds DECLARATIONS, not statements: a file that runs when it is used is the
    // import side-effect problem, and every language that allows it grows a convention
    // against it. The file being compiled is exempt — statements are what make it the
    // program. See spec/1.0/M6-MODULES.md §1.3.
    if files.len() > 1 {
        let root = files.last().expect("the program is the last file loaded");
        for stmt in &program.stmts {
            let at = stmt.span.start as usize;
            if at >= root.start {
                continue;
            }
            if let Some((file, _)) = locate_file(&files, at) {
                return Err(Failure::At(
                    vec![diag::Diagnostic::new(
                        format!(
                            "a module holds declarations, not statements: this would run \
                             when `{}` was used, and a `use` is not a call",
                            file.path
                        ),
                        stmt.span,
                    )],
                    src.clone(),
                    files.clone(),
                ));
            }
        }
    }
    // A10. A library is DECLARATIONS, for the reason a module is: there is no `main` for its
    // statements to run in, and running them on the first exported call would make the order of a
    // C program's calls change what the library computes.
    if library {
        if let Some(stmt) = program.stmts.first() {
            return Err(one(diag::Diagnostic::new(
                "a library holds declarations, not statements: with `--library` there is no `main` \
                 for this to run in. Move it into an exported function the C program calls, or \
                 build without `--library` to make a program."
                    .to_string(),
                stmt.span,
            )));
        }
    }
    // Kept alive past `check`, because `explain memory` asks it what it inferred — the same
    // question every allocation rule asks, rather than a second pass with its own answer.
    let mut checker = typeck::TypeChecker::new();
    checker.with_packages(hidden, owners);
    let typed = checker.check(&program).map_err(all)?;

    if library && typed.exports.is_empty() {
        return Err(format!(
            "`{}` has no `export`, so a library built from it gives C nothing to call. Mark the \
             functions C should reach: `export \"name\" function name(...) -> T {{ ... }}`.",
            path
        )
        .into());
    }

    // `check` is the front end and nothing more: no LLVM context, no object
    // file, no linker. This is what an editor or a CI gate calls, so it must
    // stay the cheapest way to ask "is this program legal?".
    if cmd == "check" {
        // Silence on success in JSON mode: no diagnostics IS the result.
        if !json {
            eprintln!("{}: no errors", path);
        }
        return Ok(());
    }

    // ---- back end (LLVM) ----
    let ctx = Context::create();
    let stem = Path::new(path)
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("module");
    let mut cg = codegen::CodeGen::new(&ctx, stem);
    cg.set_library(library);
    if debug_info {
        // Where each function was DECLARED, taken from the UNTYPED tree — the only one
        // that still knows. `TypedFn` carries a body and no position of its own, and the
        // typed tree is not structurally 1:1 with this one anyway (the checker's
        // `place_releases` inserts blocks), so this is a lookup by NAME rather than a
        // parallel walk. A name is unique; a traversal order under a rewriting pass is
        // not, and a line table built on the second kind would be wrong silently.
        //
        // A monomorphised generic has a mangled name that appears here under none of its
        // spellings; codegen falls back to the first statement of its body.
        let mut decls: std::collections::HashMap<String, diag::Span> =
            std::collections::HashMap::new();
        for f in &program.fns {
            decls.insert(f.name.clone(), f.span);
        }
        for m in &program.methods {
            decls.insert(format!("{}.{}", m.receiver, m.name), m.span);
        }
        cg.enable_debug_info(&files, &src, decls, optimise);
    }
    cg.compile(&typed)?;

    match cmd {
        // `burxt explain memory <file>` — M14 §7. A query rather than an annotation: the fact is
        // wanted occasionally, and putting it on every signature forever taught nothing (the word
        // landed on three functions out of three in `examples/pos/receipt.bx`).
        "explain" => {
            print!("{}", checker.memory_report(&program, &typed, &src));
            Ok(())
        }
        "layout" => {
            print!("{}", cg.layout_report(&typed));
            Ok(())
        }
        "emit-ir" => {
            // `--target` here makes the cross-target claim inspectable: the IR a foreign build
            // would compile can be READ, and compared against another target's.
            if let Some(triple) = target {
                cg.retarget(triple)?;
            } else {
                cg.link_clone_runtime(!cfg!(windows))?;
                let host = inkwell::targets::TargetMachine::get_default_triple();
                cg.link_export_runtime(&host.as_str().to_string_lossy())?;
            }
            // The text goes to stdout; the file is an intermediate, so it is written
            // where intermediates belong unless a path was asked for. Writing it beside
            // the source is how `t.ll` and `emitted.ll` ended up in this repository.
            let ir_path = match out {
                Some(p) => p.to_string(),
                None => std::env::temp_dir()
                    .join(format!("burxt-{}-{}.ll", std::process::id(), stem))
                    .to_string_lossy()
                    .into_owned(),
            };
            cg.write_ir(&ir_path)?;
            let ir = std::fs::read_to_string(&ir_path).map_err(|e| e.to_string())?;
            if out.is_none() {
                let _ = std::fs::remove_file(&ir_path);
            }
            println!("{}", ir);
            Ok(())
        }
        // A10. A library stops at the object, for every target: linking it is the C program's job.
        "build" if library => {
            let obj = match out {
                Some(p) => p.to_string(),
                None => format!("./{}.o", stem),
            };
            cg.write_object_for(&obj, target, optimise)?;
            eprintln!("compiled {} -> {} (a library: link it into a C program)", path, obj);
            Ok(())
        }
        "build" | "run" => {
            // A CROSS build stops at the object, and that is a decision rather than a shortfall:
            // linking needs the target's libc, sysroot and linker, and owning that is how a compiler
            // grows a second job it is bad at. spec/FAR-HORIZON-ROADMAP.md M3 says delegate linking
            // and own only the triple and the object emission. So the object is named, kept, and the
            // caller links it with the toolchain that already knows its platform.
            if let Some(triple) = target {
                if cmd == "run" {
                    return Err("`run` builds for THIS machine, so it cannot take --target. \
                                Use `build --target` and run the result where it belongs."
                        .to_string()
                        .into());
                }
                let obj = match out {
                    Some(p) => p.to_string(),
                    None => format!("./{}.o", stem),
                };
                cg.write_object_for(&obj, Some(triple), optimise)?;
                eprintln!("compiled {} -> {} ({})", path, obj, triple);
                eprintln!(
                    "not linked: link it with that target's toolchain, e.g. \
                     `{}-gcc {} -o {}`",
                    triple, obj, stem
                );
                return Ok(());
            }
            // The object is an intermediate, and it goes where intermediates belong: NOT
            // into the working directory, where two builds running at once collide on the
            // same name — which is exactly what happened when two tests built the
            // self-hosted compiler in parallel. Unique per process, and removed after.
            let obj = std::env::temp_dir()
                .join(format!("burxt-{}-{}.o", std::process::id(), stem))
                .to_string_lossy()
                .into_owned();
            cg.write_object(&obj, optimise)?;

            // link with the system C compiler (for printf + crt startup), plus
            // whatever the caller needs for the C it declared.
            // **`run`'s executable is an intermediate too, and until v0.0.256 it was not treated
            // as one.** The paragraph above explains why the `.o` goes to a temp dir, is
            // pid-unique and is removed — and every word of it applies to the binary when the
            // command is `run`, where the binary is a means rather than the product. It was
            // written to `./<stem>` and left there.
            //
            // The cost was not theoretical. `burxt run` from a project root leaves a stray
            // extensionless executable, and `the_repository_root_holds_only_what_belongs_there`
            // caught seven of mine in one day plus one from a teammate. `.gitignore` hides them
            // from `git status` (the `/*` then `!/*.*` whitelist ignores extensionless root
            // files, by design), so the only thing that sees them is a test that walks the
            // filesystem — which means a USER gets no warning at all.
            //
            // No mainstream `run` behaves this way: `go run` uses a temp dir, `cargo run` writes
            // under `target/`. A command whose name says "and then run it" should not leave an
            // artifact behind, and `build` — which exists precisely to leave one — is unchanged.
            let exe = match out {
                Some(p) => p.to_string(),
                None if cmd == "run" => std::env::temp_dir()
                    .join(format!("burxt-{}-{}", std::process::id(), stem))
                    .to_string_lossy()
                    .into_owned(),
                None => format!("./{}", stem),
            };
            // N12: a program that uses `parallel` starts threads.
            let threads: &[&str] = if cg.uses_parallel() && !cfg!(windows) { &["-lpthread"] } else { &[] };
            let status = Command::new("cc")
                .args([obj.as_str(), "-o", exe.as_str()])
                .args(link_args)
                .args(threads)
                .status()
                .map_err(|e| format!("failed to invoke cc: {}", e))?;
            if !status.success() {
                return Err("linking failed".to_string().into());
            }
            let _ = std::fs::remove_file(&obj);
            // Not announced when the path is ours and about to be deleted: telling a reader
            // "compiled X -> /tmp/burxt-8973-X" invites them to go and look for a file that will
            // not be there. `build` announces, because `build`'s whole answer is where the file is.
            if !(cmd == "run" && out.is_none()) {
                eprintln!("compiled {} -> {}", path, exe);
            }

            if cmd == "run" {
                let status = Command::new(&exe)
                    .args(program_args)
                    .status()
                    .map_err(|e| format!("failed to run {}: {}", exe, e))?;
                // Removed BEFORE exiting, because `process::exit` runs no destructors — and only
                // when we chose the path ourselves. A caller who passed `-o` asked for a file and
                // gets to keep it.
                if out.is_none() {
                    let _ = std::fs::remove_file(&exe);
                }
                std::process::exit(status.code().unwrap_or(1));
            }
            Ok(())
        }
        other => Err(format!("unknown command: {}", other).into()),
    }
}
