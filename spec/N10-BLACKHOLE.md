# Burxt — Black Hole, a compressor (N10)

> Status: **specified 2026-12-27; stages 0, 1 and 2 built the same day.** `lib/blackhole.bx` packs
> comet's `web/playground.wasm` (1,043,949 bytes) to **157,755 bytes dense — below xz -9e's 159,572** —
> and **162,218 fast**, below zstd -22's 185,936; both come back byte for byte, natively and from a
> **61,902-byte WebAssembly decoder** (§14). Stage 0's `deflate_dense_into` writes standard DEFLATE
> 3.4% under gzip -9. **Missed:** fast mode decodes in 30 ms natively against xz's 9 ms (§2.5 asks for
> parity). Stage 4 — comet serving `.bh` — is next. Every number here was measured that day, on this
> machine.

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

## 14. Stages 1 and 2 as built (2026-12-27)

What was built differs from §5's vocabulary in two ways, both forced by measurement; the rest of the
spec stands.

**The measurements**, all on `web/playground.wasm`, 1,043,949 bytes:

| | bytes | decode, native | decode, wasm in node |
|---|---|---|---|
| gzip -9 | 253,852 | — | — |
| zstd --ultra -22 | 185,936 | — | — |
| **Black Hole, fast** | **162,218** | 30 ms | 42 ms |
| xz -9e | 159,572 | 9 ms | — |
| **Black Hole, dense** | **157,755** | 60 ms | 104 ms |

Packing takes 2.4 s (fast) and 3.0 s (dense). On every `lib/*.bx` together dense was 248,513 bytes
against raw LZMA2 -9e's 252,248. The decoder is 61,902 bytes of wasm (15,310 gzipped), under §2.3's
65,536.

**Calls made while building**, each correctable:

1. **`copy` reads its instructions through `predict`'s coder, as one block.** Kept apart, a literal
   can only be predicted from the literal before it in its own stream; what predicts it best is the
   byte before it in the OUTPUT, and the byte a repeat would have produced — which only the block
   writing the output knows. So `copy` asks one binary range coder for every decision: literal or
   copy, which of four recent distances, how long, how far. That coder and its decision model are
   LZMA's (Pavlov), the best-measured way to code those decisions; the file still carries no code.
2. **`predict` is the literal model**, the copy block's fifth parameter: five counters — order 0, 1,
   2 and 3 of the bytes before, and the byte at the last copy distance — mixed by a learning mixer
   whose weight set is chosen by bit position, agreement with that byte, and whether a copy just
   ended (Mahoney's PAQ family, at its smallest useful size). It is what takes dense below xz: the
   same parser with LZMA's literal coding gives 162,218.
3. **The two modes are the two literal models.** Fast is LZMA's coding (42 ms in wasm); dense is the
   mixed model (104 ms). Both use the same parser at the same effort; §2.5's "fast decodes as fast as
   xz" is **not met** — 30 ms against 9 ms natively — and is recorded here rather than relaxed.
4. **`ans`, `delta`, `join` and the WebAssembly parser are not built.** Stage 2's target fell to the
   copy block alone, so §5's remaining blocks wait for a measurement that needs them; the trigger is
   a corpus where splitting streams beats the literal model by more than the decoder grows.
5. **The declared peak counts cells**, not bytes: each byte of a stream or output and each value of a
   model is one cell, and this decoder charges 8 bytes per cell against the caller's limit. §12.1's
   "logical bytes" assumed models would be counted in bytes; a cell count is exact for every model.
6. **The dense literal model's two-byte table is 2^18 values**, not 2^20: 0.2% larger output (157,703
   against 157,343) for a quarter of the memory and 15% faster decoding.

**A compiler defect this found.** Every overflow-checked multiplication went through
`llvm.smul.with.overflow.i64`, which a 32-bit target computes by calling `__multi3` — in a browser, a
host function taking BigInts — so the decoder took **3.9 s** in wasm against 89 ms natively. Both
compilers now multiply plainly when both operands fit in 32 bits, which cannot overflow, and keep the
checked path for wider ones; the IR is still the same for every target. Decoding fell to 160 ms, and
then to 104 ms once the coder shifted where it had multiplied a 32-bit code by 256.
`tests/pass/multiply_at_the_32_bit_edge.bx` and `tests/panic/overflow_mul_past_32_bits.bx` pin both
sides of the edge.

