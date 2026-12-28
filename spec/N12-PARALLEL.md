# N12 — `parallel`: shadow clones on every core

> Status: **approved by Andre 2026-12-28** ("use parallel then, go ahead"; "go do what you need we
> need to finish the engine"). **§3 and §5 DONE in both compilers the same day; §4 on one thread (stage 2)
> and §6, threads (stage 3), DONE too.** The engine's islands (stage 4) next.

## 1. The program that needs it

The feature bar (`CONTRIBUTING.md`): *a concrete, required program that cannot be written without
it.* The Burxt Game Engine's physics is that program. Measured 2026-12-27 (`docs/PHYSICS.md` in
the engine repository): 500 stacked boxes take **8.8 ms a step natively and 16.2 ms in wasm**, one
whole 60 fps frame, on one core of a 22-core machine. Every large engine spreads this work over
cores. Burxt has no threads (`docs/limitations.md`, "No threads. Processes, yes"), so the engine is
capped at one core whatever it does.

The work divides naturally. Bodies that touch or are joined form an **island**, which the engine
already computes for sleeping, and islands do not affect each other within a step. Solving them is
the same pure function applied to independent inputs. Terrain generation, mesh building,
pathfinding and compression have the same shape.

## 2. Whose idea this is

**The mechanism is Andre's Naruto memory model** (`NOVELTY.md` §9, specified in `M17-HANDLES.md`,
named 2026-08-18): *a frame is a shadow clone. It works in its own space, and when it dispels,
everything it made vanishes except what it learned, which returns to the original.* M17 runs one
clone at a time, for memory. This spec runs many at once, for cores, which is what shadow clones
do in the story:

| Shadow clones | `parallel` |
|---|---|
| many clones work at the same time | one call per element, on every core |
| each clone has its own body | each call allocates in its own arena |
| clones cannot interfere | the function must be `pure` (§4), so no call can write what another sees |
| a clone dispels and what it made vanishes | the call's arena is freed in one move |
| only what it learned returns | only the result is copied home (`copy_of`, §5) |

The keyword is `parallel` (Andre, 2026-12-28), the plain word, by the rule that every keyword is the
word it means. "Shadow clones" names the mechanism in this spec, the docs and the error messages,
as "Naruto memory model" already does for `copy_down`.

## 3. Prerequisite: an alias may not write through a name that cannot write

**Measured 2026-12-28 on 1.11.0, stage-0:**

```burxt
pure function poke(xs: [Int]) -> Int {
    let mutable ys: [Int] = xs;      // shares xs's buffer
    ys[0] = 99;
    return 0;
}
let a: [Int] = [1, 2, 3];            // immutable
print(poke(a));
print(a[0]);                         // 99
```

A `pure` function changed its caller's data, and the data was declared immutable. Assigning an
array copies its pointer, not its buffer; `lib/array.bx` documents that as the semantics and
`lib/set.bx` relies on it on purpose. **Sharing is not the defect. Writing through a name that was
never allowed to write is.** It breaks two promises the language makes today, `let` and `pure`, and
under `parallel` it would be a data race. Probes, all accepted and all writing into `a`:

| shape | accepted today |
|---|---|
| `let mutable ys = xs` (xs a parameter) | yes |
| `let mutable w: V = v; w.xs[0] = 5` (a class holding an array) | yes |
| `let mutable ys = same(xs)` (a function that returns its argument) | yes |
| `let mutable b = a` at top level, `a` immutable | yes |
| `xs[0] = 5` directly through a parameter | refused (already) |
| `pure function f(mutable xs: [Int])` | refused (already) |

**The rule, as built (2026-12-28).** When a value whose type may hold an array is stored somewhere
writable (a `let mutable`, an assignment, a field or element store, a `push`), and anything it may
point into belongs to a name that is not writable here, **the store takes its own deep copy**
(`copy_of`, §5). What it may point into is one recursive walk over the expression, the same walk the
relay analysis already does:

- a variable, field or element points into its root variable;
- a literal, into what its parts point into;
- a call, into the arguments `relay_params` records as possibly returned;
- anything of a type that cannot hold an array, into nothing.

**Why a copy and not a refusal, which this section first proposed.** The library's own containers
store their arguments: `Map.set(key, value)` pushes `value`, an immutable parameter, into `self`. A
refusal would have refused `lib/map.bx`. The copy is what the compiler's own refusal message already
promised ("a parameter is a copy unless the signature says otherwise"), and a correct program cannot
tell the difference: it never wrote through such a name. Only the defect changes behaviour. The cost
is one copy where an array crosses from read-only to writable, and none anywhere else: `lib/set.bx`'s
lift of a field of `mutable self` still shares, because both names may write.

Measured on landing: the full suite in both compilers, the self-hosting fixpoint included, passed
unchanged, so no existing program depended on the defect. The fixture
`tests/pass/a_store_never_writes_through_a_read_only_name.bx` covers the probes above plus a class of
classes, a generic container, an enum payload, a fixed array of classes inside a class, `push`, field
and element stores, `copy_of`, and the sharing that stays.

