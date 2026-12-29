---
title: Benchmarks
---

# Benchmarks

Burxt checks every addition and multiplication for overflow, every index against its array, and
every call against the end of the stack. This page measures what that costs, against
[Blood](https://blood-lang.org) 0.0.25, a general-purpose language that compiles to native
code and WebAssembly. The programs are below, so anyone can run them again.

## The numbers
{: #the-numbers}

Milliseconds, best and median of 21 runs, lower is better.

<div class="tablewrap" markdown="1">

| Program | What it exercises | Blood 0.0.25 | Burxt 1.12.0 | |
|---|---|---|---|---|
| churn | a billion multiply, shift, xor steps | 1292 / 1327 | **1109 / 1147** | Burxt 14% faster |
| sieve | primes below 50 million in a byte array | 371 / 388 | 378 / 392 | level |
| fib | `fib(38)`, 126 million recursive calls | **123 / 129** | 135 / 139 | Blood 8% faster |
| collatz | the longest Collatz chain below 3 million | 567 / 589 | **530 / 548** | Burxt 7% faster |
| collatz on 22 cores | the same, in 3000 chunks across every core | 89 / 94 | **75 / 87** | Burxt 7-16% faster |

</div>

Both languages print the same answers. The checks stay on in every Burxt build: there is no
unchecked mode to switch to for a benchmark.

## How it was measured
{: #how-it-was-measured}

- **Machine:** Intel Core Ultra 7 155H (22 logical cores), Linux 6.6 under WSL2, 2026-12-29.
- **Builds:** `blood build bench.main --release` and `burxt build b.bx`, each compiler's normal
  release build, with no extra flags.
- **Interleaved:** each round runs Blood, then Burxt, so a slow minute on the machine lands on both.
  The single-thread programs are pinned to one core (`taskset -c 3`); the 22-core one is not.
- **Clocks:** each program times itself with its own language's clock. Both were checked against a
  clock outside the process and agree.
- **Best and median:** this machine varies by about 10% from run to run, so a difference smaller than
  that in one column is not a result. Both columns are given so you can see which rows are.

## Why fib is behind
{: #why-fib-is-behind}

Blood compiles `fib` to the same instructions as Burxt, minus two: Burxt compares the stack pointer
with the stack's floor before a recursive call goes deeper. Without it, a recursion that never ends
crashes the process with a segmentation fault; with it, the program stops with a message that says
what happened. The check runs only after the base cases, so a call that returns at once pays nothing.
It costs about 8% on a benchmark that does nothing but call itself, and it stays.

## On another processor
{: #on-another-processor}

The table above is one machine. The same programs in [comet](https://play.burxt-lang.org)'s sandbox,
on its server, a 2.0 GHz Intel Xeon of the Skylake family, give a different picture. Median of 5
alternating runs, in milliseconds:

<div class="tablewrap" markdown="1">

| Program | Burxt 1.10.0 | Burxt 1.12.0 | |
|---|---|---|---|
| churn | 1599 | 1550 | 3% faster |
| sieve | 891 | 912 | level |
| fib | 500 | 456 | 10% faster |
| collatz | 1231 | 1415 | **13% slower** |

</div>

Collatz got slower there, and the cause is measured. Skylake has a flaw known as the JCC erratum:
a jump that touches a 32-byte boundary runs slowly. 1.12.0 lays out loops to take fewer jumps, a
layout chosen on a processor without the flaw, and collatz's inner loop happens to put a jump on
such a boundary.

LLVM can pad every jump away from those boundaries. On the Skylake server that makes collatz 16%
faster than 1.12.0, and faster than 1.10.0. On the newer processor in the table it makes collatz
5% slower; the other three programs do not move on either machine.

Burxt does not pad, and does not choose per machine. A choice made from the processor running the
build would make the same source compile to different bytes on different computers, and a build
here is byte-identical everywhere. So on Skylake-family processors, loops like collatz's run
slower than they could, and this section says so.

## Run it yourself
{: #run-it-yourself}

```sh
burxt build b.bx -o burxt_b && taskset -c 3 ./burxt_b
blood build bench.main --release -o blood_b && taskset -c 3 ./blood_b   # b.blood in a package named bench
```

## The programs
{: #the-programs}

The same four functions in each language, written the plain way.

Burxt (`b.bx`):

```burxt
use "std/time.bx";
use "std/option.bx";

pure function churn(n: Int) -> Int {
    let mutable s: Int = 12345;
    for k in 0..n {
        s = bit_and(bit_xor(s * 3 + k, shift_right_zeros(s, 7)), 1048575);
    }
    return s;
}

function sieve(n: Int) -> Int {
    let mutable marks: [u8] = [];
    let _room: Int = reserve(marks, n + 1);
    for i in 0..n + 1 { push(marks, 1); }
    let mutable count: Int = 0;
    for i in 2..n + 1 {
        if marks[i] == 1 {
            count = count + 1;
            let mutable j: Int = i * i;
            while j <= n {
                marks[j] = 0;
                j = j + i;
            }
        }
    }
    return count;
}

pure function fib(n: Int) -> Int {
    if n < 2 { return n; }
    return fib(n - 1) + fib(n - 2);
}

pure function collatz(limit: Int) -> Int {
    let mutable best: Int = 0;
    let mutable best_at: Int = 0;
    for start in 1..limit {
        let mutable x: Int = start;
        let mutable steps: Int = 0;
        while x != 1 {
            if remainder(x, 2) == 0 { x = divide_floor(x, 2); } else { x = 3 * x + 1; }
            steps = steps + 1;
        }
        if steps > best { best = steps; best_at = start; }
    }
    return best_at * 1000 + best;
}

let t0: Int = option_or(time_wall_micros(), 0);
let a: Int = churn(1000000000);
let t1: Int = option_or(time_wall_micros(), 0);
let b: Int = sieve(50000000);
let t2: Int = option_or(time_wall_micros(), 0);
let c: Int = fib(38);
let t3: Int = option_or(time_wall_micros(), 0);
let d: Int = collatz(3000000);
let t4: Int = option_or(time_wall_micros(), 0);
print("churn {a} {divide_floor(t1 - t0, 1000)} ms");
print("sieve {b} {divide_floor(t2 - t1, 1000)} ms");
print("fib {c} {divide_floor(t3 - t2, 1000)} ms");
print("collatz {d} {divide_floor(t4 - t3, 1000)} ms");
```

Blood (`b.blood`):

```
namespace bench;

fn churn(n: i64) -> i64 {
    let s: i64 = 12345
    for k in 0..n {
        s = ((s * 3 + k) ^ (s >> 7)) & 1048575
    }
    s
}

fn sieve(n: u64) -> u64 {
    let marks: Vec<u8> = Vec.with_capacity<u8>(n + 1)
    for i in 0..(n + 1) { marks.push(1u8) }
    let count: u64 = 0
    for i in 2..(n + 1) {
        if marks[i] == 1u8 {
            count = count + 1
            let j: u64 = i * i
            while j <= n {
                marks[j] = 0u8
                j = j + i
            }
        }
    }
    count
}

fn fib(n: i64) -> i64 {
    if n < 2 { n } else { fib(n - 1) + fib(n - 2) }
}

fn collatz(limit: i64) -> i64 {
    let best: i64 = 0
    let best_at: i64 = 0
    for start in 1..limit {
        let x: i64 = start
        let steps: i64 = 0
        while x != 1 {
            if x % 2 == 0 { x = x / 2 } else { x = 3 * x + 1 }
            steps = steps + 1
        }
        if steps > best { best = steps; best_at = start }
    }
    best_at * 1000 + best
}

pub fn main() -> () needs { std.sys.Stdio } fails { std.sys.IoError } {
    let which: u64 = 0
    let t0: u64 = std.perf.now_ns()
    let a = churn(1000000000)
    let t1: u64 = std.perf.now_ns()
    let b = sieve(50000000u64)
    let t2: u64 = std.perf.now_ns()
    let c = fib(38)
    let t3: u64 = std.perf.now_ns()
    let d = collatz(3000000)
    let t4: u64 = std.perf.now_ns()
    std.sys.Stdio.write_out("churn $a ${(t1 - t0) / 1000000} ms\n")?
    std.sys.Stdio.write_out("sieve $b ${(t2 - t1) / 1000000} ms\n")?
    std.sys.Stdio.write_out("fib $c ${(t3 - t2) / 1000000} ms\n")?
    std.sys.Stdio.write_out("collatz $d ${(t4 - t3) / 1000000} ms\n")?
}
```

On every core, Burxt (`pc.bx`), with `parallel`:

```burxt
use "std/time.bx";
use "std/option.bx";
// The best Collatz start in one chunk of 1,000 starts: steps * 4194304 + start, first one wins.
pure function chunk_best(size: Int, c: Int) -> Int {
    let mutable best: Int = 0;
    let mutable best_at: Int = 0;
    let first: Int = c * size + 1;
    for start in first..first + size {
        let mutable x: Int = start;
        let mutable steps: Int = 0;
        while x != 1 {
            if remainder(x, 2) == 0 { x = divide_floor(x, 2); } else { x = 3 * x + 1; }
            steps = steps + 1;
        }
        if steps > best { best = steps; best_at = start; }
    }
    return best * 4194304 + best_at;
}
let chunks: Int = 3000;
let t0: Int = option_or(time_wall_micros(), 0);
let mutable ids: [Int] = [];
for c in 0..chunks { push(ids, c); }
let bests: [Int] = parallel chunk_best(1000, ids);
let mutable best: Int = 0;
let mutable best_at: Int = 0;
for b in bests {
    let steps: Int = divide_floor(b, 4194304);
    if steps > best { best = steps; best_at = b - steps * 4194304; }
}
let t1: Int = option_or(time_wall_micros(), 0);
print("collatz {best_at * 1000 + best} {divide_floor(t1 - t0, 1000)} ms");
```

Blood (`pc.blood`), with `std.tasks.par_map`:

```
namespace pc;
fn chunk_best(c: u64) -> u64 {
    let size: u64 = 1000
    let best: u64 = 0
    let best_at: u64 = 0
    let first: u64 = c * size + 1
    for start in first..(first + size) {
        let x: u64 = start
        let steps: u64 = 0
        while x != 1 {
            if x % 2 == 0 { x = x / 2 } else { x = 3 * x + 1 }
            steps = steps + 1
        }
        if steps > best { best = steps; best_at = start }
    }
    best * 4194304 + best_at
}
fn run() -> () needs { std.tasks.Tasks, std.sys.Stdio } fails { std.sys.IoError } {
    let t0: u64 = std.perf.now_ns()
    let ids: Vec<u64> = Vec.with_capacity<u64>(3000)
    for c in 0..3000 { ids.push(c) }
    let bests: Vec<u64> = std.tasks.par_map(ids, |c: u64| -> u64 { chunk_best(c) })
    let best: u64 = 0
    let best_at: u64 = 0
    for b in bests {
        let steps: u64 = b / 4194304
        if steps > best { best = steps; best_at = b - steps * 4194304 }
    }
    let t1: u64 = std.perf.now_ns()
    std.sys.Stdio.write_out("collatz ${best_at * 1000 + best} ${(t1 - t0) / 1000000} ms\n")?
}
pub fn main() -> u8 {
    provide { std.sys.SystemStdio, std.tasks.PoolTasks } {
        run() ?? return 1
        0
    }
}
```
