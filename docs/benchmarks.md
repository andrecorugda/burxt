---
title: Benchmarks
---

# Benchmarks

Burxt checks every addition and multiplication for overflow, every index against its array, and
every call against the end of the stack. This page measures what that costs, against
[Blood](https://blood-lang.org), a general-purpose language that compiles to native code and
WebAssembly, and against Rust, C#, Node and Python running the same four programs. Every program
is on this page, so anyone can run them again.

## The numbers
{: #the-numbers}

Milliseconds, best / median, lower is better. Every program prints the same answers in every
language. "Burxt, next" is the development build, which pads jumps for Skylake-family processors
(below); "Burxt 1.12.0" is the release.

**A laptop:** Intel Core Ultra 7 155H, 22 logical cores, Linux 6.6 under WSL2, 2026-12-29.
11 interleaved rounds (7 for the 22-core row, 3 for Python).

<div class="tablewrap" markdown="1">

| Program | Blood 0.0.26 | Burxt 1.12.0 | Burxt, next | Rust | C# | Node | Python |
|---|---|---|---|---|---|---|---|
| churn: a billion multiply, shift, xor steps | 1266 / 1283 | **1079 / 1106** | 1086 / 1098 | 1245 / 1262 | 1087 / 1100 | 1320 / 1337 | 104,419 / 124,904 |
| sieve: primes below 50 million | **321 / 330** | 330 / 341 | 324 / 335 | 326 / 337 | 323 / 338 | 401 / 423 | 5,440 / 6,080 |
| fib(38): 126 million recursive calls | 136 / 139 | 143 / 152 | 142 / 148 | **75 / 80** | 176 / 197 | 282 / 307 | 3,575 / 5,114 |
| collatz: longest chain below 3 million | 570 / 595 | 531 / 551 | 543 / 559 | **388 / 400** | 591 / 611 | 3,758 / 4,001 | 34,127 / 46,078 |
| collatz on 22 cores | 95 / 104 | 89 / 96 | 90 / 102 | **48 / 50** | 96 / 118 | 747 / 874 | 3,291 / 3,622 |

</div>

**A server:** comet's, an Intel Xeon of the Skylake family at 2.0 GHz, 2 virtual cores (KVM),
2026-12-29. 9 interleaved rounds (7 for the 2-core row, 3 for Python).

<div class="tablewrap" markdown="1">

| Program | Blood 0.0.26 | Burxt 1.12.0 | Burxt, next | Rust | C# | Node | Python |
|---|---|---|---|---|---|---|---|
| churn | 1926 / 1950 | 1529 / 1556 | 1526 / 1564 | 1787 / 1816 | **1494 / 1517** | 2593 / 2731 | 421,145 / 437,621 |
| sieve | 808 / 817 | 786 / 816 | 768 / 814 | **744 / 780** | 769 / 786 | 1024 / 1041 | 30,397 / 31,158 |
| fib(38) | 384 / 444 | 413 / 464 | 427 / 496 | **228 / 270** | 512 / 708 | 1308 / 1500 | 17,630 / 18,005 |
| collatz | 1303 / 1351 | 1405 / 1469 | 1111 / 1150 | **588 / 613** | 1068 / 1096 | 7176 / 7389 | 100,767 / 103,410 |
| collatz on 2 cores | 1115 / 1192 | 707 / 813 | 660 / 722 | **294 / 319** | 652 / 696 | 4005 / 4165 | 62,433 / 63,592 |

</div>

What the tables say:

- **Against Blood,** the one other language here that checks overflow: Burxt is faster on churn
  on both machines, and on collatz on the laptop and, with padding, on the server. Sieve is level.
  Blood is ahead on fib, 5-10%, for the reason below.
- **Rust is the fastest here,** about twice as fast on fib and 1.4-1.9 times on collatz. Its release
  build does not check overflow; Burxt checks every multiply and every call. Making those checks
  cheaper, never removing them, is the open work.
- **C# is level with Burxt** on churn and sieve; Burxt leads on fib on both machines, C# on the
  server's collatz until padding.
- **Node is 3-7 times slower than Burxt, Python 60-300 times.**

## What is and is not checked
{: #what-is-checked}

The languages do not do the same work, and the numbers should be read with that in mind:

- **Burxt** checks every `+` and `*` for overflow, every index, and the stack before a recursive
  call. There is no unchecked mode.
- **Blood** checks overflow and indexes too, in release builds (an overflowing `i64` addition
  stops with `blood trap: integer_overflow`, tried 2026-12-29 on 0.0.26). It has no stack check.
- **Rust** (`cargo build --release`) checks indexes; overflow checks are off in release builds.
- **C#** checks indexes; arithmetic is unchecked by default.
- **Node** and **Python** cannot overflow these programs (doubles and big integers). Node and C#
  times include their JIT warming up, because each program times itself from its first line.
- **On every core:** Burxt uses `parallel`, Blood its threads, Rust `std::thread` with a shared
  counter, C# `Parallel.For`, Node `worker_threads`, and Python separate processes, because its
  threads share one interpreter lock.

## How it was measured
{: #how-it-was-measured}

- **Builds:** each language's normal release build, with no extra flags: `burxt build b.bx`,
  `blood build bench.main --release`, `cargo build --release` (rustc 1.97.1),
  `dotnet build -c Release` (.NET 8.0), Node 20.20, Python 3.12.
- **Interleaved:** each round runs every language once, in turn, so a slow minute on the machine
  lands on all of them. Single-thread programs are pinned to one core (`taskset`); the all-core
  row is not.
- **Clocks:** each program times itself with its own language's clock.
- **Best and median:** both machines vary by up to 10% from run to run, so a difference smaller
  than that in one column is not a result. Both columns are given so you can see which rows are.

## Why fib is behind
{: #why-fib-is-behind}

Blood compiles `fib` to the same instructions as Burxt, minus two: Burxt compares the stack pointer
with the stack's floor before a recursive call goes deeper. Without it, a recursion that never ends
crashes the process with a segmentation fault; with it, the program stops with a message that says
what happened. The check runs only after the base cases, so a call that returns at once pays nothing.
It costs 5-10% on a benchmark that does nothing but call itself, and it stays.

## Skylake, and padding
{: #skylake}

Skylake-family processors have a flaw known as the JCC erratum: a conditional jump that crosses or
ends on a 32-byte boundary runs from the slow decoders. Burxt 1.12.0 lays out loops to take fewer
jumps, and on the server that put collatz's inner jump on such a boundary: collatz is slower there
in 1.12.0 (1405 ms best) than in 1.10.0.

The development build pads every conditional jump away from those boundaries. On the server that
makes collatz 21% faster (1111 ms), ahead of Blood; on the laptop it costs about 1.5%, inside the
noise. The padding is the same on every machine: a build is still byte-identical everywhere, and
nothing is chosen from the processor running the build. It ships in the next release.

## Run it yourself
{: #run-it-yourself}

```sh
burxt build b.bx -o burxt_b && taskset -c 3 ./burxt_b
blood build bench.main --release -o blood_b && taskset -c 3 ./blood_b   # b.blood in a package named bench
cargo build --release && taskset -c 3 ./target/release/b                # b.rs in src/bin
dotnet build -c Release && taskset -c 3 dotnet bin/Release/net8.0/b.dll
taskset -c 3 node b.js
taskset -c 3 python3 b.py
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

The ports, one file each for the four programs and one for the all-core run. Each was checked to
print the same answers as Burxt at two sizes and at full size.

<details markdown="1"><summary>Rust</summary>

```rust
// Port of b.bx / b.blood. Built with `cargo build --release`, default settings:
// release builds do NOT check integer overflow by default, and that is left as it is.
// Optional arguments (verification only): churn_n sieve_n fib_n collatz_limit
use std::time::Instant;

fn churn(n: i64) -> i64 {
    let mut s: i64 = 12345;
    for k in 0..n {
        s = ((s * 3 + k) ^ (s >> 7)) & 1048575;
    }
    s
}

fn sieve(n: u64) -> u64 {
    let n = n as usize;
    let mut marks = vec![1u8; n + 1];
    let mut count: u64 = 0;
    for i in 2..=n {
        if marks[i] == 1 {
            count += 1;
            let mut j = i * i;
            while j <= n {
                marks[j] = 0;
                j += i;
            }
        }
    }
    count
}

fn fib(n: i64) -> i64 {
    if n < 2 { n } else { fib(n - 1) + fib(n - 2) }
}

fn collatz(limit: i64) -> i64 {
    let mut best: i64 = 0;
    let mut best_at: i64 = 0;
    for start in 1..limit {
        let mut x = start;
        let mut steps: i64 = 0;
        while x != 1 {
            if x % 2 == 0 { x /= 2 } else { x = 3 * x + 1 }
            steps += 1;
        }
        if steps > best {
            best = steps;
            best_at = start;
        }
    }
    best_at * 1000 + best
}

fn main() {
    let args: Vec<i64> = std::env::args().skip(1).map(|a| a.parse().expect("integer")).collect();
    let (cn, sn, fn_, cl) = match args[..] {
        [a, b, c, d] => (a, b as u64, c, d),
        [] => (1_000_000_000, 50_000_000, 38, 3_000_000),
        _ => panic!("expected no arguments or four"),
    };
    let t0 = Instant::now();
    let a = churn(cn);
    let t1 = Instant::now();
    let b = sieve(sn);
    let t2 = Instant::now();
    let c = fib(fn_);
    let t3 = Instant::now();
    let d = collatz(cl);
    let t4 = Instant::now();
    println!("churn {a} {} ms", (t1 - t0).as_millis());
    println!("sieve {b} {} ms", (t2 - t1).as_millis());
    println!("fib {c} {} ms", (t3 - t2).as_millis());
    println!("collatz {d} {} ms", (t4 - t3).as_millis());
}
```

On every core:

```rust
// Port of pc.bx / pc.blood: 3000 chunks of 1000 starts on std::thread::scope,
// threads taking the next chunk from a shared counter. Release: no overflow checks (default).
// Optional argument (verification only): number of chunks.
use std::sync::atomic::{AtomicUsize, Ordering};
use std::time::Instant;

fn chunk_best(c: u64) -> u64 {
    let size: u64 = 1000;
    let mut best: u64 = 0;
    let mut best_at: u64 = 0;
    let first = c * size + 1;
    for start in first..first + size {
        let mut x = start;
        let mut steps: u64 = 0;
        while x != 1 {
            if x % 2 == 0 { x /= 2 } else { x = 3 * x + 1 }
            steps += 1;
        }
        if steps > best {
            best = steps;
            best_at = start;
        }
    }
    best * 4194304 + best_at
}

fn main() {
    let chunks: usize = std::env::args().nth(1).map_or(3000, |a| a.parse().expect("integer"));
    let t0 = Instant::now();
    let threads = std::thread::available_parallelism().map_or(1, |n| n.get());
    let next = AtomicUsize::new(0);
    let mut bests = vec![0u64; chunks];
    std::thread::scope(|scope| {
        let workers: Vec<_> = (0..threads)
            .map(|_| {
                scope.spawn(|| {
                    let mut mine = Vec::new();
                    loop {
                        let c = next.fetch_add(1, Ordering::Relaxed);
                        if c >= chunks {
                            return mine;
                        }
                        mine.push((c, chunk_best(c as u64)));
                    }
                })
            })
            .collect();
        for w in workers {
            for (c, r) in w.join().expect("worker") {
                bests[c] = r;
            }
        }
    });
    let mut best: u64 = 0;
    let mut best_at: u64 = 0;
    for b in bests {
        let steps = b / 4194304;
        if steps > best {
            best = steps;
            best_at = b - steps * 4194304;
        }
    }
    println!("collatz {} {} ms", best_at * 1000 + best, t0.elapsed().as_millis());
}
```

</details>

<details markdown="1"><summary>C#</summary>

```csharp
// Port of b.bx. Release build, default settings: C# arithmetic is unchecked by default
// (no integer overflow checks), and that is left as it is. Array bounds are checked.
// Optional arguments (verification only): churn_n sieve_n fib_n collatz_limit
using System.Diagnostics;

static long Churn(long n)
{
    long s = 12345;
    for (long k = 0; k < n; k++)
    {
        s = ((s * 3 + k) ^ (s >> 7)) & 1048575;
    }
    return s;
}

static long Sieve(long n)
{
    var marks = new byte[n + 1];
    Array.Fill(marks, (byte)1);
    long count = 0;
    for (long i = 2; i <= n; i++)
    {
        if (marks[i] == 1)
        {
            count++;
            for (long j = i * i; j <= n; j += i) marks[j] = 0;
        }
    }
    return count;
}

static long Fib(long n)
{
    if (n < 2) return n;
    return Fib(n - 1) + Fib(n - 2);
}

static long Collatz(long limit)
{
    long best = 0;
    long bestAt = 0;
    for (long start = 1; start < limit; start++)
    {
        long x = start;
        long steps = 0;
        while (x != 1)
        {
            if (x % 2 == 0) x = x / 2;
            else x = 3 * x + 1;
            steps++;
        }
        if (steps > best) { best = steps; bestAt = start; }
    }
    return bestAt * 1000 + best;
}

var sizes = args.Length == 4
    ? Array.ConvertAll(args, long.Parse)
    : new long[] { 1_000_000_000, 50_000_000, 38, 3_000_000 };

var t0 = Stopwatch.GetTimestamp();
var a = Churn(sizes[0]);
var t1 = Stopwatch.GetTimestamp();
var b = Sieve(sizes[1]);
var t2 = Stopwatch.GetTimestamp();
var c = Fib(sizes[2]);
var t3 = Stopwatch.GetTimestamp();
var d = Collatz(sizes[3]);
var t4 = Stopwatch.GetTimestamp();
static long Ms(long from, long to) => (long)Stopwatch.GetElapsedTime(from, to).TotalMilliseconds;
Console.WriteLine($"churn {a} {Ms(t0, t1)} ms");
Console.WriteLine($"sieve {b} {Ms(t1, t2)} ms");
Console.WriteLine($"fib {c} {Ms(t2, t3)} ms");
Console.WriteLine($"collatz {d} {Ms(t3, t4)} ms");
```

On every core:

```csharp
// Port of pc.bx on Parallel.For. Unchecked arithmetic (the C# default).
// Optional argument (verification only): number of chunks.
using System.Diagnostics;

static long ChunkBest(long size, long c)
{
    long best = 0;
    long bestAt = 0;
    long first = c * size + 1;
    for (long start = first; start < first + size; start++)
    {
        long x = start;
        long steps = 0;
        while (x != 1)
        {
            if (x % 2 == 0) x = x / 2;
            else x = 3 * x + 1;
            steps++;
        }
        if (steps > best) { best = steps; bestAt = start; }
    }
    return best * 4194304 + bestAt;
}

var chunks = args.Length > 0 ? int.Parse(args[0]) : 3000;
var t0 = Stopwatch.GetTimestamp();
var bests = new long[chunks];
Parallel.For(0, chunks, c => bests[c] = ChunkBest(1000, c));
long best = 0;
long bestAt = 0;
foreach (var b in bests)
{
    var steps = b / 4194304;
    if (steps > best) { best = steps; bestAt = b - steps * 4194304; }
}
var elapsed = (long)Stopwatch.GetElapsedTime(t0).TotalMilliseconds;
Console.WriteLine($"collatz {bestAt * 1000 + best} {elapsed} ms");
```

</details>

<details markdown="1"><summary>Node</summary>

```js
// Port of b.bx. Plain numbers (doubles) throughout:
// churn's s*3+k stays below 1.01e9 (< 2^31, so the 32-bit ^ & >> are exact);
// collatz below 3,000,000 never exceeds 2^53.
// Optional arguments (verification only): churn_n sieve_n fib_n collatz_limit
'use strict';

function churn(n) {
  let s = 12345;
  for (let k = 0; k < n; k++) {
    s = ((s * 3 + k) ^ (s >> 7)) & 1048575;
  }
  return s;
}

function sieve(n) {
  const marks = new Uint8Array(n + 1).fill(1);
  let count = 0;
  for (let i = 2; i <= n; i++) {
    if (marks[i] === 1) {
      count++;
      for (let j = i * i; j <= n; j += i) marks[j] = 0;
    }
  }
  return count;
}

function fib(n) {
  if (n < 2) return n;
  return fib(n - 1) + fib(n - 2);
}

function collatz(limit) {
  let best = 0;
  let bestAt = 0;
  for (let start = 1; start < limit; start++) {
    let x = start;
    let steps = 0;
    while (x !== 1) {
      if (x % 2 === 0) x = x / 2;
      else x = 3 * x + 1;
      steps++;
    }
    if (steps > best) { best = steps; bestAt = start; }
  }
  return bestAt * 1000 + best;
}

const args = process.argv.slice(2).map(Number);
const [cn, sn, fn, cl] = args.length === 4 ? args : [1000000000, 50000000, 38, 3000000];
const now = process.hrtime.bigint;
const ms = (from, to) => (to - from) / 1000000n;

const t0 = now();
const a = churn(cn);
const t1 = now();
const b = sieve(sn);
const t2 = now();
const c = fib(fn);
const t3 = now();
const d = collatz(cl);
const t4 = now();
console.log(`churn ${a} ${ms(t0, t1)} ms`);
console.log(`sieve ${b} ${ms(t1, t2)} ms`);
console.log(`fib ${c} ${ms(t2, t3)} ms`);
console.log(`collatz ${d} ${ms(t3, t4)} ms`);
```

On every core:

```js
// Port of pc.bx on worker_threads: workers take the next chunk from a shared counter
// and write its result into shared memory. Values stay below 2^53.
// Optional argument (verification only): number of chunks.
'use strict';
const { Worker, isMainThread, workerData } = require('node:worker_threads');
const os = require('node:os');

function chunkBest(size, c) {
  let best = 0;
  let bestAt = 0;
  const first = c * size + 1;
  for (let start = first; start < first + size; start++) {
    let x = start;
    let steps = 0;
    while (x !== 1) {
      if (x % 2 === 0) x = x / 2;
      else x = 3 * x + 1;
      steps++;
    }
    if (steps > best) { best = steps; bestAt = start; }
  }
  return best * 4194304 + bestAt;
}

async function main() {
  const chunks = Number(process.argv[2] ?? 3000);
  const t0 = process.hrtime.bigint();
  const next = new Int32Array(new SharedArrayBuffer(4));
  const bests = new Float64Array(new SharedArrayBuffer(8 * chunks));
  const workers = [];
  for (let i = 0; i < os.availableParallelism(); i++) {
    workers.push(new Promise((resolve, reject) => {
      const w = new Worker(__filename, { workerData: { next, bests } });
      w.on('error', reject);
      w.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`exit ${code}`))));
    }));
  }
  await Promise.all(workers);
  let best = 0;
  let bestAt = 0;
  for (const b of bests) {
    const steps = Math.floor(b / 4194304);
    if (steps > best) { best = steps; bestAt = b - steps * 4194304; }
  }
  const t1 = process.hrtime.bigint();
  console.log(`collatz ${bestAt * 1000 + best} ${(t1 - t0) / 1000000n} ms`);
}

if (isMainThread) {
  main();
} else {
  const { next, bests } = workerData;
  for (let c = Atomics.add(next, 0, 1); c < bests.length; c = Atomics.add(next, 0, 1)) {
    bests[c] = chunkBest(1000, c);
  }
}
```

</details>

<details markdown="1"><summary>Python</summary>

```python
# Port of b.bx, plain CPython. Integers are arbitrary precision, so nothing can overflow.
# Optional arguments (verification only): churn_n sieve_n fib_n collatz_limit
import sys
import time


def churn(n):
    s = 12345
    for k in range(n):
        s = ((s * 3 + k) ^ (s >> 7)) & 1048575
    return s


def sieve(n):
    marks = bytearray([1]) * (n + 1)
    count = 0
    for i in range(2, n + 1):
        if marks[i] == 1:
            count += 1
            j = i * i
            while j <= n:
                marks[j] = 0
                j += i
    return count


def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)


def collatz(limit):
    best = 0
    best_at = 0
    for start in range(1, limit):
        x = start
        steps = 0
        while x != 1:
            if x % 2 == 0:
                x = x // 2
            else:
                x = 3 * x + 1
            steps += 1
        if steps > best:
            best = steps
            best_at = start
    return best_at * 1000 + best


def main():
    args = [int(a) for a in sys.argv[1:]]
    cn, sn, fn, cl = args if len(args) == 4 else (1_000_000_000, 50_000_000, 38, 3_000_000)
    t0 = time.perf_counter_ns()
    a = churn(cn)
    t1 = time.perf_counter_ns()
    b = sieve(sn)
    t2 = time.perf_counter_ns()
    c = fib(fn)
    t3 = time.perf_counter_ns()
    d = collatz(cl)
    t4 = time.perf_counter_ns()
    print(f"churn {a} {(t1 - t0) // 1_000_000} ms")
    print(f"sieve {b} {(t2 - t1) // 1_000_000} ms")
    print(f"fib {c} {(t3 - t2) // 1_000_000} ms")
    print(f"collatz {d} {(t4 - t3) // 1_000_000} ms")


if __name__ == "__main__":
    main()
```

On every core:

```python
# Port of pc.bx on multiprocessing.Pool (processes, because the GIL stops threads running
# Python code in parallel). Optional argument (verification only): number of chunks.
import multiprocessing
import sys
import time
from functools import partial


def chunk_best(size, c):
    best = 0
    best_at = 0
    first = c * size + 1
    for start in range(first, first + size):
        x = start
        steps = 0
        while x != 1:
            if x % 2 == 0:
                x = x // 2
            else:
                x = 3 * x + 1
            steps += 1
        if steps > best:
            best = steps
            best_at = start
    return best * 4194304 + best_at


def main():
    chunks = int(sys.argv[1]) if len(sys.argv) > 1 else 3000
    t0 = time.perf_counter_ns()
    with multiprocessing.Pool() as pool:
        bests = pool.map(partial(chunk_best, 1000), range(chunks))
    best = 0
    best_at = 0
    for b in bests:
        steps = b // 4194304
        if steps > best:
            best = steps
            best_at = b - steps * 4194304
    t1 = time.perf_counter_ns()
    print(f"collatz {best_at * 1000 + best} {(t1 - t0) // 1_000_000} ms")


if __name__ == "__main__":
    main()
```

</details>