## 4. `parallel`

```burxt
let results: [IslandResult] = parallel solve_island(view, islands);
```

**Meaning:** call `solve_island(view, islands[i])` for every `i`, and answer the results in the order
of `islands`. Every argument but the last is shared by all calls, read-only; the last must be an
array, and one call is made per element.

**Rules, each a named refusal:**

1. The callee is a named `pure` function. Purity already forbids I/O, `mutable` parameters and reading
   mutable globals (a top-level `let` is not visible inside functions); §3 closes the alias hole. So
   two calls cannot race: neither can write anything the other can see.
2. The last argument is an array; its element type is the callee's last parameter type.
3. The result type may not hold a `Handle` or a `dynamic` value (v1): a handle names an entry in a
   table the clone owns, and a `dynamic` value's copy is not defined yet. Everything else is copied
   home.
4. `parallel` is an expression whose type is `[R]`, where `R` is the callee's result.

**Exactness.** The result is bit-identical to the ordinary loop, on 1 core or 64:

```burxt
let mutable results: [IslandResult] = [];
for island in islands { push(results, solve_island(view, island)); }
```

That is the specification `parallel` is tested against, fixture by fixture (§8).

**Failure.** If calls fail (a broken contract, an index out of range, overflow), the program reports
the failure of the **lowest-numbered** element and exits as that failure would. The calls are
independent, so that is exactly the failure the ordinary loop stops at, and a program fails the same
way whatever the core count. A clone that fails stops; the others finish; the report waits for all.

## 5. `copy_of(x)`: the walk home

`copy_of(x)` answers a value equal to `x` that shares no array with it, at any depth. It is the
§3 remedy, and it is `copy_down`: generated per type from the layout the compiler already computes
(`burxt layout`), following exactly the fields that may hold an array or string. No tracing, no
roots, no runtime type information. A `String` is copied too when it lives in an arena, because a
clone's arena is freed.

## 6. How it runs

### As built (2026-12-28)

The design below held, with five changes made while building it, each for a reason a test can see.

**The pieces.** A program that uses `parallel` links a small **clone runtime**, one text written twice
(`CLONE_RUNTIME` in `codegen.rs`, `clone_runtime_text` in `emit.bx`;
`the_clone_runtime_is_the_same_text_in_both_compilers` holds them byte-equal). A program that does not
use `parallel` is untouched, byte for byte. Each `parallel` also gets a generated worker,
`burxt.parallel.N(job)`, which runs the ordinary loop over its block: the callee is known at compile
time, so no user function pointer crosses into C.

**What becomes per-thread.** The arena (`burxt.heap.*` in stage-0, `@burxt.bump`/`@burxt.chunks`/
`@burxt.chunk_shift` in stage-1), the stack floor, and the handle table become `thread_local`. A clone
reads the shared arguments and the array through the caller's own slots, since the caller is waiting
in the join and nothing writes them.

**Coming home.** After the join the caller copies every answer home in index order, deep-copying
arrays exactly as `copy_of` does, then frees each clone's chunks.

**How many.** `min(cores, elements)`, contiguous blocks. `BURXT_THREADS=n` overrides it, and `1` is
the ordinary loop on the caller's thread. A `parallel` inside a clone runs on that clone's thread.
Each clone has a **16 MiB** stack, set through the thread's attributes, and its stack guard is
measured from that stack's own end rather than `main`'s.

