# Burxt — Black Hole, a compressor (N10)

> Status: **specified 2026-12-27; stage 0 DONE the same day.** `deflate_dense_into` in
> `lib/deflate.bx` writes standard DEFLATE **3.4% smaller than gzip -9** on comet's
> `web/playground.wasm` (245,252 bytes against 253,860, module 1,043,949 bytes) and **3.3% smaller than
> zlib level 9** on all of `lib/*.bx` (242,423 against 250,676), by dynamic codes per block, lazy
> matching and optimal parsing; `gunzip` returns the exact module. Stage 1 — the `.bh` format — is next.
> Every number below was measured that day, on this machine.

## 0. The claim

**Black Hole makes data smaller than xz and refuses a hostile file before it unpacks a single byte, with
a decoder small enough to send ahead of the data it opens.**

**Named by Andre.** Gravity pulls everything into the smallest possible space — and, as Hawking
conceded in 2004, even a black hole does not destroy information. *Everything pulled into the smallest
space, and nothing ever lost.* The family has a star (star-burxt) and a comet (the playground).

Files end in **`.bh`** (Andre's choice); the module is `std/blackhole.bx`. `.bh` once belonged to
"BlakHole", a defunct 1990s compressor, and a few Windows archivers (PowerArchiver, ALZip, IZArc) still
associate it; they will fail to open a Black Hole file, and the magic bytes keep our own tools from
ever confusing the two. The name was first Neutron; Andre renamed it the same day.

The name has one hazard the docs must meet head-on: to engineers, "black-holed" means silently
dropped. Every first sentence about it says *lossless*.

## 1. Why

Andre's direction (2026-12-27): Burxt should be the lightweight language that runs anywhere, and be
ahead, not catching up. Compression is where that is cheapest to prove and easiest to measure, and
every Burxt program that ships a page, a download or an archive uses it.

**The measured starting point** (`web/playground.wasm`, 1,043,677 bytes):

| compressor | bytes |
|---|---|
| Burxt today (`lib/deflate.bx`: one block, fixed Huffman codes) | 315,019 |
| gzip -9 | 253,783 |
| bzip2 -9 | 212,322 |
| zstd --ultra -22 | 185,765 |
| xz -9e | 159,708 |

The incumbents themselves spread 37% on one file. The field is not settled, and "they tuned it for a
decade" was rejected as an argument the day this was written (see the memory note
*measure-before-calling-incumbents-unbeatable*).

## 2. Goals, non-goals, anti-goals

**Goals**
1. Lossless: every byte comes back.
2. Denser than xz -9e on the corpus (§8), and denser still on Burxt's own compiled programs.
3. Lightweight: one decoder, **under 64 KB as WebAssembly**, pure Burxt, no dependencies.
4. Bounded: a file declares its output size and its peak memory; the decoder checks both against
   the caller's limit before decoding, and can never exceed what was declared.
5. **Two modes, chosen by the caller; fast is the default** (Andre delegated this; decided 2026-12-27).
   A *fast* file decodes at least as fast as xz on the same machine; a *dense* file goes for the smallest
   size and may decode more slowly. The header records the mode, so a reader knows before it starts.

**Non-goals**
- AI models. Not compressing them, not running them. Andre was explicit: compression technique only.
- Lossy compression of any kind.
- Replacing gzip on the wire. Browsers read gzip natively; Black Hole is for what Burxt ships and stores.
- Fast compression. The compressor may be slow; it runs once.

**Anti-goals** (it fails even if it works)
- A decoder that grows past what a browser would want to download first.
- Any path where a file's contents decide how much memory or time the decoder spends, beyond what
  its header declared and the caller allowed.
- A format whose correctness depends on the compressor being honest.

## 3. Approaches considered

| | Approach | Trade-off | Verdict |
|---|---|---|---|
| A | Find repeats, then entropy-code (zstd, Brotli) | Fast decoding; zstd is the ceiling | Its pieces become blocks in C |
| B | Predict every bit, context mixing (PAQ, cmix) | Best ratios; decompression as slow as compression (~1–2 MB/s) | Too slow alone; a small version becomes a block |
| C | **Hybrid: the compressor searches, the decoder follows a recipe** | Slow to compress, fast and simple to decompress | **Chosen** |

Within C, two ways to carry the plan:

