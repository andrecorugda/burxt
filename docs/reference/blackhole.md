---
layout: doc
title: lib/blackhole.bx
section: reference
description: "Blackhole."
---

{% raw %}

# `lib/blackhole.bx`

Blackhole.

```burxt
use "lib/blackhole.bx";
```

## What is in it
{: #what-is-in-it}

| Name | Kind | What it answers |
|---|---|---|
| [`BhConfig`](#bhconfig) | class | The copy block's parameters, as the recipe states them. |
| [`BhTables`](#bhtables) | class | The fixed tables, built once per encode or decode. |
| [`BhReader`](#bhreader) | class | The range decoder, reading one stream: `data[at .. end]`. |
| [`BhCopy`](#bhcopy) | class | **The copy block in slices of 16 KB of output, one call each.** A browser's WebAssembly engine starts every function in  |
| [`BhEnc`](#bhenc) | class | The writer's whole state: the range coder, and the model's memory of the instructions so far. It lives across every call |
| [`BhPrices`](#bhprices) | class | The price tables a chunk of parsing reads, rebuilt from the live probabilities at its start: lengths for every position  |
| [`BhFinder`](#bhfinder) | class | A hash of three bytes, and chains back through every earlier position with the same hash — over the whole input, not a 3 |
| [`BhStream`](#bhstream) | class | One stream of the recipe. A class, because an array may not hold arrays directly. |
| [`BhCursor`](#bhcursor) | class | — |
| [`BhLitContext`](#bhlitcontext) | class | Everything a literal's bits are predicted from, fixed for the whole byte. |
| [`BhLitSlots`](#bhlitslots) | class | The five slots of `q` one bit reads: four counters and the weight set. `symbol` is the bits of the byte so far behind a  |
| [`bh_model_size`](#bh-model-size) | function | How many probabilities the `copy` model holds for these parameters. The recipe check charges a file for them before deco |
| [`bh_new_model`](#bh-new-model) | function | — |
| [`bh_after_literal`](#bh-after-literal) | function | The state after each kind of instruction. |
| [`bh_after_match`](#bh-after-match) | function | — |
| [`bh_after_rep`](#bh-after-rep) | function | — |
| [`bh_after_short_rep`](#bh-after-short-rep) | function | — |
| [`bh_length_state`](#bh-length-state) | function | — |
| [`bh_distance_slot`](#bh-distance-slot) | function | The slot of a 0-based distance: its top two bits, and how many bits follow them. |
| [`bh_tables`](#bh-tables) | function | — |
| [`bh_copy_cells`](#bh-copy-cells) | function | How many values the copy model holds, both parts: the recipe check charges a file for them before decoding, so a recipe  |
| [`bh_next`](#bh-next) | function | — |
| [`bh_bit`](#bh-bit) | function | — |
| [`bh_direct`](#bh-direct) | function | `count` bits at even odds, most significant first: the middle bits of a far distance. |
| [`bh_tree`](#bh-tree) | function | **The loops that decode several bits keep the coder in locals.** `bh_bit` is one call per bit with the coder's state in  |
| [`bh_reverse_tree`](#bh-reverse-tree) | function | — |
| [`bh_length`](#bh-length) | function | — |
| [`bh_distance`](#bh-distance) | function | — |
| [`bh_copy_block`](#bh-copy-block) | function | **The `copy` block.** Rebuilds `size` bytes from the range-coded instructions in `data[from .. end]`. Every way the inst |
| [`bh_copy_run`](#bh-copy-run) | function | — |
| [`bh_new_enc`](#bh-new-enc) | function | — |
| [`bh_shift_low`](#bh-shift-low) | function | — |
| [`bh_put_bit`](#bh-put-bit) | function | — |
| [`bh_put_direct`](#bh-put-direct) | function | — |
| [`bh_put_tree`](#bh-put-tree) | function | — |
| [`bh_put_reverse_tree`](#bh-put-reverse-tree) | function | — |
| [`bh_put_length`](#bh-put-length) | function | — |
| [`bh_put_distance`](#bh-put-distance) | function | — |
| [`bh_literal_base`](#bh-literal-base) | function | — |
| [`bh_put_literal`](#bh-put-literal) | function | — |
| [`bh_put_token`](#bh-put-token) | function | One instruction, written as the reader will decode it, and the state moved past it. |
| [`bh_finish`](#bh-finish) | function | — |
| [`bh_price_table`](#bh-price-table) | function | In sixteenths of a bit. The table is LZMA's integer construction: squaring a fixed-point number four times reads off fou |
| [`bh_price`](#bh-price) | function | — |
| [`bh_tree_price`](#bh-tree-price) | function | — |
| [`bh_reverse_tree_price`](#bh-reverse-tree-price) | function | — |
| [`bh_length_price`](#bh-length-price) | function | — |
| [`bh_literal_price`](#bh-literal-price) | function | — |
| [`bh_build_prices`](#bh-build-prices) | function | — |
| [`bh_distance_price`](#bh-distance-price) | function | — |
| [`bh_hash`](#bh-hash) | function | — |
| [`bh_new_finder`](#bh-new-finder) | function | — |
| [`bh_enter`](#bh-enter) | function | Enters every position before `to` into the chains. |
| [`bh_matches`](#bh-matches) | function | The copies that start at `at`, as pairs into `found` — length, then 0-based distance — each longer than the one before a |
| [`bh_match_length`](#bh-match-length) | function | — |
| [`bh_literal_cost`](#bh-literal-cost) | function | What one literal at `pos` costs, the is-a-literal flag included, in the state and with the last distance a path would ha |
| [`bh_compress_copy`](#bh-compress-copy) | function | — |
| [`bh_put_varint`](#bh-put-varint) | function | — |
| [`bh_get_varint`](#bh-get-varint) | function | — |
| [`bh_get_byte`](#bh-get-byte) | function | — |
| [`bh_assemble`](#bh-assemble) | function | A whole file around one recipe of one node. |
| [`blackhole_pack`](#blackhole-pack) | function | **Packs `data` losslessly.** `mode` is BH_FAST or BH_DENSE. The result is never larger than the bytes stored as they are |
| [`bh_pack_tuned`](#bh-pack-tuned) | function | The same, with every knob in the caller's hands: how many candidates a search walks, the length past which a copy is tak |
| [`blackhole_unpack`](#blackhole-unpack) | function | **The check, before any decoding**, and then the decoding. `memory_limit` is in real bytes: what the caller will let thi |
| [`bh_literal_model_size`](#bh-literal-model-size) | function | — |
| [`bh_new_literal_model`](#bh-new-literal-model) | function | — |
| [`bh_counter_p`](#bh-counter-p) | function | A counter holds a 16-bit probability and how often it has been seen: `p * 1024 + n`. A new counter moves fast — the firs |
| [`bh_reciprocals`](#bh-reciprocals) | function | `recip[n]` is 2^17 / (2n + 3): the step a counter seen `n` times takes, read from a table so a bit costs no division. |
| [`bh_counter_next`](#bh-counter-next) | function | — |
| [`bh_squash_points`](#bh-squash-points) | function | — |
| [`bh_squash`](#bh-squash) | function | 1 / (1 + e^(-d/256)), as a 12-bit probability. |
| [`bh_stretch_table`](#bh-stretch-table) | function | The inverse, as a table over every 12-bit probability. |
| [`bh_lit_context`](#bh-lit-context) | function | — |
| [`bh_lit_slots`](#bh-lit-slots) | function | — |
| [`bh_lit_learn`](#bh-lit-learn) | function | — |
| [`bh_bit_at`](#bh-bit-at) | function | A bit at a probability the coder does not own: `p1` is the chance it is 1, in 12 bits. |
| [`bh_put_bit_at`](#bh-put-bit-at) | function | — |
| [`bh_get_mixed_literal`](#bh-get-mixed-literal) | function | The reader's copy of `bh_lit_slots` and `bh_lit_learn`, written out inline: the page waits on this loop, and building a  |
| [`bh_put_mixed_literal`](#bh-put-mixed-literal) | function | — |
| [`bh_mixed_literal_price`](#bh-mixed-literal-price) | function | What the mixed model would charge for `byte`, in sixteenths of a bit, moving nothing. |

## Types
{: #types}

### `BhConfig`
{: #bhconfig}

```burxt
class BhConfig
```

The copy block's parameters, as the recipe states them.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L121)

### `BhTables`
{: #bhtables}

```burxt
class BhTables
```

The fixed tables, built once per encode or decode.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L130)

### `BhReader`
{: #bhreader}

```burxt
class BhReader
```

The range decoder, reading one stream: `data[at .. end]`.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L157)

### `BhCopy`
{: #bhcopy}

```burxt
class BhCopy
```

**The copy block in slices of 16 KB of output, one call each.** A browser's WebAssembly engine starts every function in a quick baseline compiler and moves a busy one to its optimising compiler only between calls; a decoder that is one long call runs to the end unoptimised. Measured in Chromium 2026-12-27: comet's page decoded in about 60 ms as one call. Native code is unaffected. State that lives across slices is in `BhCopy`; inside a slice it is in locals.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L342)

### `BhEnc`
{: #bhenc}

```burxt
class BhEnc
```

The writer's whole state: the range coder, and the model's memory of the instructions so far. It lives across every call, because the parser below decides a few thousand bytes at a time and each decision must be priced against the probabilities the reader will hold at that point.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L524)

### `BhPrices`
{: #bhprices}

```burxt
class BhPrices
```

The price tables a chunk of parsing reads, rebuilt from the live probabilities at its start: lengths for every position state, and distances for every length state.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L866)

### `BhFinder`
{: #bhfinder}

```burxt
class BhFinder
```

A hash of three bytes, and chains back through every earlier position with the same hash — over the whole input, not a 32 KB window: a 1 MB WebAssembly module repeats itself across its length.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L943)

### `BhStream`
{: #bhstream}

```burxt
class BhStream
```

One stream of the recipe. A class, because an array may not hold arrays directly.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1393)

### `BhCursor`
{: #bhcursor}

```burxt
class BhCursor
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1397)

### `BhLitContext`
{: #bhlitcontext}

```burxt
class BhLitContext
```

Everything a literal's bits are predicted from, fixed for the whole byte.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1812)

### `BhLitSlots`
{: #bhlitslots}

```burxt
class BhLitSlots
```

The five slots of `q` one bit reads: four counters and the weight set. `symbol` is the bits of the byte so far behind a leading 1; `agree` says they match the expected byte's.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1837)

## Functions
{: #functions}

### `bh_model_size`
{: #bh-model-size}

```burxt
pure function bh_model_size(lc: Int, lp: Int) -> Int
```

How many probabilities the `copy` model holds for these parameters. The recipe check charges a file for them before decoding, so a recipe cannot ask for a model larger than it declared.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L67)

### `bh_new_model`
{: #bh-new-model}

```burxt
pure function bh_new_model(lc: Int, lp: Int) -> [Int] allocates
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L71)

### `bh_after_literal`
{: #bh-after-literal}

```burxt
pure function bh_after_literal(state: Int) -> Int
```

The state after each kind of instruction.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L83)

### `bh_after_match`
{: #bh-after-match}

```burxt
pure function bh_after_match(state: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L88)

### `bh_after_rep`
{: #bh-after-rep}

```burxt
pure function bh_after_rep(state: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L92)

### `bh_after_short_rep`
{: #bh-after-short-rep}

```burxt
pure function bh_after_short_rep(state: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L96)

### `bh_length_state`
{: #bh-length-state}

```burxt
pure function bh_length_state(length: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L101)

### `bh_distance_slot`
{: #bh-distance-slot}

```burxt
pure function bh_distance_slot(d: Int) -> Int
```

The slot of a 0-based distance: its top two bits, and how many bits follow them.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L107)

### `bh_tables`
{: #bh-tables}

```burxt
pure function bh_tables() -> BhTables allocates
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L137)

### `bh_copy_cells`
{: #bh-copy-cells}

```burxt
pure function bh_copy_cells(cfg: BhConfig) -> Int
```

How many values the copy model holds, both parts: the recipe check charges a file for them before decoding, so a recipe cannot ask for a model larger than it declared.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L144)

### `bh_next`
{: #bh-next}

```burxt
function bh_next(mutable r: BhReader, data: [Int]) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L165)

### `bh_bit`
{: #bh-bit}

```burxt
function bh_bit(mutable r: BhReader, mutable p: [Int], at: Int, data: [Int]) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L175)

### `bh_direct`
{: #bh-direct}

```burxt
function bh_direct(mutable r: BhReader, count: Int, data: [Int]) -> Int
```

`count` bits at even odds, most significant first: the middle bits of a far distance.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L196)

### `bh_tree`
{: #bh-tree}

```burxt
function bh_tree(mutable r: BhReader, mutable p: [Int], base: Int, bits: Int, data: [Int]) -> Int
```

**The loops that decode several bits keep the coder in locals.** `bh_bit` is one call per bit with the coder's state in an object, which WebAssembly reloads and stores around every call: profiled in node it was a third of all decoding time. These loops are `bh_bit` written out, bit for bit the same arithmetic, with `range`, `code` and the read position held in locals and stored back once.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L220)

### `bh_reverse_tree`
{: #bh-reverse-tree}

```burxt
function bh_reverse_tree(mutable r: BhReader, mutable p: [Int], base: Int, bits: Int, data: [Int]) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L258)

### `bh_length`
{: #bh-length}

```burxt
function bh_length(mutable r: BhReader, mutable p: [Int], base: Int, pos_state: Int, data: [Int]) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L271)

### `bh_distance`
{: #bh-distance}

```burxt
function bh_distance(mutable r: BhReader, mutable p: [Int], length_state: Int, data: [Int]) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L281)

### `bh_copy_block`
{: #bh-copy-block}

```burxt
function bh_copy_block(data: [Int], from: Int, end: Int, size: Int, cfg: BhConfig) -> Result<[Int], String>
```

**The `copy` block.** Rebuilds `size` bytes from the range-coded instructions in `data[from .. end]`. Every way the instructions can lie — a copy from before the start, a copy past the declared size, a stream that ends early — is refused by name; nothing is trusted.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L298)

### `bh_copy_run`
{: #bh-copy-run}

```burxt
function bh_copy_run(mutable st: BhCopy, mutable r: BhReader, data: [Int], size: Int, cfg: BhConfig) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L358)

### `bh_new_enc`
{: #bh-new-enc}

```burxt
pure function bh_new_enc() -> BhEnc
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L537)

### `bh_shift_low`
{: #bh-shift-low}

```burxt
function bh_shift_low(mutable w: BhEnc, mutable out: [Int]) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L542)

### `bh_put_bit`
{: #bh-put-bit}

```burxt
function bh_put_bit(mutable w: BhEnc, mutable out: [Int], mutable p: [Int], at: Int, bit: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L558)

### `bh_put_direct`
{: #bh-put-direct}

```burxt
function bh_put_direct(mutable w: BhEnc, mutable out: [Int], value: Int, count: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L576)

### `bh_put_tree`
{: #bh-put-tree}

```burxt
function bh_put_tree(mutable w: BhEnc, mutable out: [Int], mutable p: [Int], base: Int, bits: Int, value: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L592)

### `bh_put_reverse_tree`
{: #bh-put-reverse-tree}

```burxt
function bh_put_reverse_tree(mutable w: BhEnc, mutable out: [Int], mutable p: [Int], base: Int, bits: Int, value: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L604)

### `bh_put_length`
{: #bh-put-length}

```burxt
function bh_put_length(mutable w: BhEnc, mutable out: [Int], mutable p: [Int], base: Int, pos_state: Int, value: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L616)

### `bh_put_distance`
{: #bh-put-distance}

```burxt
function bh_put_distance(mutable w: BhEnc, mutable out: [Int], mutable p: [Int], length_state: Int, d: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L630)

### `bh_literal_base`
{: #bh-literal-base}

```burxt
pure function bh_literal_base(data: [Int], pos: Int, lc: Int, lp: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L646)

### `bh_put_literal`
{: #bh-put-literal}

```burxt
function bh_put_literal(mutable w: BhEnc, mutable out: [Int], mutable p: [Int], data: [Int], lc: Int, lp: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L653)

### `bh_put_token`
{: #bh-put-token}

```burxt
function bh_put_token(mutable w: BhEnc, mutable out: [Int], mutable p: [Int], mutable q: [Int], data: [Int],
```

One instruction, written as the reader will decode it, and the state moved past it.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L686)

### `bh_finish`
{: #bh-finish}

```burxt
function bh_finish(mutable w: BhEnc, mutable out: [Int]) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L751)

### `bh_price_table`
{: #bh-price-table}

```burxt
pure function bh_price_table() -> [Int] allocates
```

In sixteenths of a bit. The table is LZMA's integer construction: squaring a fixed-point number four times reads off four bits of its logarithm, so no float is needed to build it.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L766)

### `bh_price`
{: #bh-price}

```burxt
pure function bh_price(prices: [Int], prob: Int, bit: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L788)

### `bh_tree_price`
{: #bh-tree-price}

```burxt
pure function bh_tree_price(prices: [Int], p: [Int], base: Int, bits: Int, value: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L795)

### `bh_reverse_tree_price`
{: #bh-reverse-tree-price}

```burxt
pure function bh_reverse_tree_price(prices: [Int], p: [Int], base: Int, bits: Int, value: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L808)

### `bh_length_price`
{: #bh-length-price}

```burxt
pure function bh_length_price(prices: [Int], p: [Int], base: Int, pos_state: Int, value: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L821)

### `bh_literal_price`
{: #bh-literal-price}

```burxt
pure function bh_literal_price(prices: [Int], p: [Int], data: [Int], pos: Int, state: Int, rep0: Int, lc: Int, lp: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L832)

### `bh_build_prices`
{: #bh-build-prices}

```burxt
pure function bh_build_prices(prices: [Int], p: [Int], pb: Int) -> BhPrices allocates
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L874)

### `bh_distance_price`
{: #bh-distance-price}

```burxt
pure function bh_distance_price(t: BhPrices, d: Int, length: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L929)

### `bh_hash`
{: #bh-hash}

```burxt
pure function bh_hash(data: [Int], at: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L949)

### `bh_new_finder`
{: #bh-new-finder}

```burxt
pure function bh_new_finder(count: Int) -> BhFinder allocates
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L953)

### `bh_enter`
{: #bh-enter}

```burxt
function bh_enter(mutable f: BhFinder, data: [Int], to: Int) -> Int
```

Enters every position before `to` into the chains.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L970)

### `bh_matches`
{: #bh-matches}

```burxt
function bh_matches(f: BhFinder, data: [Int], at: Int, chain: Int, nice: Int, mutable found: [Int]) -> Int
```

The copies that start at `at`, as pairs into `found` — length, then 0-based distance — each longer than the one before and the nearest that reaches its length. At most `chain` candidates.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L985)

### `bh_match_length`
{: #bh-match-length}

```burxt
pure function bh_match_length(data: [Int], at: Int, d: Int, room: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1020)

### `bh_literal_cost`
{: #bh-literal-cost}

```burxt
pure function bh_literal_cost(prices: [Int], p: [Int], q: [Int], tables: BhTables, data: [Int], pos: Int, state: Int, rep0: Int,
```

What one literal at `pos` costs, the is-a-literal flag included, in the state and with the last distance a path would have there.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1052)

### `bh_compress_copy`
{: #bh-compress-copy}

```burxt
function bh_compress_copy(data: [Int], chain: Int, nice: Int, cfg: BhConfig) -> [Int]
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1062)

### `bh_put_varint`
{: #bh-put-varint}

```burxt
function bh_put_varint(mutable out: [Int], value: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1382)

### `bh_get_varint`
{: #bh-get-varint}

```burxt
function bh_get_varint(mutable c: BhCursor, file: [Int]) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1402)

### `bh_get_byte`
{: #bh-get-byte}

```burxt
function bh_get_byte(mutable c: BhCursor, file: [Int]) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1421)

### `bh_assemble`
{: #bh-assemble}

```burxt
function bh_assemble(mode: Int, size: Int, block: Int, params: [Int], stream: [Int], data: [Int]) -> [Int]
```

A whole file around one recipe of one node.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1432)

### `blackhole_pack`
{: #blackhole-pack}

```burxt
function blackhole_pack(data: [Int], mode: Int) -> [Int]
```

**Packs `data` losslessly.** `mode` is BH_FAST or BH_DENSE. The result is never larger than the bytes stored as they are plus the header, and it is decoded with the real decoder before it is returned: a file this function writes is a file the decoder has already reproduced.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1467)

### `bh_pack_tuned`
{: #bh-pack-tuned}

```burxt
function bh_pack_tuned(data: [Int], mode: Int, chain: Int, nice: Int, cfg: BhConfig) -> [Int]
```

The same, with every knob in the caller's hands: how many candidates a search walks, the length past which a copy is taken without weighing, and the copy model's three context sizes.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1478)

### `blackhole_unpack`
{: #blackhole-unpack}

```burxt
function blackhole_unpack(file: [Int], memory_limit: Int) -> Result<[Int], String>
```

**The check, before any decoding**, and then the decoding. `memory_limit` is in real bytes: what the caller will let this decode spend. A file is refused, with the rule it broke named, if it is not a Black Hole file, if its recipe refers forwards or to a block or parameter this decoder does not know, if what it declares does not add up, or if what it declares exceeds the limit — all before a single output byte is made. A block that would write past its declared size is refused the moment it tries.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1513)

### `bh_literal_model_size`
{: #bh-literal-model-size}

```burxt
pure function bh_literal_model_size(order2_bits: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1724)

### `bh_new_literal_model`
{: #bh-new-literal-model}

```burxt
pure function bh_new_literal_model(order2_bits: Int) -> [Int] allocates
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1728)

### `bh_counter_p`
{: #bh-counter-p}

```burxt
pure function bh_counter_p(v: Int) -> Int
```

A counter holds a 16-bit probability and how often it has been seen: `p * 1024 + n`. A new counter moves fast — the first bit it sees moves it two thirds of the way — and slows as `n` grows to its limit, so a context seen twice is not trusted like one seen a thousand times.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1750)

### `bh_reciprocals`
{: #bh-reciprocals}

```burxt
pure function bh_reciprocals() -> [Int] allocates
```

`recip[n]` is 2^17 / (2n + 3): the step a counter seen `n` times takes, read from a table so a bit costs no division.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1756)

### `bh_counter_next`
{: #bh-counter-next}

```burxt
pure function bh_counter_next(v: Int, bit: Int, limit: Int, recip: [Int]) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1766)

### `bh_squash_points`
{: #bh-squash-points}

```burxt
pure function bh_squash_points() -> [Int] allocates
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1776)

### `bh_squash`
{: #bh-squash}

```burxt
pure function bh_squash(points: [Int], d: Int) -> Int
```

1 / (1 + e^(-d/256)), as a 12-bit probability.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1782)

### `bh_stretch_table`
{: #bh-stretch-table}

```burxt
pure function bh_stretch_table(points: [Int]) -> [Int] allocates
```

The inverse, as a table over every 12-bit probability.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1792)

### `bh_lit_context`
{: #bh-lit-context}

```burxt
pure function bh_lit_context(out: [Int], pos: Int, rep0: Int, state: Int, order2_bits: Int) -> BhLitContext
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1820)

### `bh_lit_slots`
{: #bh-lit-slots}

```burxt
pure function bh_lit_slots(q: [Int], stretch: [Int], points: [Int], x: BhLitContext, symbol: Int,
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1847)

### `bh_lit_learn`
{: #bh-lit-learn}

```burxt
function bh_lit_learn(mutable q: [Int], stretch: [Int], recip: [Int], s: BhLitSlots, bit: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1874)

### `bh_bit_at`
{: #bh-bit-at}

```burxt
function bh_bit_at(mutable r: BhReader, p1: Int, data: [Int]) -> Int
```

A bit at a probability the coder does not own: `p1` is the chance it is 1, in 12 bits.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1891)

### `bh_put_bit_at`
{: #bh-put-bit-at}

```burxt
function bh_put_bit_at(mutable w: BhEnc, mutable out: [Int], p1: Int, bit: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1911)

### `bh_get_mixed_literal`
{: #bh-get-mixed-literal}

```burxt
function bh_get_mixed_literal(mutable r: BhReader, mutable q: [Int], t: BhTables,
```

The reader's copy of `bh_lit_slots` and `bh_lit_learn`, written out inline: the page waits on this loop, and building a `BhLitSlots` object for every bit costs it time the writer can afford. The writer keeps the shared functions; the round-trip tests hold the two to the same arithmetic.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1929)

### `bh_put_mixed_literal`
{: #bh-put-mixed-literal}

```burxt
function bh_put_mixed_literal(mutable w: BhEnc, mutable out: [Int], mutable q: [Int], stretch: [Int], points: [Int],
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1985)

### `bh_mixed_literal_price`
{: #bh-mixed-literal-price}

```burxt
pure function bh_mixed_literal_price(prices: [Int], q: [Int], stretch: [Int], points: [Int],
```

What the mixed model would charge for `byte`, in sixteenths of a bit, moving nothing.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2005)


{% endraw %}