1. **A failure is repeated, not recorded.** A runtime error inside a clone is silent: the runtime's
   `exit`, `dprintf`, `fprintf` and `fputs` are routed through wrappers that, in a clone, record the
   failing index and end the thread. After the join the caller finds the first block that failed and
   **runs that element again on its own thread**, where it fails for real, with exactly the message
   and exit code the ordinary loop prints. A pure call repeats exactly, so recording the message would
   only have added a buffer to keep in sync. If the repeat *succeeds*, the failure came from the
   machine (memory, a thread's stack), and the program says so and exits 70 rather than return an
   answer the ordinary loop would not have.
2. **A thread that cannot be started costs speed, not the answer.** If `pthread_create` refuses, every
   clone's work is discarded and the whole `parallel` runs on the caller's thread.
3. **Handles are refused in both directions.** A clone's handle table is its own and starts empty, so a
   handle *handed to* a clone names nothing there (`parallel_cannot_hand_a_clone_a_handle`), as well
   as one brought home.
4. **Strings are refused in answers, in v1** (`parallel_cannot_bring_a_string_home`). A String the
   clone builds lives in the clone's chunks, which are freed once its answers are home, and a copy
   shares Strings rather than copying them. Copying Strings home is the fix, and it is deferred until
   a program needs it: the engine's islands return numbers.
5. **wasm32 and Windows link the one-clone runtime**, whose every answer is "one clone": the same
   results through the same code, without the speed and without a thread library. wasm32 has no
   threads (the browser's cores are the engine's workers, stage 5). Windows is not yet measured:
   llvm-mingw links winpthreads, but `sysconf` and the link line are unverified there.

**Measured (2026-12-28, Linux, 22 logical cores, stage-0).** A CPU-bound `parallel` over 44 elements:
2.00 s on 1 thread, 1.02 s on 2, 0.52 s on 4, 0.29 s on 8, 0.16 s on 22. **12.5×**, with the same
answer on every row. The same program from stage-1: 0.86 s on 1 thread, 0.15 s on 16.

**Not yet.** The CPU count is `sysconf(84)`, Linux's `_SC_NPROCESSORS_ONLN`. macOS numbers that
query differently, so there the default count is wrong (still deterministic, still the same answer);
`BURXT_THREADS` sets it.

### The design as approved


**Native (Linux, macOS, Windows).** Threads, created by the compiler's own generated entry function:
the callee is known at compile time, so no user function pointer crosses into C, which is what kept
the door shut (`docs/limitations.md`). Linux and macOS use `pthread_create`; Windows the same through
llvm-mingw's winpthreads. Each thread gets an 8 MB stack, as a program's main thread does.

- **Arenas.** The bump cursor, chunk table and chunk size become thread-local. A clone allocates in
  its own chunks (`malloc` is thread-safe) and never touches the caller's arena.
- **Coming home.** After every clone has finished, the CALLER copies the results home in index
  order with `copy_of`, then frees each clone's chunks. The copy runs on the caller's thread because
  the caller's arena is not shared.
- **How many threads.** `min(cores, elements)`, elements dealt out in contiguous blocks.
  `BURXT_THREADS=n` overrides it, and `1` runs everything on the caller's thread, which is the
  reference run of §8.
- **Failures.** A runtime error inside a clone records its message and element index and ends that
  thread rather than the process; after the join, the lowest is printed and the program exits.

**Browser (wasm32).** One call after another on the one thread, through the same code path as
`BURXT_THREADS=1`: the same result, without the speed. The engine's island workers (Web Workers, each
running the same module) are the browser's cores, in the engine repository, after this ships.

## 7. Approaches considered

| | what it is | why not |
|---|---|---|
| **A. `parallel f(shared, items)`, pure only** (chosen) | independent calls, results collected in order | — |
| B. a parallel `for` writing into shared arrays | iterations write disjoint elements | proving disjointness fails for islands, whose bodies scatter across the arrays; needs runtime checks |
| C. threads, locks, channels | general concurrency | the design record rejects it: safety *derived from a declared invariant rather than from a lock somebody remembered* |
| D. region transfer first (M1 in full) | regions handed between threads | not needed: pure calls share nothing writable, so nothing transfers but results |
| E. one shared arena with an atomic cursor | no copy home | a `region` closing inside one clone would free the others' memory; every allocation in every program pays an atomic |

## 8. Tests

- `tests/fail/`: each §3 shape refused; `parallel` on a non-pure function, on a non-array last
  argument, on a mismatched element type, with a `Handle` result.
- `tests/pass/`: §3's `lib/set.bx` shape still accepted; `copy_of` on nested classes; `parallel` with
  0, 1 and more elements than cores, shared arguments, strings and arrays in results.
- `tests/panic/`: two failing elements; the lower one is the one reported.
- **Thread-count identity:** a fixture's output under `BURXT_THREADS=1, 2, 8` and unset is
  byte-identical, asserted in both compilers, and equal to the written expectation (agreement AND
  content).
- **Speed, measured and quoted:** a CPU-bound `parallel` over 22 cores against `BURXT_THREADS=1`.

## 9. Stages

1. §3 in both compilers, with `copy_of`, and every refused site in the repositories fixed.
2. `parallel` checked and run on one thread in both compilers (the wasm path, and the reference).
   **DONE 2026-12-28.** Two decisions made while building it:
   - **Generic callees are refused in v1**, in both compilers, with the advice to wrap one in a
     concrete `pure function`. Stage-1 names a slice's element by a type NODE, and a generic
     callee's return type is a parameter with no node of its own once the call's bindings are
     dropped. The engine needs none, so it waits for a program that does.
   - **In stage-1 a `parallel` is a call node (kind 13) with `value` 1, not a node kind of its
     own.** Every walker that reasons about a call (relays, regions, effects, release) then treats
     it correctly as a call of `f` with these arguments; a new kind that one walker forgot would
     have silently dropped a use from the region analysis. Stage-0's `Parallel` arm counts every
     argument as a possible alias root and relay source, so at worst one copy too many.
3. Threads, thread-local arenas and the copy home in both compilers; the identity and speed tests.
   **DONE 2026-12-28**; §6 "As built" has the five changes and the measurement.
   `parallel_answers_the_same_for_every_number_of_threads` runs three programs, built by both
   compilers, under `BURXT_THREADS` 1, 2 and 5, and requires byte-identical output, stderr and exit
   code, plus the content: the answers, a slow failure at element 1 that is reported even though a
   fast one at element 6 is met first in time, and a library that declares `free` and `getenv` itself.
4. The engine solves islands with `parallel`; measured against today's 8.8 ms.
5. The engine's island workers in the browser.