| | Carry | Trade-off | Verdict |
|---|---|---|---|
| C1 | **Code** (ZPAQ carries decoder bytecode; we would carry checked Burxt and compile it) | Unlimited flexibility; needs a compiler at decode time — LLVM is hundreds of MB | Rejected: not lightweight |
| C2 | **A recipe** wiring built-in blocks (OpenZL's shape) | Flexibility limited to the blocks; decoder stays small | **Chosen** |

**What separates Black Hole from its two nearest neighbours:**
- **OpenZL** (Meta, 2025) also carries a recipe to a universal decoder. Black Hole adds: limits proven
  from the recipe before decoding; a decoder sized to be sent ahead of its data; co-design with the
  compiler that produced the data; small integer predictors as blocks.
- **ZPAQ** carries the decoder itself, as bytecode run in a VM. Black Hole carries no code, so there is
  nothing to sandbox and nothing to interpret.

## 4. The format

```
magic "BKHL" · format version · declared output size · declared peak memory · recipe length
recipe
stream table (length of each stored stream)
streams
checksum of the output (CRC-32: catches damage, not forgery)
```

**The recipe** is a list of nodes. Each node names a block, its parameters, the streams it reads,
and the declared size of every stream it writes. **A node may read only streams that already exist**
— stored streams, or outputs of earlier nodes. That one rule makes a cycle unrepresentable, so every
recipe terminates. The last node's output is the file.

**The check, before any decoding**, is one pass over the recipe's numbers:
- every block id and parameter is one the decoder knows;
- every input refers backwards;
- the sum of live buffer sizes never exceeds the declared peak memory;
- the declared peak memory and output size are within the caller's limits;
- each block's work is bounded by a known constant times its declared output.

A file that fails is refused with a message naming the rule it broke. A block that would write past
its declared size stops and refuses — a lie in the recipe is caught, never trusted.

## 5. The blocks (version 1)

Blocks are the whole vocabulary. Each is small, integer-only and individually tested.

| block | decodes |
|---|---|
| `stored` | bytes as they are |
| `copy` | literals and back-references ("go back N, copy M") — the repeat-finder |
| `ans` | symbols from static frequency tables (rANS or tANS: the builder's call, measured) |
| `predict` | bits via a few fixed-size context predictors and a small learning mixer, binary arithmetic coding, all fixed-point |
| `delta` | numbers stored as differences |
| `join` | one stream rebuilt from several, driven by a tag stream that says which stream each next value comes from |

**`join` is what keeps the decoder small.** Understanding a format — WebAssembly, JSON, a table — is the
compressor's job: its parser splits the data into a tag stream and value streams. The decoder never
learns any format; it only joins streams back by their tags. New formats need new parsers in the
compressor and no change to the decoder.

## 6. The compressor

1. **Parse**, if a parser knows the format (version 1: WebAssembly; then JSON and text). Otherwise
   treat the data as bytes.
2. **Search** recipes: which streams get which blocks and parameters, scored by stored size plus a
   decode-cost term. The search may be exhaustive at high effort; effort is a parameter.
3. **Emit** the recipe and streams, then **decode the result with the real decoder and compare**,
   every time. A file is never written that the decoder has not reproduced.

## 7. Co-design with the compiler (later stage)

Burxt writes the programs it then compresses — the Bonsai lesson, kept lossless. A compiler mode may
emit equivalent output that compresses better: a consistent local numbering, similar functions
adjacent, one spelling for equivalent instruction sequences. **Behaviour must not change**: the suite
runs against both outputs and must agree. Only `codegen` may implement it (the front-end/back-end rule).

## 8. Stages and acceptance

Every stage must round-trip every file in the corpus byte for byte, through Black Hole's decoder and,
where a standard format is produced, through the system tool. Every stage's decoder is fuzzed.

Each target applies per mode: **fast** must beat the size target while decoding at least as fast as
xz; **dense** must beat the size target, at any decode speed the builder records.

| stage | builds | must beat, on `playground.wasm` |
|---|---|---|
| 0 | dynamic Huffman tables in `lib/deflate.bx` (groundwork; a standard format) | gzip -9: 253,783 |
| 1 | format, recipe check, `stored` `copy` `ans` `delta` `join`; WebAssembly parser | zstd -22: 185,765 |
| 2 | `predict` | xz -9e: 159,708 |
| 3 | compiler co-design mode | stage 2's own number, by a margin the builder records |
| 4 | the decoder compiled to WebAssembly, used by comet | faster first page load than gzip, measured in Chrome |

**The corpus** lives in the repository so no test touches the network: compiled WebAssembly from the
repository's own examples, `lib/*.bx` as text, the JSON fixtures. Results on the standard Silesia
corpus are measured by hand and recorded with their date.

**Decoder size** is measured at every stage. Over 64 KB fails the stage.

## 9. Must NOT do

- **Must not carry code.** The moment a file can carry a program, the decoder needs an interpreter or a
  compiler, and the lightweight claim is gone.
- **Must not let a recipe refer forwards.** That rule is the termination proof.
- **Must not trust a declared size** past the point of checking it: blocks stop at their declared size.
- **Must not quote a ratio that was not measured,** with its date, file and machine.
- **Must not add a language feature** for Black Hole. It is a library module; if a stage seems to need
  the language to grow, that is a design discussion with Andre first.

## 10. Deferred, with the trigger that would earn each

| deferred | trigger |
|---|---|
| A compact byte array (bytes are `[Int]` today, eight bytes of memory per byte) | **Decided 2026-12-27:** stage 1 measures the decoder's real peak memory on the corpus; if `[Int]` bytes are its largest cost, the compact byte array is specified next, as its own spec, and Andre reads it before any type or runtime change. Not built on prediction. |
| Parsers for JSON, text, tables | stage 1 shows the WebAssembly parser's gain, so structure is worth it elsewhere |
| A dictionary from the previous version of a file | comet serving Black Hole to returning visitors |
| Pretrained starting weights for `predict` | `predict` measured as slow to warm up on small files |
| Streaming decode (output before the whole input arrives) | a caller with input larger than its memory |
| A `burxt blackhole` command | the library is stable at stage 2 |

## 11. Left to the builder

- rANS or tANS; the frequency-table encoding; the predictor's contexts and mixer size — chosen by
  measurement against the stage's target.
- The exact header field widths, the recipe's encoding, and the refusal messages (which must name the
  rule, per the house style).
- The search strategy and the effort levels.
- Whether a stage's work lands in one module or several under `lib/`.

## 12. Calls made while writing this (each correctable)

1. **Peak memory is counted pessimistically.** The declared peak is the sum of ALL buffers a recipe
   creates, not the live ones, because Burxt's regions may hold a dead buffer until the region ends. The
   header counts logical bytes; the decoder multiplies by its real cost per byte when comparing against
   the caller's limit, so the limit is honest whatever the byte representation is.
2. **The gate is the corpus total, plus a small-file rule.** A stage passes on the corpus's total size;
   `playground.wasm` numbers are measured by hand and recorded with their date. No file may come out
   larger than `stored` plus the header, so small files fall back rather than lose.
3. **The corpus is built at test time**, from the repository's own examples compiled to WebAssembly
   (the fixpoint makes them deterministic), not from a binary checked in.
4. **64 KB means the decoder's raw `.wasm`, runtime included, JavaScript glue excluded.** Measured by
   hand until stage 4, in CI from stage 4.
5. **Stage 3 is open.** LLVM numbers locals and orders functions itself, so co-design may need a pass
   after linking; where that pass lives under the front-end/back-end rule, and whether the Rust
   compiler mirrors it, is specified when stage 2 is done, not now.
6. **Stage 4 is a separate piece of work in comet**, with its own design; this spec ends at a decoder
   that builds to WebAssembly.
7. **Fuzzing is a Burxt harness in `cargo test`:** random mutations of every corpus file from a fixed
   seed, every one either decoded identically or refused with a named rule, never a crash or a hang.
   The case count is the builder's, recorded in the test.
8. **Stage 0 is opt-in.** `lib/deflate.bx` keeps writing the bytes it writes today; dynamic tables are
   a new entry point, so `zip.bx`, `png.bx` and the `.vsix` packer change only when someone moves them.

## 13. Prior art read for this spec

- OpenZL — engineering.fb.com/2025/10/06/developer-tools/openzl-open-source-format-aware-compression-framework, arXiv 2510.03203
- ZPAQ — the level-2 specification (Mahoney)
- cmix, nncp (Bellard), Tufazip (2026), Midicoth (arXiv 2603.08771), Nacrith (arXiv 2602.19626)
- PrismML Bonsai and OneBit (arXiv 2402.11295) — for the co-design idea only; both are lossy