**Tests:** `black_hole_gives_back_every_byte_and_dense_beats_xz` (the corpus: the seed-made inputs,
every `lib/*.bx`, three examples compiled to wasm; both modes; dense below xz -9e, fast below zlib 9 —
switching dense to LZMA's literal coding made it fail, 289,693 against 287,723),
`black_hole_refuses_a_hostile_file_by_name` (seven crafted lies, each refused with its rule named, then
3,000 seeded mutations, none crashing and none accepted wrongly), and
`the_black_hole_decoder_builds_to_wasm_under_64_kb`.

## 15. Decode speed, second pass (2026-12-27, Burxt 1.9.1)

§14 recorded fast mode decoding in 30 ms against xz's 9 ms, and the page loading 60 ms later than
gzip on a fast connection. Profiled rather than guessed — by timing each phase natively, and with
node's sampling profiler on the wasm build — the time was in four places, none of them the model:

| found | fix | measured effect |
|---|---|---|
| `crc32` ran bit by bit: 7.4 ms of 29.5 | table-driven above 256 bytes, in `std/hash.bx` | 1.8 ms; every zip, gzip and PNG check gains too |
| stored streams were copied out of the file before decoding | blocks read the file in place | about 0.7 ms |
| `bh_bit` was one call per bit, its state reloaded around each, a third of wasm time | the multi-bit loops keep the coder in locals | native 23 → 20 ms on the old page |
| the decode was one long call, which a browser's engine never moves to its optimising tier | the copy block runs in 16 KB slices, one call each | Chromium 60 → 47 ms |

**And a compiler defect:** the Rust compiler gave every function its own copy of each runtime
message — 37 copies of the stack-overflow text, 9 KB of the 65 KB decoder. One constant per text
now (`a_runtime_message_is_one_constant_however_many_functions_raise_it`); the decoder is 55,732
bytes, and comet's page module fell 12%, from 1,044,165 to 921,461 bytes.

The page also starts both downloads from `<link rel="preload">` and begins decoding while star's
driver is still arriving. The parser's chunk is 2,048 bytes rather than 4,096: larger chunks were
measured WORSE (16 KB: +300 bytes, 64 KB: +1,945), because each chunk is priced from the model as
it stood when the chunk began, and stale prices cost more than the boundaries do.

**Where it stands**, on the 921,461-byte module:

| | bytes | decode, native |
|---|---|---|
| gzip -9 | 242,158 | — |
| zstd -22 | 176,876 | — |
| Black Hole, fast | 155,110 | 23 ms (wasm in node: 33 ms) |
| xz -9e | 152,024 | 10 ms |
| Black Hole, dense | 149,879 | 62 ms |

**Still missed:** fast mode decodes at 2.3× xz's time, not parity. What remains is the cost of
the representation, not the coder: the output is an `[Int]` of eight bytes per byte grown by
`push`, and a megabyte appended costs 6 ms in fresh pages and growth copies where an in-place write
costs 0.4. Closing it needs a way to allocate an array of known length, a language question.

**The input ablation** (dense mode, each input's weight forced to zero in encoder and decoder):
without the byte at the last copy distance +3,645 bytes; order 0 +1,654; order 1 +843; order 2
+708; order 3 +207. All five stay.

## 16. Fast mode below xz: two composite edges in the parser (2026-12-27)

The parser is a shortest path over byte positions (a DAG, so one forward pass is optimal and
Dijkstra's queue is unnecessary), but its edge costs depend on the path: a copy at one of the
four recent distances is cheap, and which distances are recent depends on how a position was
reached. Keeping one best label per position — the state and the four distances of the cheapest
path — is LZMA's approximation, and it cannot see a path whose middle position was reached more
cheaply some other way. Two composite edges, priced as exactly the three instructions they write,
recover the paths that matter most, as xz's parser does:

- **copy, one literal, copy at the same distance** (`BH_MATCH_LIT_REP0`), from each candidate's
  longest copy;
- **repeat at one of the four distances, one literal, that distance again** (`BH_REP_LIT_REP0`).

Encoder only: the decoder and the format are unchanged, so every file written before still opens.
On comet's 921,461-byte page module:

| | before | with the edges | xz -9e |
|---|---|---|---|
| Black Hole, fast | 155,110 | **151,001** | 152,024 |
| Black Hole, dense | 149,879 | **146,869** | |

Fast mode, LZMA's own coding model, is now smaller than xz -9e; dense is 3.4% smaller. Packing
takes 3.0 s (fast) and 3.8 s (dense).

## 17. Decode speed: the miss of §15, closed by `[u8]` (2026-12-27)

§15's remaining gap was the representation: every output byte was an 8-byte `Int`. Black Hole now
takes and answers `[u8]` (spec/N11-BYTES.md), checks its CRC eight bytes a step, and makes the
output's room once. Fast mode decodes comet's page in **12.7-13.3 ms against xz's 9.0** (it was 23;
1.41-1.47× xz, inside N11's 1.5× gate); dense in 44 ms (was 62). The format did not change, and every
`.bh` written before still opens. The measurements are N11 §9's.

## 18. Two decoders, `predict` and `join` built (2026-12-29)

§14 item 4 left `predict` as a block of its own, and `join`, unbuilt. Both now exist, in a second
decoder, so the one a page loads does not grow:

| | opens | for |
|---|---|---|
| `blackhole_unpack` | `stored` (0), `copy` (1) | a page: 57,135 bytes of wasm, 16,692 gzipped, under §2.3's 65,536 |
| `blackhole_unpack_any` | those, `predict` (2), `join` (3) | native tools; a file's segments on every core |

Any file both can open, both open to the same bytes, and the round-trip test opens every fast and
dense file with both. Changing one probability update in the second decoder made that test fail on
every input (checked 2026-12-29), so the two cannot drift apart unseen.

**`predict` (block 2), the mode `BH_MAX` (2).** Every byte coded by context mixing in the PAQ/lpaq
family (Mahoney), with text-structure and word contexts and parameters the packer searches per file
and writes into the recipe; the decoder learns them from the file, not from its code. `BH_MAX`
writes it only when it is the smaller of it and dense. Measured 2026-12-29 on the laptop (Intel Core
Ultra 7 155H), in bytes:

| | brotli -q11 | Black Hole, dense | **Black Hole, max** |
|---|---|---|---|
| Blood's text corpus, 175,995 | 48,456 | 49,342 | **40,252** |
| every `lib/*.bx`, 889,697 | 204,231 | 204,791 | **158,660** |
| comet's `playground.wasm`, 923,125 | 154,124 | 147,070 | **127,650** |

17-22% below brotli on every corpus measured, held-out text and source included. It decodes at
about 0.3 MB/s in 95-160 MB, which is why it is not in the page's decoder: for comet, max loses to
fast end to end at every connection speed (about 3.7 s against 0.9 s to a ready page at 1.5 Mbps,
measured 2026-12-29 with node on the laptop, counting download and unpacking).

**`join` (block 3), as built, is the narrow case of §5's.** §5 specified `join` as one stream rebuilt
from several by a tag stream. What is built takes 1 to 64 inputs and writes them one after another:
the tag stream every value of which says "the whole of the next input". That is what segments need,
independently packed pieces opened through `parallel`, byte-identical at every thread count, with
the file's CRC combined from the segments' (zlib's `crc32_combine`). 50 MB of enwik8 decoded at 59,
160 and 245 MB/s on 1, 4 and 22 threads (laptop, fast mode). The general tag-driven form, which the
WebAssembly parser of §5 needs, extends this block with a tag stream; it is the next measurement.

**The declared peak counts `predict`'s state exactly**, and every limit is still proven from the
recipe before a byte is made: a max or segmented file asks for its memory in the header, and a
caller's limit refuses it there.

## 19. The tagged `join`: a format read by the packer, never by the decoder (2026-12-29)

§18 left `join` as its narrow case. Block 3 now takes one optional parameter: none joins segments as
before (every old file opens unchanged); **1 is the tagged join**, the form §5 specified. Both
decoders open it, including the small one a page loads, which still opens no untagged join.

**Its one input** is: the number of regions m and their lengths, a per-region field mask, an escape
byte, a table of 256 default chains, then the regions. Region 0 holds the literal bytes. The decoder
reads a byte from region 0: if it is the escape, it reads an explicit chain and then the literal;
otherwise it writes the literal and follows that literal's default chain from the table. A chain is
a list of "take c from region k", where c counts bytes, or, if the region's mask bit says so, varint
fields (a field ends at a byte below 128). The output must come out at exactly its declared size with
every region used up, or the file is refused by name.

**Nothing in either decoder knows a format.** The WebAssembly parser (`bh_wasm_classes`) is in the
packer: it assigns each byte of a module's code to a region, and `bh_tag_input` derives the masks and
default chains from the data by majority vote. For a module the table happens to be each opcode's
operand template, but it is data in the file, not code in the decoder. `blackhole_pack` tries this for
any input that starts with `\0asm` and keeps the smaller; a module it cannot read (SIMD) and every
other input are packed as before.

Measured 2026-12-29 on the laptop (Intel Core Ultra 7 155H), fast / dense, bytes:

| | before | tagged join | brotli -q11 |
|---|---|---|---|
| comet's `playground.wasm`, 923,125 | 151,043 / 147,070 | **132,873 / 129,907** | 154,124 |

Six modules the parser was not tuned on shrank 5.6-12% (two Burxt-built, C++, C, Rust, and Black
Hole's own decoder). A wasm-specific inverse filter in the decoder was built and measured first and
rejected for this reason: the tagged join is within 0.3% of it with the decoder unchanged.

The page's decoder is 63,476 bytes of wasm (18,701 gzipped), 2,060 under §2.3's 65,536. Opening the
tagged page costs 8.6 ms more on a cold first load in node (37.7 against 29.0 ms); for comet that turns
a repeat visit at 1.5 Mbps into a win over brotli and still loses at 20 Mbps, where brotli is decoded
natively by the browser.
