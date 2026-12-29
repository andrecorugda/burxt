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
| [`BhRecipe`](#bhrecipe) | class | What `bh_read_recipe` has checked, for a decoder to follow. Every node's eight parameters (unused ones zero), its inputs |
| [`BhJob`](#bhjob) | class | What one clone is given, and what it brings home. A String cannot come home from a clone, so a refusal comes home as `ok |
| [`BhLeaf`](#bhleaf) | class | — |
| [`BhLitContext`](#bhlitcontext) | class | Everything a literal's bits are predicted from, fixed for the whole byte. |
| [`BhLitSlots`](#bhlitslots) | class | The five slots of `q` one bit reads: four counters and the weight set. `symbol` is the bits of the byte so far behind a  |
| [`BhCmParams`](#bhcmparams) | class | The block's parameters, as the recipe states them. The encoder chooses them for each file. |
| [`BhPiece`](#bhpiece) | class | — |
| [`bh_model_size`](#bh-model-size) | function | How many probabilities the `copy` model holds for these parameters. The recipe check charges a file for them before deco |
| [`bh_new_model`](#bh-new-model) | function | — |
| [`bh_after_literal`](#bh-after-literal) | function | The state after each kind of instruction. |
| [`bh_after_match`](#bh-after-match) | function | — |
| [`bh_after_rep`](#bh-after-rep) | function | — |
| [`bh_after_short_rep`](#bh-after-short-rep) | function | — |
| [`bh_length_state`](#bh-length-state) | function | — |
| [`bh_distance_slot`](#bh-distance-slot) | function | The slot of a 0-based distance: its top two bits, and how many bits follow them. |
| [`bh_tables`](#bh-tables) | function | — |
| [`bh_decode_tables`](#bh-decode-tables) | function | The decoder's tables: the same, without the prices only the encoder's parser reads. |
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
| [`blackhole_pack`](#blackhole-pack) | function | **Packs `data` losslessly.** A WebAssembly module is also tried through the tagged join, and the smaller kept. `mode` is |
| [`bh_pack_tuned`](#bh-pack-tuned) | function | The same, with every knob in the caller's hands: how many candidates a search walks, the length past which a copy is tak |
| [`bh_small_node`](#bh-small-node) | function | One node of the small decoder, from `input[lo .. hi]`. |
| [`blackhole_unpack`](#blackhole-unpack) | function | **The check, before any decoding**, and then the decoding. `memory_limit` is in real bytes: what the caller will let thi |
| [`bh_read_recipe`](#bh-read-recipe) | function | The recipe check of `blackhole_unpack_any`: every rule of the small decoder's, and the predict and join blocks besides.  |
| [`blackhole_unpack_any`](#blackhole-unpack-any) | function | **Opens any Black Hole file: every mode and every block**, for native tools. The same checks as `blackhole_unpack`, befo |
| [`bh_open_recipe`](#bh-open-recipe) | function | — |
| [`bh_open_node`](#bh-open-node) | function | One copy or predict node, opened from `input[lo .. hi]`. |
| [`bh_open_leaf`](#bh-open-leaf) | function | — |
| [`bh_gf2_times`](#bh-gf2-times) | function | **zlib's crc32_combine** (Mark Adler): the CRC-32 of A followed by B, from CRC(A), CRC(B) and the length of B, by applyi |
| [`bh_gf2_square`](#bh-gf2-square) | function | — |
| [`bh_crc32_combine`](#bh-crc32-combine) | function | — |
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
| [`bh_cm_count`](#bh-cm-count) | function | — |
| [`bh_cm_inputs`](#bh-cm-inputs) | function | — |
| [`bh_predict_cells`](#bh-predict-cells) | function | Every cell the block holds besides its input and output, so the recipe check can charge for it. |
| [`bh_cm_params_ok`](#bh-cm-params-ok) | function | — |
| [`bh_mix32`](#bh-mix32) | function | — |
| [`bh_hc`](#bh-hc) | function | A context hash with one more value folded in. Every product stays below 2^63. |
| [`bh_is_word`](#bh-is-word) | function | — |
| [`bh_char_class`](#bh-char-class) | function | — |
| [`bh_recip_long`](#bh-recip-long) | function | — |
| [`bh_cm_code`](#bh-cm-code) | function | **The predict block**, both directions. Encoding, `src` is the data and the answer is the coded stream; decoding, `src[f |
| [`bh_cm_from`](#bh-cm-from) | function | — |
| [`bh_cm_list`](#bh-cm-list) | function | — |
| [`bh_pack_predict`](#bh-pack-predict) | function | The predict block alone, with the caller's parameters, decoded and compared before it is returned; the stored bytes if a |
| [`bh_cm_table_bits`](#bh-cm-table-bits) | function | The table size for `n` bytes: room for every context of every byte, up to 2^24 cells. |
| [`bh_cm_default`](#bh-cm-default) | function | The parameters measured best across the tuning corpus (Blood's text and Burxt's own library). |
| [`bh_cm_size`](#bh-cm-size) | function | — |
| [`bh_cm_choose`](#bh-cm-choose) | function | **The future tunes the past.** The decoder learns as it goes and cannot know what is coming; the encoder has the whole f |
| [`bh_pack_max`](#bh-pack-max) | function | **The densest mode.** The predict block with parameters searched for this file, against the copy block's dense coding; w |
| [`bh_copy_decode`](#bh-copy-decode) | function | **The copy block's decoder for native tools, as one pure function.** `bh_copy_block` and `bh_copy_run` decode the same s |
| [`bh_piece_rate`](#bh-piece-rate) | function | Measured decode cost of each piece kind, in nanoseconds per output byte (native, 2026-12-29). |
| [`bh_pack_piece`](#bh-pack-piece) | function | — |
| [`bh_piece_cells`](#bh-piece-cells) | function | The cells one piece's block holds while it decodes. |
| [`bh_assemble_join`](#bh-assemble-join) | function | Pieces as leaves reading stored streams 0..k-1, and one join node reading their outputs k..2k-1. |
| [`bh_pack_segments`](#bh-pack-segments) | function | **Packs `data` as segments of `segment` bytes** (at most 63 of them), each in the kind among `kinds` (a bit set of BH_PI |
| [`bh_join_tags`](#bh-join-tags) | function | Opens a tagged join from `input[lo .. hi]` to exactly `size` bytes. The chains are decoded once, into `tok_k` and `tok_c |
| [`bh_tag_input`](#bh-tag-input) | function | **The input of a tagged join, from each byte's class**: 255 for a literal, otherwise its region (0 to `m` - 1; region 0  |
| [`bh_same_chain`](#bh-same-chain) | function | — |
| [`bh_put_chain`](#bh-put-chain) | function | — |
| [`bh_wasm_kinds`](#bh-wasm-kinds) | function | What each opcode carries: 0 nothing; 1 a block type; 2 a branch depth; 3 a branch table; 4 a function index (kept with t |
| [`bh_wasm_region_of`](#bh-wasm-region-of) | function | The region each operand kind goes to: 0 (after the opcode, among the literals) for function and global indices, otherwis |
| [`bh_leb_length`](#bh-leb-length) | function | How many bytes the LEB128 at `data[at]` occupies, or 0 if it runs past `end` or past ten bytes. |
| [`bh_leb_value`](#bh-leb-value) | function | — |
| [`bh_wasm_operand`](#bh-wasm-operand) | function | How many operand bytes follow an opcode of this kind at `data[at]`, or -1 if they run past `end`. After the 0xFC prefix  |
| [`bh_wasm_classes`](#bh-wasm-classes) | function | **The parser: every byte of a module given its region**, or an empty array if this is not a module the parser can read ( |
| [`bh_pack_wasm`](#bh-pack-wasm) | function | **A module packed through the tagged join**, or an empty array if the parser cannot read it or the result does not come  |

## Types
{: #types}

### `BhConfig`
{: #bhconfig}

```burxt
class BhConfig
```

The copy block's parameters, as the recipe states them.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L130)

### `BhTables`
{: #bhtables}

```burxt
class BhTables
```

The fixed tables, built once per encode or decode.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L139)

### `BhReader`
{: #bhreader}

```burxt
class BhReader
```

The range decoder, reading one stream: `data[at .. end]`.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L172)

### `BhCopy`
{: #bhcopy}

```burxt
class BhCopy
```

**The copy block in slices of 16 KB of output, one call each.** A browser's WebAssembly engine starts every function in a quick baseline compiler and moves a busy one to its optimising compiler only between calls; a decoder that is one long call runs to the end unoptimised. Measured in Chromium 2026-12-27: comet's page decoded in about 60 ms as one call. Native code is unaffected. State that lives across slices is in `BhCopy`; inside a slice it is in locals.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L366)

### `BhEnc`
{: #bhenc}

```burxt
class BhEnc
```

The writer's whole state: the range coder, and the model's memory of the instructions so far. It lives across every call, because the parser below decides a few thousand bytes at a time and each decision must be priced against the probabilities the reader will hold at that point.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L548)

### `BhPrices`
{: #bhprices}

```burxt
class BhPrices
```

The price tables a chunk of parsing reads, rebuilt from the live probabilities at its start: lengths for every position state, and distances for every length state.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L890)

### `BhFinder`
{: #bhfinder}

```burxt
class BhFinder
```

A hash of three bytes, and chains back through every earlier position with the same hash — over the whole input, not a 32 KB window: a 1 MB WebAssembly module repeats itself across its length.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L967)

### `BhStream`
{: #bhstream}

```burxt
class BhStream
```

One stream of the recipe. A class, because an array may not hold arrays directly.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1418)

### `BhCursor`
{: #bhcursor}

```burxt
class BhCursor
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1422)

### `BhRecipe`
{: #bhrecipe}

```burxt
class BhRecipe
```

What `bh_read_recipe` has checked, for a decoder to follow. Every node's eight parameters (unused ones zero), its inputs (`inputs[in_at[v] ..]`, `in_n[v]` of them), and where each stored stream lies.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1953)

### `BhJob`
{: #bhjob}

```burxt
class BhJob
```

What one clone is given, and what it brings home. A String cannot come home from a clone, so a refusal comes home as `ok: false` and the node is opened again on the caller's thread for its words.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2161)

### `BhLeaf`
{: #bhleaf}

```burxt
class BhLeaf
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2169)

### `BhLitContext`
{: #bhlitcontext}

```burxt
class BhLitContext
```

Everything a literal's bits are predicted from, fixed for the whole byte.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2350)

### `BhLitSlots`
{: #bhlitslots}

```burxt
class BhLitSlots
```

The five slots of `q` one bit reads: four counters and the weight set. `symbol` is the bits of the byte so far behind a leading 1; `agree` says they match the expected byte's.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2375)

### `BhCmParams`
{: #bhcmparams}

```burxt
class BhCmParams
```

The block's parameters, as the recipe states them. The encoder chooses them for each file.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2588)

### `BhPiece`
{: #bhpiece}

```burxt
class BhPiece
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L3814)

## Functions
{: #functions}

### `bh_model_size`
{: #bh-model-size}

```burxt
pure function bh_model_size(lc: Int, lp: Int) -> Int
```

How many probabilities the `copy` model holds for these parameters. The recipe check charges a file for them before decoding, so a recipe cannot ask for a model larger than it declared.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L76)

### `bh_new_model`
{: #bh-new-model}

```burxt
pure function bh_new_model(lc: Int, lp: Int) -> [Int] allocates
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L80)

### `bh_after_literal`
{: #bh-after-literal}

```burxt
pure function bh_after_literal(state: Int) -> Int
```

The state after each kind of instruction.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L92)

### `bh_after_match`
{: #bh-after-match}

```burxt
pure function bh_after_match(state: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L97)

### `bh_after_rep`
{: #bh-after-rep}

```burxt
pure function bh_after_rep(state: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L101)

### `bh_after_short_rep`
{: #bh-after-short-rep}

```burxt
pure function bh_after_short_rep(state: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L105)

### `bh_length_state`
{: #bh-length-state}

```burxt
pure function bh_length_state(length: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L110)

### `bh_distance_slot`
{: #bh-distance-slot}

```burxt
pure function bh_distance_slot(d: Int) -> Int
```

The slot of a 0-based distance: its top two bits, and how many bits follow them.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L116)

### `bh_tables`
{: #bh-tables}

```burxt
pure function bh_tables() -> BhTables allocates
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L146)

### `bh_decode_tables`
{: #bh-decode-tables}

```burxt
pure function bh_decode_tables() -> BhTables allocates
```

The decoder's tables: the same, without the prices only the encoder's parser reads.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L152)

### `bh_copy_cells`
{: #bh-copy-cells}

```burxt
pure function bh_copy_cells(cfg: BhConfig) -> Int
```

How many values the copy model holds, both parts: the recipe check charges a file for them before decoding, so a recipe cannot ask for a model larger than it declared.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L159)

### `bh_next`
{: #bh-next}

```burxt
function bh_next(mutable r: BhReader, data: [u8]) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L180)

### `bh_bit`
{: #bh-bit}

```burxt
function bh_bit(mutable r: BhReader, mutable p: [Int], at: Int, data: [u8]) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L190)

### `bh_direct`
{: #bh-direct}

```burxt
function bh_direct(mutable r: BhReader, count: Int, data: [u8]) -> Int
```

`count` bits at even odds, most significant first: the middle bits of a far distance.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L211)

### `bh_tree`
{: #bh-tree}

```burxt
function bh_tree(mutable r: BhReader, mutable p: [Int], base: Int, bits: Int, data: [u8]) -> Int
```

**The loops that decode several bits keep the coder in locals.** `bh_bit` is one call per bit with the coder's state in an object, which WebAssembly reloads and stores around every call: profiled in node it was a third of all decoding time. These loops are `bh_bit` written out, bit for bit the same arithmetic, with `range`, `code` and the read position held in locals and stored back once.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L235)

### `bh_reverse_tree`
{: #bh-reverse-tree}

```burxt
function bh_reverse_tree(mutable r: BhReader, mutable p: [Int], base: Int, bits: Int, data: [u8]) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L273)

### `bh_length`
{: #bh-length}

```burxt
function bh_length(mutable r: BhReader, mutable p: [Int], base: Int, pos_state: Int, data: [u8]) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L286)

### `bh_distance`
{: #bh-distance}

```burxt
function bh_distance(mutable r: BhReader, mutable p: [Int], length_state: Int, data: [u8]) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L296)

### `bh_copy_block`
{: #bh-copy-block}

```burxt
function bh_copy_block(data: [u8], from: Int, end: Int, size: Int, cfg: BhConfig) -> Result<[u8], String>
```

**The `copy` block.** Rebuilds `size` bytes from the range-coded instructions in `data[from .. end]`. Every way the instructions can lie — a copy from before the start, a copy past the declared size, a stream that ends early — is refused by name; nothing is trusted.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L313)

### `bh_copy_run`
{: #bh-copy-run}

```burxt
function bh_copy_run(mutable st: BhCopy, mutable r: BhReader, data: [u8], size: Int, cfg: BhConfig) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L382)

### `bh_new_enc`
{: #bh-new-enc}

```burxt
pure function bh_new_enc() -> BhEnc
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L561)

### `bh_shift_low`
{: #bh-shift-low}

```burxt
function bh_shift_low(mutable w: BhEnc, mutable out: [u8]) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L566)

### `bh_put_bit`
{: #bh-put-bit}

```burxt
function bh_put_bit(mutable w: BhEnc, mutable out: [u8], mutable p: [Int], at: Int, bit: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L582)

### `bh_put_direct`
{: #bh-put-direct}

```burxt
function bh_put_direct(mutable w: BhEnc, mutable out: [u8], value: Int, count: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L600)

### `bh_put_tree`
{: #bh-put-tree}

```burxt
function bh_put_tree(mutable w: BhEnc, mutable out: [u8], mutable p: [Int], base: Int, bits: Int, value: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L616)

### `bh_put_reverse_tree`
{: #bh-put-reverse-tree}

```burxt
function bh_put_reverse_tree(mutable w: BhEnc, mutable out: [u8], mutable p: [Int], base: Int, bits: Int, value: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L628)

### `bh_put_length`
{: #bh-put-length}

```burxt
function bh_put_length(mutable w: BhEnc, mutable out: [u8], mutable p: [Int], base: Int, pos_state: Int, value: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L640)

### `bh_put_distance`
{: #bh-put-distance}

```burxt
function bh_put_distance(mutable w: BhEnc, mutable out: [u8], mutable p: [Int], length_state: Int, d: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L654)

### `bh_literal_base`
{: #bh-literal-base}

```burxt
pure function bh_literal_base(data: [u8], pos: Int, lc: Int, lp: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L670)

### `bh_put_literal`
{: #bh-put-literal}

```burxt
function bh_put_literal(mutable w: BhEnc, mutable out: [u8], mutable p: [Int], data: [u8], lc: Int, lp: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L677)

### `bh_put_token`
{: #bh-put-token}

```burxt
function bh_put_token(mutable w: BhEnc, mutable out: [u8], mutable p: [Int], mutable q: [Int], data: [u8],
```

One instruction, written as the reader will decode it, and the state moved past it.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L710)

### `bh_finish`
{: #bh-finish}

```burxt
function bh_finish(mutable w: BhEnc, mutable out: [u8]) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L775)

### `bh_price_table`
{: #bh-price-table}

```burxt
pure function bh_price_table() -> [Int] allocates
```

In sixteenths of a bit. The table is LZMA's integer construction: squaring a fixed-point number four times reads off four bits of its logarithm, so no float is needed to build it.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L790)

### `bh_price`
{: #bh-price}

```burxt
pure function bh_price(prices: [Int], prob: Int, bit: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L812)

### `bh_tree_price`
{: #bh-tree-price}

```burxt
pure function bh_tree_price(prices: [Int], p: [Int], base: Int, bits: Int, value: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L819)

### `bh_reverse_tree_price`
{: #bh-reverse-tree-price}

```burxt
pure function bh_reverse_tree_price(prices: [Int], p: [Int], base: Int, bits: Int, value: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L832)

### `bh_length_price`
{: #bh-length-price}

```burxt
pure function bh_length_price(prices: [Int], p: [Int], base: Int, pos_state: Int, value: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L845)

### `bh_literal_price`
{: #bh-literal-price}

```burxt
pure function bh_literal_price(prices: [Int], p: [Int], data: [u8], pos: Int, state: Int, rep0: Int, lc: Int, lp: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L856)

### `bh_build_prices`
{: #bh-build-prices}

```burxt
pure function bh_build_prices(prices: [Int], p: [Int], pb: Int) -> BhPrices allocates
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L898)

### `bh_distance_price`
{: #bh-distance-price}

```burxt
pure function bh_distance_price(t: BhPrices, d: Int, length: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L953)

### `bh_hash`
{: #bh-hash}

```burxt
pure function bh_hash(data: [u8], at: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L973)

### `bh_new_finder`
{: #bh-new-finder}

```burxt
pure function bh_new_finder(count: Int) -> BhFinder allocates
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L977)

### `bh_enter`
{: #bh-enter}

```burxt
function bh_enter(mutable f: BhFinder, data: [u8], to: Int) -> Int
```

Enters every position before `to` into the chains.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L994)

### `bh_matches`
{: #bh-matches}

```burxt
function bh_matches(f: BhFinder, data: [u8], at: Int, chain: Int, nice: Int, mutable found: [Int]) -> Int
```

The copies that start at `at`, as pairs into `found` — length, then 0-based distance — each longer than the one before and the nearest that reaches its length. At most `chain` candidates.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1009)

### `bh_match_length`
{: #bh-match-length}

```burxt
pure function bh_match_length(data: [u8], at: Int, d: Int, room: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1044)

### `bh_literal_cost`
{: #bh-literal-cost}

```burxt
pure function bh_literal_cost(prices: [Int], p: [Int], q: [Int], tables: BhTables, data: [u8], pos: Int, state: Int, rep0: Int,
```

What one literal at `pos` costs, the is-a-literal flag included, in the state and with the last distance a path would have there.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1076)

### `bh_compress_copy`
{: #bh-compress-copy}

```burxt
function bh_compress_copy(data: [u8], chain: Int, nice: Int, cfg: BhConfig) -> [u8]
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1086)

### `bh_put_varint`
{: #bh-put-varint}

```burxt
function bh_put_varint(mutable out: [u8], value: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1407)

### `bh_get_varint`
{: #bh-get-varint}

```burxt
function bh_get_varint(mutable c: BhCursor, file: [u8]) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1427)

### `bh_get_byte`
{: #bh-get-byte}

```burxt
function bh_get_byte(mutable c: BhCursor, file: [u8]) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1446)

### `bh_assemble`
{: #bh-assemble}

```burxt
function bh_assemble(mode: Int, size: Int, block: Int, params: [Int], stream: [u8], data: [u8]) -> [u8]
```

A whole file around one recipe of one node.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1457)

### `blackhole_pack`
{: #blackhole-pack}

```burxt
function blackhole_pack(data: [u8], mode: Int) -> [u8]
```

**Packs `data` losslessly.** A WebAssembly module is also tried through the tagged join, and the smaller kept. `mode` is BH_FAST, BH_DENSE, or BH_MAX — the predict block with its parameters searched for this file, or dense if that is smaller; it decodes far more slowly, and a predict file is opened by `blackhole_unpack_any`, not by the small decoder. The result is never larger than the bytes stored as they are plus the header, and it is decoded with the real decoder before it is returned: a file this function writes is a file the decoder has already reproduced.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1499)

### `bh_pack_tuned`
{: #bh-pack-tuned}

```burxt
function bh_pack_tuned(data: [u8], mode: Int, chain: Int, nice: Int, cfg: BhConfig) -> [u8]
```

The same, with every knob in the caller's hands: how many candidates a search walks, the length past which a copy is taken without weighing, and the copy model's three context sizes.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1523)

### `bh_small_node`
{: #bh-small-node}

```burxt
function bh_small_node(input: [u8], lo: Int, hi: Int, size: Int, block: Int, cfg: BhConfig) -> Result<[u8], String>
```

One node of the small decoder, from `input[lo .. hi]`.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1553)

### `blackhole_unpack`
{: #blackhole-unpack}

```burxt
function blackhole_unpack(file: [u8], memory_limit: Int) -> Result<[u8], String>
```

**The check, before any decoding**, and then the decoding. `memory_limit` is in real bytes: what the caller will let this decode spend. A file is refused, with the rule it broke named, if it is not a Black Hole file, if its recipe refers forwards or to a block or parameter this decoder does not know, if what it declares does not add up, or if what it declares exceeds the limit — all before a single output byte is made. A block that would write past its declared size is refused the moment it tries.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1575)

### `bh_read_recipe`
{: #bh-read-recipe}

```burxt
function bh_read_recipe(file: [u8], memory_limit: Int) -> Result<BhRecipe, String>
```

The recipe check of `blackhole_unpack_any`: every rule of the small decoder's, and the predict and join blocks besides. Kept apart so a page's decoder never contains them; the tests hold the two to the same refusals on the files both read.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1758)

### `blackhole_unpack_any`
{: #blackhole-unpack-any}

```burxt
function blackhole_unpack_any(file: [u8], memory_limit: Int) -> Result<[u8], String>
```

**Opens any Black Hole file: every mode and every block**, for native tools. The same checks as `blackhole_unpack`, before a byte is made, and the same answer for every file both can open. This one also opens max files (the predict block) and segmented files (the join block), and opens a file's independent segments at once with `parallel` — the answer is the same on any number of cores. It is large: a page should ship `blackhole_unpack`, which these blocks never reach.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1972)

### `bh_open_recipe`
{: #bh-open-recipe}

```burxt
pure function bh_open_recipe(file: [u8], recipe: BhRecipe) -> Result<[u8], String>
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L1979)

### `bh_open_node`
{: #bh-open-node}

```burxt
pure function bh_open_node(input: [u8], lo: Int, hi: Int, size: Int, block: Int, params: [Int], v: Int) -> Result<[u8], String>
```

One copy or predict node, opened from `input[lo .. hi]`.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2150)

### `bh_open_leaf`
{: #bh-open-leaf}

```burxt
pure function bh_open_leaf(file: [u8], job: BhJob) -> BhLeaf allocates
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2175)

### `bh_gf2_times`
{: #bh-gf2-times}

```burxt
pure function bh_gf2_times(mat: [Int], vec: Int) -> Int
```

**zlib's crc32_combine** (Mark Adler): the CRC-32 of A followed by B, from CRC(A), CRC(B) and the length of B, by applying len(B) zero bytes to CRC(A) as a GF(2) matrix raised by squaring.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2185)

### `bh_gf2_square`
{: #bh-gf2-square}

```burxt
pure function bh_gf2_square(mat: [Int]) -> [Int] allocates
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2197)

### `bh_crc32_combine`
{: #bh-crc32-combine}

```burxt
pure function bh_crc32_combine(crc1: Int, crc2: Int, len2: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2204)

### `bh_literal_model_size`
{: #bh-literal-model-size}

```burxt
pure function bh_literal_model_size(order2_bits: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2262)

### `bh_new_literal_model`
{: #bh-new-literal-model}

```burxt
pure function bh_new_literal_model(order2_bits: Int) -> [Int] allocates
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2266)

### `bh_counter_p`
{: #bh-counter-p}

```burxt
pure function bh_counter_p(v: Int) -> Int
```

A counter holds a 16-bit probability and how often it has been seen: `p * 1024 + n`. A new counter moves fast — the first bit it sees moves it two thirds of the way — and slows as `n` grows to its limit, so a context seen twice is not trusted like one seen a thousand times.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2288)

### `bh_reciprocals`
{: #bh-reciprocals}

```burxt
pure function bh_reciprocals() -> [Int] allocates
```

`recip[n]` is 2^17 / (2n + 3): the step a counter seen `n` times takes, read from a table so a bit costs no division.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2294)

### `bh_counter_next`
{: #bh-counter-next}

```burxt
pure function bh_counter_next(v: Int, bit: Int, limit: Int, recip: [Int]) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2304)

### `bh_squash_points`
{: #bh-squash-points}

```burxt
pure function bh_squash_points() -> [Int] allocates
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2314)

### `bh_squash`
{: #bh-squash}

```burxt
pure function bh_squash(points: [Int], d: Int) -> Int
```

1 / (1 + e^(-d/256)), as a 12-bit probability.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2320)

### `bh_stretch_table`
{: #bh-stretch-table}

```burxt
pure function bh_stretch_table(points: [Int]) -> [Int] allocates
```

The inverse, as a table over every 12-bit probability.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2330)

### `bh_lit_context`
{: #bh-lit-context}

```burxt
pure function bh_lit_context(out: [u8], pos: Int, rep0: Int, state: Int, order2_bits: Int) -> BhLitContext
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2358)

### `bh_lit_slots`
{: #bh-lit-slots}

```burxt
pure function bh_lit_slots(q: [Int], stretch: [Int], points: [Int], x: BhLitContext, symbol: Int,
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2385)

### `bh_lit_learn`
{: #bh-lit-learn}

```burxt
function bh_lit_learn(mutable q: [Int], stretch: [Int], recip: [Int], s: BhLitSlots, bit: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2412)

### `bh_bit_at`
{: #bh-bit-at}

```burxt
function bh_bit_at(mutable r: BhReader, p1: Int, data: [u8]) -> Int
```

A bit at a probability the coder does not own: `p1` is the chance it is 1, in 12 bits.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2429)

### `bh_put_bit_at`
{: #bh-put-bit-at}

```burxt
function bh_put_bit_at(mutable w: BhEnc, mutable out: [u8], p1: Int, bit: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2449)

### `bh_get_mixed_literal`
{: #bh-get-mixed-literal}

```burxt
function bh_get_mixed_literal(mutable r: BhReader, mutable q: [Int], t: BhTables,
```

The reader's copy of `bh_lit_slots` and `bh_lit_learn`, written out inline: the page waits on this loop, and building a `BhLitSlots` object for every bit costs it time the writer can afford. The writer keeps the shared functions; the round-trip tests hold the two to the same arithmetic.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2467)

### `bh_put_mixed_literal`
{: #bh-put-mixed-literal}

```burxt
function bh_put_mixed_literal(mutable w: BhEnc, mutable out: [u8], mutable q: [Int], stretch: [Int], points: [Int],
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2523)

### `bh_mixed_literal_price`
{: #bh-mixed-literal-price}

```burxt
pure function bh_mixed_literal_price(prices: [Int], q: [Int], stretch: [Int], points: [Int],
```

What the mixed model would charge for `byte`, in sixteenths of a bit, moving nothing.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2543)

### `bh_cm_count`
{: #bh-cm-count}

```burxt
pure function bh_cm_count(mask: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2599)

### `bh_cm_inputs`
{: #bh-cm-inputs}

```burxt
pure function bh_cm_inputs(mask: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2609)

### `bh_predict_cells`
{: #bh-predict-cells}

```burxt
pure function bh_predict_cells(prm: BhCmParams) -> Int
```

Every cell the block holds besides its input and output, so the recipe check can charge for it.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2614)

### `bh_cm_params_ok`
{: #bh-cm-params-ok}

```burxt
pure function bh_cm_params_ok(prm: BhCmParams) -> Bool
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2625)

### `bh_mix32`
{: #bh-mix32}

```burxt
pure function bh_mix32(x: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2632)

### `bh_hc`
{: #bh-hc}

```burxt
pure function bh_hc(h: Int, v: Int) -> Int
```

A context hash with one more value folded in. Every product stays below 2^63.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2638)

### `bh_is_word`
{: #bh-is-word}

```burxt
pure function bh_is_word(c: Int, code: Bool) -> Bool
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2642)

### `bh_char_class`
{: #bh-char-class}

```burxt
pure function bh_char_class(c: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2648)

### `bh_recip_long`
{: #bh-recip-long}

```burxt
pure function bh_recip_long() -> [Int] allocates
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2659)

### `bh_cm_code`
{: #bh-cm-code}

```burxt
pure function bh_cm_code(encode: Bool, src: [u8], from: Int, end: Int, size: Int, prm: BhCmParams) -> Result<[u8], String>
```

**The predict block**, both directions. Encoding, `src` is the data and the answer is the coded stream; decoding, `src[from .. end]` is the coded stream and the answer is `size` bytes.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L2671)

### `bh_cm_from`
{: #bh-cm-from}

```burxt
pure function bh_cm_from(v: [Int], at: Int) -> BhCmParams
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L3095)

### `bh_cm_list`
{: #bh-cm-list}

```burxt
pure function bh_cm_list(prm: BhCmParams) -> [Int] allocates
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L3100)

### `bh_pack_predict`
{: #bh-pack-predict}

```burxt
function bh_pack_predict(data: [u8], prm: BhCmParams) -> [u8]
```

The predict block alone, with the caller's parameters, decoded and compared before it is returned; the stored bytes if anything disagrees or it is not smaller.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L3106)

### `bh_cm_table_bits`
{: #bh-cm-table-bits}

```burxt
pure function bh_cm_table_bits(n: Int) -> Int
```

The table size for `n` bytes: room for every context of every byte, up to 2^24 cells.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L3139)

### `bh_cm_default`
{: #bh-cm-default}

```burxt
pure function bh_cm_default(n: Int) -> BhCmParams
```

The parameters measured best across the tuning corpus (Blood's text and Burxt's own library).

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L3149)

### `bh_cm_size`
{: #bh-cm-size}

```burxt
pure function bh_cm_size(sample: [u8], prm: BhCmParams) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L3154)

### `bh_cm_choose`
{: #bh-cm-choose}

```burxt
pure function bh_cm_choose(data: [u8], effort: Int) -> BhCmParams
```

**The future tunes the past.** The decoder learns as it goes and cannot know what is coming; the encoder has the whole file. So the encoder tries the parameters on (a sample of) this file — one sweep of coordinate descent from the default, keeping each change that makes it smaller — and writes the winner into the recipe. The decoder obeys; nothing it does depends on the search. `effort` 0 takes the default; each further step is one more sweep.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L3166)

### `bh_pack_max`
{: #bh-pack-max}

```burxt
function bh_pack_max(data: [u8], effort: Int) -> [u8]
```

**The densest mode.** The predict block with parameters searched for this file, against the copy block's dense coding; whichever is smaller, each already decoded and compared.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L3220)

### `bh_copy_decode`
{: #bh-copy-decode}

```burxt
pure function bh_copy_decode(data: [u8], from: Int, end: Int, size: Int, cfg: BhConfig) -> Result<[u8], String>
```

**The copy block's decoder for native tools, as one pure function.** `bh_copy_block` and `bh_copy_run` decode the same streams for a page; this one is what `blackhole_unpack_any` runs, because `parallel` accepts only a `pure` function, and a pure function cannot take the coder as a `mutable` object. So the coder lives in locals and every binary decision is written out where it is made — natively that is also 15-22% faster (measured 2026-12-29). It is NOT used for a page: a browser optimises one long function late, and the small decoder's short helpers early, so in V8 this one is slower on a first load. Every site is the same decision (`bh_put_bit` is the writer):

```burxt
 bound = (range >> 11) * p[slot]
 if code < bound { range = bound; p[slot] += (2048 - p[slot]) >> 5; bit = 0 }
 else { code -= bound; range -= bound; p[slot] -= p[slot] >> 5; bit = 1 }
 if range < 2^24 { range <<= 8; code = (code << 8) + next byte }
```

The two decoders are held to one answer by `lib/blackhole.bx`'s two entry points agreeing on every fast and dense file (the round-trip tests open each file with both).

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L3246)

### `bh_piece_rate`
{: #bh-piece-rate}

```burxt
pure function bh_piece_rate(kind: Int) -> Int
```

Measured decode cost of each piece kind, in nanoseconds per output byte (native, 2026-12-29).

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L3808)

### `bh_pack_piece`
{: #bh-pack-piece}

```burxt
function bh_pack_piece(seg: [u8], kind: Int) -> BhPiece
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L3822)

### `bh_piece_cells`
{: #bh-piece-cells}

```burxt
pure function bh_piece_cells(piece: BhPiece) -> Int
```

The cells one piece's block holds while it decodes.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L3839)

### `bh_assemble_join`
{: #bh-assemble-join}

```burxt
function bh_assemble_join(mode: Int, data: [u8], pieces: [BhPiece]) -> [u8]
```

Pieces as leaves reading stored streams 0..k-1, and one join node reading their outputs k..2k-1.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L3848)

### `bh_pack_segments`
{: #bh-pack-segments}

```burxt
function bh_pack_segments(data: [u8], segment: Int, kinds: Int, lambda: Int) -> [u8]
```

**Packs `data` as segments of `segment` bytes** (at most 63 of them), each in the kind among `kinds` (a bit set of BH_PIECE_*) that is cheapest at `lambda` bytes per millisecond. Decoded and compared before it is returned, like every other packer here.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L3893)

### `bh_join_tags`
{: #bh-join-tags}

```burxt
pure function bh_join_tags(input: [u8], lo: Int, hi: Int, size: Int) -> Result<[u8], String>
```

Opens a tagged join from `input[lo .. hi]` to exactly `size` bytes. The chains are decoded once, into `tok_k` and `tok_c` — the table's, then the opening chain — so following a default chain is a walk over two short arrays; an escaped chain is decoded onto their end and taken off again.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L3981)

### `bh_tag_input`
{: #bh-tag-input}

```burxt
function bh_tag_input(data: [u8], cls: [u8], m: Int) -> [u8]
```

**The input of a tagged join, from each byte's class**: 255 for a literal, otherwise its region (0 to `m` - 1; region 0 is the tags, so a byte of class 0 is written among them). Each literal's following bytes become its chain; the default chain of each literal value is the one most of its occurrences have (a majority vote; any other choice is still correct, only longer). A region is counted in fields when every run of it ends a field. Empty when every byte value is a literal and no escape is free.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L4148)

### `bh_same_chain`
{: #bh-same-chain}

```burxt
pure function bh_same_chain(unit_at: [Int], run_k: [Int], run_c: [Int], a: Int, b: Int) -> Bool
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L4273)

### `bh_put_chain`
{: #bh-put-chain}

```burxt
function bh_put_chain(mutable out: [u8], unit_at: [Int], run_k: [Int], run_c: [Int], u: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L4290)

### `bh_wasm_kinds`
{: #bh-wasm-kinds}

```burxt
pure function bh_wasm_kinds() -> [Int] allocates
```

What each opcode carries: 0 nothing; 1 a block type; 2 a branch depth; 3 a branch table; 4 a function index (kept with the opcodes); 5 call_indirect's two indices; 6 a local; 7 a global (kept with the opcodes); 8 a memory argument; 9 one byte; 10 an i32; 11 an i64; 12 four bytes; 13 eight bytes; 14 select's type list; 15 the 0xFC prefix; -1 an opcode the parser does not know, so it gives up.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L4333)

### `bh_wasm_region_of`
{: #bh-wasm-region-of}

```burxt
pure function bh_wasm_region_of(kind: Int) -> Int
```

The region each operand kind goes to: 0 (after the opcode, among the literals) for function and global indices, otherwise one region per kind of operand.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L4348)

### `bh_leb_length`
{: #bh-leb-length}

```burxt
pure function bh_leb_length(data: [u8], at: Int, end: Int) -> Int
```

How many bytes the LEB128 at `data[at]` occupies, or 0 if it runs past `end` or past ten bytes.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L4362)

### `bh_leb_value`
{: #bh-leb-value}

```burxt
pure function bh_leb_value(data: [u8], at: Int, length: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L4373)

### `bh_wasm_operand`
{: #bh-wasm-operand}

```burxt
pure function bh_wasm_operand(kind: Int, data: [u8], at: Int, end: Int) -> Int
```

How many operand bytes follow an opcode of this kind at `data[at]`, or -1 if they run past `end`. After the 0xFC prefix the kind is 16 plus the sub-opcode: the saturating truncations (0-7) carry nothing, and the bulk memory operations (8-11) their indices; any other is -1, a table or SIMD operation the parser does not read.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L4388)

### `bh_wasm_classes`
{: #bh-wasm-classes}

```burxt
pure function bh_wasm_classes(data: [u8]) -> [u8]
```

**The parser: every byte of a module given its region**, or an empty array if this is not a module the parser can read (not WebAssembly, an opcode it does not know, a LEB128 longer than it allows, a size that does not add up). Opcodes are the literals; call and global indices and the 0xFC sub-opcode follow them in region 0; everything else goes to the region of its kind.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L4441)

### `bh_pack_wasm`
{: #bh-pack-wasm}

```burxt
function bh_pack_wasm(data: [u8], mode: Int, cfg: BhConfig) -> [u8]
```

**A module packed through the tagged join**, or an empty array if the parser cannot read it or the result does not come back. Two nodes: the copy block opens the join's input, and the join follows its tags.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/blackhole.bx#L4536)


{% endraw %}
