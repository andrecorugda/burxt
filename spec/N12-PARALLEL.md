# N12 — `parallel`: shadow clones on every core

> Status: **proposed 2026-12-28; the keyword and the shape approved by Andre the same day ("use
> parallel then, go ahead").** §3, the alias rule, was found while writing this and is a fix to a
> defect that exists today, independent of `parallel`. Nothing here is built yet.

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

**The rule.** A value whose type may hold an array (`may_be_region_storage` minus `String`, which is
never written in place) may be bound to a `mutable` name, assigned to one, or placed in a class or
array literal headed for one, **only if every place it may alias is itself writable here**: a fresh
value, a `mutable` local, or a `mutable` parameter. What it may alias is computed by one recursive
function over the expression, so the rule lives in one place rather than at every binding site:

- a variable, field or element aliases its root variable;
- a literal aliases the union of what its parts alias;
- a call aliases the arguments `relay_params` already records as possibly returned;
- a `for` or `match` binding aliases what it was taken from;
- anything of a type that cannot hold an array aliases nothing.

Refused otherwise, with advice in the house style:

```
error: `ys` is mutable, but the array it is given belongs to `xs`, which is not: writing through
       `ys` would change `xs` behind its back. Take your own copy: `let mutable ys: [Int] = copy_of(xs);`
```

`lib/set.bx`'s pattern stays legal: it lifts a field of `mutable self`, which is writable. Measured
2026-12-28 by a pattern search, about 20 bindings across `lib/`, the compilers, the engine and star
have the shape `let mutable x: [..] = name;`; each will be read, and the ones the rule refuses either
gain `copy_of` or turn out to have been writing through an alias by accident.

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
3. Threads, thread-local arenas and the copy home in both compilers; the identity and speed tests.
4. The engine solves islands with `parallel`; measured against today's 8.8 ms.
5. The engine's island workers in the browser.
