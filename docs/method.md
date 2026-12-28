---
title: How Burxt is made
---

# How Burxt is made

Burxt is open source, and the code is the smaller part of what it has to offer. Tools change every
year. The way of thinking that produced this language changes more slowly, and it is the part a
future researcher can reuse in a language, a compiler, or a field that does not exist yet.

This page records that thinking: the premise, the design rules, the working method, and the
techniques that came out of them. Each rule names the failure that taught it, because a rule
without its reason is followed blindly, and then dropped the first time it is inconvenient.

The design record itself lives in `DESIGN.md` and `spec/`. The deliberate refusals are listed on
[What Burxt does not do](limitations.html). This page explains why those documents look the way
they do.

## The premise

> A language strict enough that **an agent cannot make a costly mistake**, and plain enough that
> **a reviewer can see that it didn't.**

Most code is now written with AI help, and the people responsible for it read it rather than type
it. Burxt is built for that pair: an author that reasons locally and fast, and a reviewer that scans.
Neither one holds the whole program in mind.

Exact money and memory safety are consequences of this premise, not the goal. Money is the best
demonstration, because a silent wrong answer costs the most there.

## Design rules

**Every compile error is a review the human does not have to do.** When a rule feels like friction,
the question is not "is this convenient?" but "can a reviewer now skip checking for this?". A
refusal removes a category of mistake from every future review.

**Put each fact where the reader is already looking.** A rounding contract travels through a
function's signature, and a `requires` sits on the declaration. Information stored somewhere else
might as well not exist, for the agent and for the reviewer alike.

**A silent wrong answer is the worst outcome.** It is worse than a crash and far worse than a
refusal, because nobody can see it. Three were once found in one day, each inside a fully green
test suite. That is why Burxt refuses where other languages guess.

**Familiar spelling is a safety feature.** An unfamiliar word is something the reviewer must stop
and decode, and something the agent must have memorized correctly. Burxt aims at people who write
PHP, C# and TypeScript: `interface`, `class X implements Y`, `match`. It keeps Rust's guarantees
with a smaller surface; it is not a copy of Rust.

**Refuse on purpose, and write the refusal down.** Auto-derive, inheritance, operator overloading,
reflection and implicit conversions are absent by decision, each with its reason in the spec. In
December 2026 a newer language shipped compile-time code generation (`@derive`), and the question
came back. The answer was already recorded: generated code is code a reviewer cannot see, and the
benefit, less typing, does not make programs faster or more correct. A refusal that is written down
can be defended in one minute instead of being argued again from the beginning.

**The feature bar: is there a concrete, required program that cannot be written without it?**
Merely convenient features wait in a ledger, together with the event that would earn them a place.
When a feature does pass the bar, a real program is the evidence. `reserve(xs, n)` passed in
December 2026 because Black Hole's decoder had to fake it with a fill-and-truncate trick.

**Separate the goal from the mechanism.** "Async" is a mechanism; concurrency without colored
functions is the goal. Rejecting a mechanism is not rejecting the goal, so say which one you mean,
and then look for the mechanism that fits this language rather than the mainstream one.

**Do not inherit the assumptions of older languages.** When a question has a textbook answer, ask
what that answer was working around, and whether that constraint still exists. Generics in Burxt
did not need the classic rewrite: layouts are cell counts, so `Pair<Int>` and `Pair<Point>` are one
declaration read twice. A rewrite was predicted twice, and both times the answer was a simpler way
of resolving types.

**Scope rules govern what gets built now, never what the language aims for.** Discipline about
shipping and ambition about direction are not in tension.

## The working method

### Two compilers, and why neither is trusted alone

Burxt has two compilers. The first, written in Rust, was the bootstrap. The second, written in
Burxt, is the product, and it compiles itself to a byte-identical fixpoint. Every test runs through
both, and a test checks that they agree.

The rule between them: **Rust may build Burxt; Burxt may not use Rust.** A bootstrap is a debt paid
once; a dependency is permanent.

The two are not translations of each other. Three times the Burxt compiler found a defect in the
Rust one, precisely because it did the same job differently.

### Agreement is not correctness

Two implementations can agree perfectly on the wrong answer, because both came from the same
misunderstanding. A differential test therefore makes two assertions: the two sides agree, *and*
one side says the right thing. The test can then fail in two ways that are told apart, and those two
failures need different fixes.

### Ask what a check would say if the thing were absent

A test named for some work is not evidence that the work happens. For any check, ask: if the thing
it names were missing entirely, would this fail? If the answer is "no", it is not checking. Then run
the reverse direction once. The check that stage-1 programs run as fast as stage-0's was proven by
hiding LLVM's optimizer and watching it fail.

### A list of places to check is not a check

Two people once cleared the same change by confirming it touched nothing under three named
folders. Both were right, and the defect was in a fourth folder that neither thought of as anyone's.
Sweep everything, or say plainly what you skipped.

### When a guard refuses, never make the expected value true

A compare-and-swap whose expected value is read from the thing being compared is a guard with an
off switch. When a check disagrees with a change, first measure whether the change is the first
thing the check has ever forbidden. Usually the change is wrong.

