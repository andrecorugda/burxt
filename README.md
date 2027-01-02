<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/burxt-lockup-dark.png">
  <img src="assets/burxt-lockup-light.png" alt="Burxt" width="320">
</picture>

**You write the rule. The compiler holds the code to it.**

Burxt is a compiled language for business software that AI agents write and people approve.
Rules like *"never take more than is owed"* live in the function's signature, where you can see
them, and the program stops rather than break one. Delete a rule, and `burxt review` says so,
even when every test is green. Native binaries, exact decimals, no garbage collector.

*Strict enough that an agent cannot make a costly mistake.
Plain enough that you can see that it didn't.*

[![CI](https://github.com/andrecorugda/burxt/actions/workflows/ci.yml/badge.svg)](https://github.com/andrecorugda/burxt/actions/workflows/ci.yml)
[![Self-hosting](https://img.shields.io/badge/self--hosting-byte--identical%20fixpoint-111)](spec/1.0/M4-SELF-HOSTING.md)
[![License](https://img.shields.io/badge/license-MIT%20OR%20Apache--2.0-111)](#licence)

**[burxt-lang.org](https://burxt-lang.org)**

[The guide](https://burxt-lang.org/guide/) · [Install](https://burxt-lang.org/install/) · [Examples](https://burxt-lang.org/examples/) · [Design notes](DESIGN.md)

**[Try it in your browser at play.burxt-lang.org](https://play.burxt-lang.org)** — nothing to
install: write a program, run it, and the compiler checks as you type. The playground is itself
Burxt, its page built with [star-burxt](https://github.com/andrecorugda/star-burxt).

[![The Burxt trailer: Ember, the mascot, beside "Correct first. Fast anyway."](assets/burxt-trailer.jpg)](https://github.com/andrecorugda/burxt/releases/download/v1.14.3/burxt-trailer-hero.mp4)

**[Watch the trailer](https://github.com/andrecorugda/burxt/releases/download/v1.14.3/burxt-trailer-hero.mp4)** (99 s) ·
[15-second cut](https://github.com/andrecorugda/burxt/releases/download/v1.14.3/burxt-trailer-hero-15s.mp4).
Every number in it is on [the benchmarks page](https://burxt-lang.org/benchmarks.html) or in this repository.

</div>

---

```burxt
print("Hello, world!");
```

That is a complete Burxt program. There is no entry point to declare — your top-level
statements *are* the program, and the compiler writes `main` for you.

Burxt compiles to native machine code through LLVM. It is built around one conviction: the dangerous defaults that cause real bugs — binary floats for money, silent overflow, null, implicit coercion — should be *compile errors*, not habits you have to remember to avoid.

```burxt
let price: Decimal<2> = 19.99;
let qty:   Int        = 3;
let total: Decimal<2> = price * qty;
print(total);            // 59.97 — exact, computed as scaled integers, no float anywhere
```

That `59.97` is not a rounded float. Burxt never puts money through binary floating point; a `Decimal<2>` carries its precision in its type and is represented exactly. `0.1 + 0.2` is `0.3`, always.

And where a result *could* round, the compiler makes you say how:

```burxt
let rate:    Decimal<2>                  = 1.01;
let balance: Decimal<2>                  = 1000.00;
let total:   Decimal<2>                  = balance * rate;   // compile error
```
> ``error: `*` on Decimal<2> needs an explicit rounding contract, because the exact result can have more than 2 decimal places. Declare one in the type, e.g. Decimal<2, RoundHalfEven> or Decimal<2, RoundHalfUp>.``

Name the contract and it compiles — and the contract is part of the type, so it travels with the value:

```burxt
let rate:    Decimal<2, RoundHalfEven> = 1.01;
let balance: Decimal<2, RoundHalfEven> = 1000.00;
print(balance * rate);                 // 1010.00 — rounded exactly as declared
```

## Why Burxt exists

Banks still run COBOL for one honest reason: it had exact decimal arithmetic as a first-class type in 1959, and most modern languages still don't — they make you reach for a library and remember to use it. Burxt makes exactness the default and lifts money-correctness into the type system, so the compiler catches the mistake instead of the auditor.

The same principle generalizes. Burxt's identity is: **the compiler refuses to let a silent, dangerous thing happen.**

- **Exact decimals by default** — money is base-10 and exact; precision lives in the type (`Decimal<2>`, `Decimal<4>`), and a rounding contract (`Decimal<2, RoundHalfEven>`) is required before any operation that could round.
- **No silent surprises** — integer overflow traps instead of wrapping, no implicit or lossy conversions, one equality with no coercion, immutable by default, array bounds always checked, and shadowing refused.
- **Composition-first OOP** — small interfaces, explicit `implement Trait for Type` conformance, static dispatch by default and runtime dispatch only where you write `dynamic`.
- **Native, cross-platform by design** — one LLVM backend, many targets: desktop, mobile, and web (WebAssembly). The front end knows nothing about any platform, so reach is a configuration problem rather than a rewrite.

## Status — 1.14.5

**Released.** 1.14.5 lets a Burxt program reach a server by its name. `std/dns.bx` turns a
hostname into its IPv4 addresses: it reads `/etc/hosts`, then asks the nameservers
`/etc/resolv.conf` names, over TCP. DNS was listed as a missing compiler feature. It needed none:
every DNS server must answer over TCP, and `std/net.bx` already had TCP. `https_request_host` in
`std/tls.bx` looks the name up and sends the request in one call. And `http_parse_response` now
decodes a chunked response: before, the chunk sizes were left inside the body, so a JSON reply
from a real API parsed as nothing.

## Status — 1.14.4

**Released.** 1.14.4 fixes two things the first game written on Burxt ran into. `==` on two
growable arrays (`[Int] == [Int]`) was accepted by the compiler Windows ships and compared the
arrays' storage, so two arrays holding the same numbers compared unequal; Linux refused it with a
reason that was false. Both compilers now refuse it and say how to compare the elements. And an
unpacked release archive finds the library beside it: `./burxt` no longer says there is none.

## Status — 1.14.3

**Released.** 1.14.3 makes Windows read files as the bytes they hold. `read_file` and `std/files.bx`
opened files in text mode there, so `\r\n` became `\n` and a `0x1A` byte ended the read: a program
reading binary data got damaged data. Every file now opens in binary mode, as on Linux and macOS,
and CI writes all 256 byte values on Windows and requires them back.

## Status — 1.14.2

**Released.** 1.14.2 fixes `std/os.bx` on Windows: a program using it did not link there, because
the module declares `setenv`, `fork`, `waitpid` and `setrlimit` and Windows has none of them. `setenv`
now works, and the other three report failure, as `os_fork` and friends already document. Black
Hole's command-line tool found it.

## Status — 1.14.1

**Released.** 1.14.1 lets C call Burxt, so a Burxt library can be linked into a program in any
language that can call C.

- **`export "name"` and `burxt build --library`.** An exported function is a C symbol and stays an
  ordinary Burxt function; `--library` writes one object with no `main`. Int and Handle cross as
  `int64_t`, Bool as `bool`, CPointer as `void *`; anything else is refused with advice.
  [A10.0](spec/A10.0-C-EXPORT.md) has the design.
- **Errors come back as values.** A runtime error, a broken contract or an `exit` inside an exported
  call returns 0, false or NULL instead of ending the host, and `burxt_last_error()` gives the
  message. Each thread measures its own stack on its first call, so the guard holds on a small
  thread C created. Linux only until measured elsewhere.
- **Fixed**: a loop that made a value bigger than one heap chunk lost the previous one each time
  (an exported call grew about 24 MB per call at 3 million elements; now flat), found by
  [Black Hole's C library](https://github.com/andrecorugda/blackhole).

1.14.0 was tagged but never released: its build failed on macOS, where a test program using `export`
(Linux-only so far) was refused by one compiler and not the other. 1.14.1 is 1.14.0 with that fixed:
the Burxt-written compiler now asks the machine, as the Rust-written one always did.

1.13.0 was released without an Apple Silicon build: GitHub had no macOS arm64 runner to give it.

## Status — 1.13.0

**Released.** 1.13.0 makes comet's page 12% smaller, and Black Hole's decoder still knows no format.

- **Black Hole reads WebAssembly in the packer.** `blackhole_pack` splits a module's code into
  streams by kind and writes a table of how to stitch them back; the decoder follows the table and
  knows nothing of WebAssembly. comet's 923 KB module packs to 132,873 bytes in fast mode, against
  151,043 before and brotli -q11's 154,124. [N10 §19](spec/N10-BLACKHOLE.md) has the layout.
- **`blackhole_unpack_any`**, a second, native decoder: everything the small one opens, plus the
  max mode (context mixing, 17-22% smaller than brotli -q11 on every corpus measured, slow to open)
  and segments opened on every core (245 MB/s on 22). `blackhole_unpack` stays the one a page loads.
- **Jumps kept off 32-byte boundaries** by both compilers, for Skylake-family processors' JCC
  erratum: collatz 21% faster on a Skylake Xeon, about 1.5% slower on a newer Intel core, the same
  bytes on every machine. [The benchmarks page](https://burxt-lang.org/benchmarks.html) has both
  machines against Blood, Rust, C#, Node and Python.
- **Fixed**: `print` on a growable array reached the code generator in the Rust-written compiler;
  it is refused with advice, as the Burxt-written one always did.

1.12.0 runs a pure function on every core with the same answer as the plain loop, and
the programs both compilers build are faster.

- **`parallel f(shared, items)`**: calls a `pure` function once per element on every core, and the
  answer is bit-identical to the ordinary loop on 1 core or 64; if calls fail, the program fails
  exactly as the loop would. 12.5x on 22 cores. `BURXT_THREADS=n` sets the count.
  [The guide](docs/guide/06-effects.md) has the rules.
- **Faster programs, from both compilers**: an executable is optimized as one whole program,
  multiplication is one `imul` and an overflow check, a bounds check is one unsigned compare, the
  stack guard is two instructions and waits for a recursion's base cases, and blocks are laid out
  to minimise taken jumps. The Burxt-written compiler now runs LLVM's optimizer (its programs were
  2-5x slower) and stops releasing memory a loop never allocated.
- **`reserve(xs, n)`**: an array's room, made once, for a loop that knows how many it will push.

Measured against [Blood](https://blood-lang.org) 0.0.25 on an Intel Core Ultra 7 155H, milliseconds,
best of 21 interleaved runs, every Burxt check left on. On a Skylake-family server, collatz is 13%
slower in 1.12.0 than in 1.10.0; [the benchmarks page](https://burxt-lang.org/benchmarks.html) has
why, the programs, the method and the medians.

| Program | Blood 0.0.25 | Burxt 1.12.0 | |
|---|---|---|---|
| churn: a billion multiply, shift, xor steps | 1292 | **1109** | Burxt 14% faster |
| sieve: primes below 50 million | 371 | 378 | level |
| fib(38): 126 million recursive calls | **123** | 135 | Blood 8% faster: Burxt's stack check |
| collatz: longest chain below 3 million | 567 | **530** | Burxt 7% faster |
| collatz on 22 cores, with `parallel` | 89 | **75** | Burxt 16% faster |
- **Fixed**: an alias could write through a name that cannot write, even inside a `pure` function.
  A store into a writable place now copies when it may share with a read-only one, and
  `copy_of(x)` gives a value that shares nothing with `x`.

1.11.0 runs natively on Windows, installs with one command everywhere, and makes Burxt its own
package manager.

- **Windows**: a native `burxt.exe`, installed by `irm https://burxt-lang.org/install.ps1 | iex` with
  no WSL, no Docker and no administrator rights. The compiler on Windows is the one written in
  Burxt, cross-built on Linux; it links with llvm-mingw, which the installer brings.
- **One-command installers** for Linux and macOS (`curl -fsSL https://burxt-lang.org/install.sh | sh`)
  and Windows, each bringing the C toolchain and git, each with an every-user option.
- **`burxt new` and `burxt add`**: `burxt add star` writes the dependency, fetches it, and adds BMX,
  which star needs, at the version star was tested with.
- **`burxt update`, `burxt update X.Y.Z` and `burxt uninstall`**: the CLI manages its own
  installation, and pinning a version keeps a machine on a known release. `burxt update star`
  moves a package to its newest version (or `burxt update star v0.4.0` to one you name), and
  what it needs moves with it.
- **Fixed in the Burxt-written compiler**: a `use` line after a blank line in a file with Windows
  line endings, a missing source file (now named, as the Rust compiler names it), and finding its
  own library when run by name from PATH. In both compilers: a file that starts with a byte-order
  mark, which Notepad on Windows 10 writes, compiles.

1.10.0 added `[u8]`, an array that stores each value in one byte, and moves Black
Hole onto it.

- **`[u8]`** holds bytes as bytes: an element reads back as an `Int` from 0 to 255, and storing one
  that does not fit is refused while compiling, or stops the program when it runs. It never wraps.
  `u8` is still not the type of any value; `spec/N11-BYTES.md` has the design and the measurements.
- **Black Hole decodes comet's page in 13 ms**, from 23, against xz's 9. Its fast mode now also packs
  smaller than xz -9e (151,001 bytes against 152,024).
- **Black Hole's two functions changed signature**: `blackhole_pack` and `blackhole_unpack` take and
  answer `[u8]`. Convert an `[Int]` with `array_u8_from_ints` from `std/array.bx`.
- **`crc32_u8`** in `std/hash.bx`: the same CRC-32 over a `[u8]`, eight bytes a step.

1.9.1 made Black Hole decode faster and every WebAssembly module smaller.

- **Each runtime message is one constant.** The compiler gave every function its own copy of the
  stack-overflow and shift-range messages; comet's page module is 12% smaller for it (1,044,165 →
  921,461 bytes) and the Black Hole decoder 15% (65,001 → 55,732).
- **`crc32` is table-driven above 256 bytes**: a megabyte in 1.8 ms instead of 7.4, the same answers.
- **Black Hole decodes faster**: 23 ms natively for comet's page in fast mode, from 30, and in
  16 KB slices so a browser optimises the loop. `spec/N10-BLACKHOLE.md` §15 has the profile, the
  fixes, and what is still slower than xz (10 ms) and why.

1.9.0 added Black Hole, Burxt's own compressor, and makes WebAssembly multiply at full
speed.

- **`std/blackhole.bx`** writes and reads `.bh` files: lossless, a recipe rather than code, and every
  limit checked before a byte is unpacked, so a hostile file is refused by name rather than decoded.
  On comet's 1,043,949-byte page module, measured 2026-12-27: gzip -9 253,852 bytes, zstd -22
  185,936, **Black Hole fast 162,218**, xz -9e 159,572, **Black Hole dense 157,755**. The decoder
  compiles to 61,902 bytes of WebAssembly. `spec/N10-BLACKHOLE.md` §14 has the numbers and the one
  goal missed (fast mode decodes in 30 ms natively against xz's 9 ms). `std/deflate.bx` also gains
  `deflate_dense_into`, standard DEFLATE 3.4% smaller than gzip -9.
- **WebAssembly no longer calls the host for every multiplication.** An overflow-checked product on
  a 32-bit target went through `__multi3`, which a browser implements with BigInts; the Black Hole
  decoder took 3.9 s in wasm against 89 ms natively. When both operands fit in 32 bits the product
  is now one plain multiply, and only wider operands take the checked path. Existing star and
  BMX pages get faster by rebuilding.

1.8.3 fixed one thing a multi-file program found. (1.8.2 was tagged with the same fix and
never released: its new test imported the standard library, which the suite's own runner does not
provide, so the release stopped at the gate as it should.)

- **An interface could not declare a method returning `Option<T>` or `Result<T, E>`.** Every
  implementation was refused with "returns Option$Account but the interface declares
  Option<Account>", because interface signatures skipped the step that names a generic's
  instantiation. A repository interface, `find(self, id: String) -> Option<Account>`, is the
  first thing a layered program declares, and it now compiles.

1.8.1 fixed four things a public service and the release build found in its first day.

- **`std/json.bx` used quadratic memory** on text with many characters to escape. Every newline
  copied everything built so far, so a megabyte of program output cost about 9 GB. One visitor's
  print loop took a playground worker to 13.7 GB. Escaping, rendering and parsing are now linear,
  and a test measures the cost.
- **`http_serve` survives a visitor who resets and one who never speaks.** A silent connection used
  to block the one-connection-at-a-time server forever. Each connection now gets a 10 s timeout,
  and only a broken listener stops the loop.
- **On macOS, a client that reset could kill the server.** `net_write` suppressed SIGPIPE with
  Linux's flag, which Darwin does not honour. A program that accepts a connection now ignores
  SIGPIPE, as a TLS server already did. `http_serve_on` runs the same loop on a socket the
  caller already listens on.
- **Burxt's MCP server works with a real client.** The example server held its answers until stdin
  closed, replied to a notification, and `burxt mcp-schema` wrote numeric bounds as strings, which
  JSON Schema forbids, so clients dropped the tool. Each answer is now flushed, notifications get
  no reply, and bounds are JSON numbers.

1.8 lets a Burxt program **serve HTTPS itself**, with no proxy in front of it.
`std/tls.bx` gains its server half, still by binding OpenSSL rather than writing a handshake:
`tls_server_context` loads the `fullchain.pem` and `privkey.pem` certbot writes, `tls_accept` wraps an
accepted socket, `tls_serve_one` is `http_serve_one` over TLS, and `tls_server_reload` picks up a
renewed certificate without a restart. A scanner speaking garbage to port 443 gets `None`, not a
crash; a client that connects and never speaks is cut off by the socket timeout (`net_set_timeouts`,
new in `std/net.bx`); and a visitor who hangs up mid-answer no longer kills the worker, because
OpenSSL writes with `write()` and SIGPIPE is now ignored once a server exists. Link with
`-lssl -lcrypto`.

It also fixes two places where memory was released while still in use: `argument` and `c_bytes_at`
copy into program memory, and the compiler did not know it, so a value returned through them could
be freed under the caller. And `burxt check -` (source on stdin, as an editor or a playground sends
it) now resolves `use` lines the way a file in the current directory would.

1.7 added `print_exact` — a String to standard output with **nothing** appended, which
is what a program needs to speak a protocol down its own stdout. LSP framing is `Content-Length: N`,
a blank line, then exactly N bytes; `print` and `print_error` always append a newline, and the routes
that look like they replace them reach a different stream that reorders against `print` and truncates
when stdout is a regular file. A third print statement rather than a builtin, so the per-type
formatter cannot fork.

It also fixes two library defects, both reported against the published 1.6.0 rather than found here.
`json_escape` escaped seven characters and passed the other twenty-five control bytes through raw,
which RFC 8259 §7 forbids — so `json_render` emitted text that is not JSON, and for a zero byte a
string that never closed; all thirty-two now round-trip through a parser that never heard of Burxt.
And `html_escape` wrote `'` as `&#39;` where every other escaper writes `&#x27;` — valid HTML, and
one byte different from the implementation people port from, which is enough to make a port avoid
the library. **If you have a committed page generated by `html_escape`, apostrophes in it move.**

1.6 is the release where every tool in this repository is written in Burxt. The
generators, the refusals page, the reference, the packer, the icon deriver and the release script
are all `.bx` — 2,131 lines of Python became 130, and the 130 that remain are
[`examples/pos-python/`](examples/pos-python/), which exists to be compared against the Burxt
program beside it. `lib/inflate.bx` reads DEFLATE and zlib streams, so a Burxt program can open a
`.vsix` or a PNG; `adler32` joins `crc32` in `lib/hash.bx`; and `burxt run x.bx -- args` passes
arguments to the program rather than the linker.

1.5 is the release that stops Python writing Burxt's own packages. A `.vsix` is a ZIP,
and three repositories each had a Python packer for one; `lib/zip.bx` writes the archive and
`lib/deflate.bx` compresses it, both verified by decompressors that have never heard of Burxt —
zlib inflates every stream byte-exact, and `unzip -t` accepts the archives. The rule being answered
is that if something can be written in Burxt it must be, and reaching for another language is a gap
report rather than a solution.

1.4 is the release that lets a Burxt program answer a request and make one.
`lib/http.bx` parses a request into an `HttpRequest` and renders an `HttpResponse` over the sockets
that already existed — a method, a path, a decoded query, headers, a body — and `lib/tls.bx` binds
OpenSSL so a client can fetch over verified HTTPS. Neither needed a compiler change; what was
missing was the framing between `net_accept` and a document.

It also carries the first half of M17: `Handle<T>` with `handle_of` and `handle_value`, so a host
can hold a TYPED value between calls instead of passing its state as text. Plus a growable region —
the arena adds chunks on demand rather than taking one and dying when it runs out — and four
refusals that used to be crashes or silence, including a linked list that passed `burxt check` and
then overflowed the compiler's own stack.

**Two names are reserved that were not before**, per the compatibility promise: `handle_of` and
`handle_value`. A program that declared either stops compiling, with a named error on the line.

1.3 was the release that made 1.2's promise true. 1.2 shipped `use "std/…"` — the
prefix that lets a dependency reach the standard library — and then the first two packages built on
it found that they still could not compile: an update function could not hand back the model it was
given, and a `pure` view could not call the JSON encoder, because 99 library functions that could
have said `pure` did not. Both are fixed here, along with a use-after-free that freed a String while
a returned value still pointed at it.

1.2 was the first Burxt a package can build on. `use "std/…"` lets a dependency reach
the standard library, which sounds small and is the whole difference between a language you can read
and one you can build on: before it, a library written outside this repository could not use `lib/`
at all, because `use` resolved relative to the importing file. Two projects moved out of `lib/` to
prove it — [BMX](https://github.com/andrecorugda/bmx), the document format, and
[star-burxt](https://github.com/andrecorugda/star-burxt), the front-end framework — and each is now
an ordinary dependency with its own repository, CI and version.

1.1 added TCP sockets (`lib/net.bx`), processes (`os_fork`), and the one builtin that
turned out to be the whole of the network wall — `c_bytes_to`, the mirror of `c_bytes_at`. See
[`spec/1.1/M16-NETWORK.md`](spec/1.1/M16-NETWORK.md) for what the wall actually was.

The 1.0 bar was written down before the work started and it was not moved:

> A language someone outside this repository can ship on. They can write a real program, **test** it,
> **debug** it, **depend** on other people's code, and hand it to a shell that understands what it
> says — and everything deliberately absent is **named, with its reason**, in one place.

- **[What Burxt does not do](https://andrecorugda.github.io/burxt/limitations.html)** — every gap and
  every deliberate absence, with the reason.
- **[Compared to other languages](https://andrecorugda.github.io/burxt/comparison.html)** — row by
  row, including the rows where other languages win.
- **[What it promises between versions](https://andrecorugda.github.io/burxt/compatibility.html)** —
  and the one command that enforces it.

**Burxt compiles Burxt, and the two compilers agree.** The compiler is written in Burxt — lexer,
parser, typechecker and an LLVM-IR backend, **25,442 lines** of it — and it compiles its own source.
The compiler *it* produces emits **byte-identical** output for that same source: the fixpoint that
says the two implementations agree about the whole language, rather than about the programs someone
thought to test.

**The Burxt compiler compiles all 217 pass programs — 0 refused — and every one prints the same
bytes as the Rust compiler's build of it.** Decimals, `match`, `return tail`, `external function`,
interpolation, generics, maps, tuples and generic interfaces included.

The suite is **217 pass · 375 fail · 59 panic fixtures and 120 invariants**, and the standard library
is 25 modules. A fail fixture exists for every refusal, with the reason in the fixture's comment,
because a passing test cannot tell "supported" from "never examined".

## Running a Burxt program

Three ways, depending on how you like to work.

**In a terminal.** Write a file, run it — there is no project file, no manifest, no build step to configure:

```sh
$ cat > hello.bx <<'EOF'
let name: String = "world";
region r {
    print("hello, " + name + "!");
}
let price: Decimal<2> = 19.99;
print(price * 3);
EOF

$ burxt run hello.bx        # compiles to native code, then runs it
hello, world!
59.97
```

`burxt run` compiles through LLVM to a real executable and runs it — there is no interpreter and no VM, so what runs is the same machine code you would ship. Use `burxt build hello.bx -o hello` to keep the binary, and `-o` on either to say where it goes.

**In VS Code.** Install the extension (below) and open a `.bx` file: you get syntax highlighting, live diagnostics as you type, hover, and a **▶ Run button** in the editor title bar — or `Ctrl+F5`. The program runs in a terminal, and the executable goes to a temp path rather than beside your source.

**As an installed command.** A prebuilt release puts `burxt` on your PATH, with no Rust and no LLVM to
install — see [Installing](#installing-no-rust-needed) below. `cargo install --path .` is only for
building the compiler from this source.

**In a browser.** [play.burxt-lang.org](https://play.burxt-lang.org) runs Burxt programs with nothing
installed.

## The standard library

```burxt
use "lib/string.bx";
use "lib/files.bx";
use "lib/os.bx";

region r {
    let names: [String] = file_list_directory("/etc");
    print(string_join(names, ", "));
}
```

Written in Burxt, from the same builtins any program has — nothing in it is privileged.
[`lib/`](lib/) holds strings (`string_find`, `string_split`, `string_trim`, `string_join`, `string_to_int`),
files (`file_read`, `file_append`, `file_exists`, `file_list_directory`, `file_delete`) and the machine
(`os_args`, `os_run`, `os_capture`, `os_now`).

The real reason it exists: Burxt refuses a C return whose ownership it cannot describe, so
`opendir` and `getenv` are out of reach directly, and **every program that works around that
itself is making a promise the compiler cannot check.** Here the promise is made once, in the
open, with the reasoning beside it.

## Learning it

- **[The guide](docs/guide/)** — ten pages in reading order: getting started, numbers and
  money, types, memory, contracts, the C boundary, modules, generics, absence and failure, maps
  — plus a full reference of every keyword, builtin, operator and error message.
- **[The examples](examples/)** — one program per idea, all of them compiling. Each ends
  with a *"what the compiler refuses, and why"* section quoting the real error text, because
  what a compiler declines to compile says more about it than what it accepts.
- **[The design log](docs/log/)** — every version, what it decided and what it cost.

## Installing (no Rust needed)

**You do not need Rust to use Burxt.** A release is one self-contained binary with LLVM built in;
Rust only builds the bootstrap compiler from source. Step-by-step pages, each with the expected output
and how to uninstall:

| You are on | Steps |
|---|---|
| Linux (Ubuntu, Debian, Fedora, Arch; x86-64 or ARM) | [burxt-lang.org/install/linux](https://burxt-lang.org/install/linux.html) |
| macOS (Apple silicon or Intel) | [burxt-lang.org/install/macos](https://burxt-lang.org/install/macos.html) |
| Windows 10 or 11, native `burxt.exe` (no WSL, no Docker) | [burxt-lang.org/install/windows](https://burxt-lang.org/install/windows.html) |
| Docker, any system | [burxt-lang.org/install/docker](https://burxt-lang.org/install/docker.html) |
| No install at all | [play.burxt-lang.org](https://play.burxt-lang.org) |
| VS Code, Neovim, Helix | [burxt-lang.org/install/editor](https://burxt-lang.org/install/editor.html) |
| Building the compiler itself | [burxt-lang.org/install/source](https://burxt-lang.org/install/source.html) |
| Something went wrong | [burxt-lang.org/install/troubleshooting](https://burxt-lang.org/install/troubleshooting.html) |

**Linux or macOS**, in a terminal:

```sh
curl -fsSL https://burxt-lang.org/install.sh | sh
```

**Windows 10 or 11**, in PowerShell (a native `burxt.exe`, no WSL, no administrator rights):

```powershell
irm https://burxt-lang.org/install.ps1 | iex
```

Each installer brings what Burxt needs with it: the C toolchain `burxt build` links with, and git for
packages. Then, in a new terminal:

```sh
burxt new my-app && cd my-app
burxt run main.bx
burxt add star          # a package, and BMX, which it needs
burxt update star       # later: its newest version, and what that needs
```

**Burxt is its own package manager**: `burxt add` writes the dependency into `burxt.package`, fetches
it, and adds what that package needs; `burxt.lock` pins every commit. It manages itself the same way:
`burxt update` for the newest release, `burxt update X.Y.Z` to pin one, `burxt uninstall` to remove
it. A particular release from the start:

```sh
V=1.14.5
curl -fsSL https://burxt-lang.org/install.sh | sh -s -- --version $V
```

**Docker** (Linux or macOS shell; Windows PowerShell uses `"${PWD}:/work"` and no `--user`):

```sh
docker run --rm -v "$PWD:/work" --user "$(id -u):$(id -g)" ghcr.io/andrecorugda/burxt run hello.bx
```

A plain-text version of all of this, for AI agents, is at
[burxt-lang.org/llms.txt](https://burxt-lang.org/llms.txt).

**What Burxt needs on your machine: a C compiler**, for `burxt build` to link with, and on a minimal
Linux image five shared libraries (`apt-get install libffi8 libtinfo6 zlib1g libzstd1`; a desktop
distribution already has them). The installers add whichever of these are missing. `burxt check`
needs nothing at all.

**What the programs you compile need: libc.** A Burxt executable is about **16 KB** with no runtime
behind it — the allocator, the string operations and the overflow checks are emitted into every
module.

The sizes, measured rather than estimated: **48 MB** for the stripped binary, **18 MB** compressed
in the tarball. Almost all of that is LLVM, and it is a deliberate trade — one download now against
a version-matched system dependency forever, which is the commonest first-run failure for languages
that go the other way.

`scripts/release.sh` unpacks its own tarball into a scratch directory and compiles a program with
the *unpacked* binary before it reports success, so a broken artifact fails at build time rather
than on somebody's machine.

## Building the compiler

Burxt's compiler (the bootstrap/stage-0 compiler) is written in Rust and emits native code via LLVM 18. The Burxt-written compiler in `src/burxt-compiler/main.bx` is built by it — see [self-hosting](#status).

Requirements:
- Rust (via [rustup](https://rustup.rs))
- LLVM 18 development libraries. On Debian/Ubuntu: `llvm-18-dev`, `libpolly-18-dev`, `libzstd-dev`, `clang-18`. On macOS: `brew install llvm@18`.

```sh
# point the LLVM bindings at your LLVM 18 install
export LLVM_SYS_181_PREFIX=/usr/lib/llvm-18     # or $(brew --prefix llvm@18) on macOS

cargo build
./target/debug/burxt run examples/money.bx      # prints 59.97
```

Commands:
```
burxt check   <file.bx>                  parse and typecheck only — no LLVM, no linker
burxt where   <import>                   where a package import lands on disk
burxt build   <file.bx> [link args...]   compile to a native executable
burxt run     <file.bx> [link args...]   compile, then run
burxt emit-ir <file.bx>                  print the generated LLVM IR
burxt layout  <file.bx>                  print record layouts (size, alignment, field offsets)
```

Arguments after the source file are passed to the system linker unchanged, so the
C you declare with `external function` can actually be linked:
`burxt run pay.bx cside.o -lm`.

The suite also runs **on Burxt**: [`tests/runner.bx`](tests/runner.bx) walks the same
fixtures and reports the same verdict, and a Rust test asserts the two agree — including
the case where that runner is itself compiled by the Burxt compiler.

```sh
burxt build tests/runner.bx -o /tmp/burxt-runner && /tmp/burxt-runner
running the suite with ./target/debug/burxt
ran 299, passed 299, failed 0
all green
```

Run the test suite with `cargo test`. It is data-driven: every program in
`tests/pass/` must compile and produce exactly its recorded output, every
program in `tests/fail/` must be *rejected* with its recorded error, and every
program in `tests/panic/` must compile but die at runtime with its recorded
message. Adding a test means dropping two files in a directory.

## Editor support

<img src="assets/burxt-b-favicon-48.png" alt="" width="20" height="20" align="top"> Syntax
highlighting, live diagnostics and hover, with no `npm install`:

```sh
burxt run editors/vscode/pack.bx                          # no npm, no vsce, no Python
code --install-extension editors/vscode/burxt.vsix        # then reload the window
```

That gives VS Code syntax highlighting, **errors as you type, and hover** — with no
`npm install`. Hovering a value shows its exact type *and what that type
guarantees*:

```text
Decimal<2, RoundHalfEven>

Exact decimal, 2 decimal places. A result that needs rounding rounds half to even
(banker's rounding).
```

Syntax highlighting for VS Code (and any editor that reads TextMate grammars)
lives in [`editors/`](editors/). The grammar is checked against the compiler by a
test, so a keyword cannot exist in one and not the other.

For every other editor, **diagnostics as you type** come from `burxt lsp`, a
language server over stdio:

```lua
-- Neovim, no plugin manager needed; Helix and Zed configs are in editors/ too
vim.lsp.start({ name = "burxt-lsp", cmd = { "burxt", "lsp" } })
```

Errors carry a position, so the terminal prints the offending line with a caret
under it, and `burxt check file.bx --json` gives editors and CI the same
diagnostic with LSP-ready positions.

[`editors/README.md`](editors/README.md) records what is still missing (hover,
go-to-definition, a tree-sitter grammar for Neovim/Helix colour) and why `.bx`
files are not yet coloured on github.com.

## Design

Burxt is designed deliberately, with decisions recorded rather than improvised. `DESIGN.md` holds the design north star (identity, OOP model, SOLID stance, correctness principles, signature grammar) and the roadmap; [`docs/log/`](docs/log/) holds the milestone log, one file per stretch of versions. Milestone specs (aggregate ABI, interfaces) and a superseded/deferred-features ledger keep the reasoning trail auditable — the language stays small on purpose.

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first — Burxt is built with a specific discipline (small verified increments, resist the kitchen sink) that keeps it coherent, and understanding it before proposing changes will make your contribution land.

## License

Licensed under either of

- MIT license ([LICENSE-MIT](LICENSE-MIT))
- Apache License, Version 2.0 ([LICENSE-APACHE](LICENSE-APACHE))

at your option. Unless you explicitly state otherwise, any contribution you submit for inclusion in Burxt shall be dual-licensed as above, without any additional terms or conditions.