### Measure, do not reason

Estimates about error, speed or platform behavior were wrong often enough to make this a rule.
Reasoning predicted a rounding error of 1e-7 in a vector function; measuring found 4.1e-5, because
an error in a denominator turns into a relative error. Reasoning about macOS was wrong twice; a
fifteen-minute CI probe settled it. A speed claim about another language was checked by building
its release and timing the same four programs.

### Most walls are captions

Seven times, a feature looked blocked and needed no new machinery. Before adding a field, a flag,
a buffer or a type parameter, ask in this order:

1. Is the thing already written down, in pieces, somewhere?
2. Does it need a name at all?
3. Does the existing data already tell the cases apart?
4. Does the rule being cited really apply here, and is it applied the same way everywhere else?
5. Does the problem really need the operation that is refused? A comparison of products often
   replaces a division; a comparison of squares replaces a square root.

The seventh wall was a sentence written on this project's own website, saying the document format
could not express a navigation bar. One render showed that it could.

### Fix the recursion, not the call sites

Nine memory-safety defects in two days had one shape: a single predicate that every rule consults
had no case for one construct. Adding a check at each rule closes every test and leaves the hole one
level deeper. Fix the shared function once.

### The tense is the check

A dated past-tense measurement ("measured on v1.10.0: 13 ms") cannot go stale. An undated
present-tense claim about the code ("this writes every byte") is a specification nobody runs. When
four recorded claims were measured again, all four had changed, and all four had been written in
the present tense. Write measurements with their date or version, and measure again before you
repeat one.

### Three things that are easy to confuse

What the repository contains, what a release contains, and what a user actually has. A green suite
is not a green branch, and a green branch is not a published one.

## Techniques that came out of this

**Exact numbers by default.** There are no binary floats. Money is a decimal with an explicit
rounding contract in its type, and `money_split` divides an amount into parts that always add back
to the total. The game engine works in fixed-point integers, so a simulation gives the same result
on every machine and can be replayed exactly.

**Regions instead of a garbage collector.** Memory is allocated in regions and released all at once
when the region ends. The compiler refuses the programs that would read released memory, and the
error message names the binding and tells you where to declare it instead.

**Parallel with the same answer at any number of threads.** `parallel` runs a function over an array
on every core. The answer, any error, and the exit code are byte-identical at 1, 2 or 22 threads.
When two clones fail, the error reported is the one the first element would have produced if they
had run in order. This was measured at 12.5 times faster on 22 cores, with the same output at every
count.

**A compressor written in the language.** Black Hole (`std/blackhole.bx`) produces smaller files than
`xz -9e` on the project's own test file: 146,869 bytes against 152,024, measured on v1.10.0. Every
way a compressed stream can lie is refused by name instead of being trusted.

**Use the names the optimizer already knows.** A hand-written string scan once took 190 seconds;
calling libc's `strlen` under its real name let LLVM recognize, vectorize and hoist it, and the
same work took 1.2 seconds.

**Let a fact the compiler knows replace a runtime test.** A length is never negative, so a bounds
check `i < 0 || i >= n` is exactly one unsigned comparison. The optimizer cannot know that a length
is non-negative; the compiler does. That removed one branch from every array index (December 2026).

## Speed, without claiming it

Burxt never claimed to be fast. In December 2026 a new language launched with speed as its headline,
and the same four programs were written in both and timed on one pinned core, the two alternating run
by run so that both saw the same load:

| 9 runs each, best / median, ms | that language 0.0.25 | Burxt |
|---|---|---|
| a mixing loop, 10⁹ steps of checked arithmetic and bit operations | 1689 / 1824 | **1298 / 1364** |
| sieve up to 50,000,000 | **522 / 586** | 554 / 606 |
| recursive Fibonacci (38) | **170 / 191** | 199 / 214 |
| Collatz up to 3,000,000 | **871 / 951** | 941 / 1028 |

Burxt keeps every overflow check and every bounds check, and it is within 15% on three programs and
25% faster on the fourth.

The comparison taught two things. First, it found real defects in Burxt itself: the self-hosted
compiler's build did not run LLVM's optimizer, so its programs ran 2 to 5 times slower, and arrays
had no way to reserve room up front. Both are fixed. Second, it caught a measurement error of our
own. An earlier table, taken in separate batches on a busy machine, showed Burxt ahead on three of
the four. Running the two languages alternately removed that advantage. Measure under the same
conditions, or the result reflects the conditions rather than the code.

## For a future researcher

What is still open, as of December 2026:

- Making Burxt's promises into speed: `requires` clauses as optimizer assumptions, and removing a
  bounds check that a `for i in 0..len(xs)` loop already proves.
- Engine islands: physics bodies that never touch, simulated in parallel, with the same answer as
  in sequence.
- Parallel decoding of compressed blocks in Black Hole.

If you take one thing from this page, take the order of the questions: what is the goal; is the
mechanism really required; what would a check say if the thing were missing; and was it measured,
with a date?
