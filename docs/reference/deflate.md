---
layout: doc
title: lib/deflate.bx
section: reference
description: "DEFLATE compression, RFC 1951."
---

{% raw %}

# `lib/deflate.bx`

DEFLATE compression, RFC 1951.

```burxt
use "lib/deflate.bx";
```

## What is in it
{: #what-is-in-it}

| Name | Kind | What it answers |
|---|---|---|
| [`Deflater`](#deflater) | class | The window is 32 KB because RFC 1951 fixes it there: a distance is at most 32,768, so a match further back cannot be exp |
| [`deflate_put_bits`](#deflate-put-bits) | function | `count` bits of `value`, least significant first. Every field RFC 1951 calls a "data element" goes through here: the blo |
| [`deflate_put_code`](#deflate-put-code) | function | A Huffman code, most significant bit first — the opposite order, per §3.1.1. Written a bit at a time rather than by reve |
| [`deflate_flush`](#deflate-flush) | function | Pad the final byte with zeroes. A deflate stream ends on a bit boundary that is rarely a byte boundary, and the padding  |
| [`deflate_put_symbol`](#deflate-put-symbol) | function | RFC 1951 §3.2.6, written out rather than derived. The four ranges are the specification's, and the codes are the canonic |
| [`deflate_fill_tables`](#deflate-fill-tables) | function | Filled by a method rather than declared at the top level, because a top-level `let` is not visible inside a function bod |
| [`deflate_code_lengths`](#deflate-code-lengths) | function | The length of every symbol's code, from how often each occurs: 0 for a symbol that never does. **Optimal under `limit`** |
| [`deflate_canonical_codes`](#deflate-canonical-codes) | function | The canonical code for every symbol, from its length — RFC 1951 §3.2.2, exactly: shorter codes first, and within one len |
| [`deflate_put_length`](#deflate-put-length) | function | A length becomes the largest code whose base does not exceed it, plus the difference in extra bits. Walked from the top  |
| [`deflate_put_distance`](#deflate-put-distance) | function | A distance's code comes from the same shape of table, but its code goes through the fixed DISTANCE tree, which is five b |
| [`deflate_hash`](#deflate-hash) | function | Three bytes into one of 32,768 buckets. Any hash works — a bad one costs speed and never correctness, because every cand |
| [`deflate_start_hash`](#deflate-start-hash) | function | — |
| [`deflate_remember`](#deflate-remember) | function | — |
| [`deflate_into`](#deflate-into) | function | A raw deflate stream — no zlib header, no trailing checksum — which is exactly what a ZIP entry of method 8 holds. `zlib |
| [`deflate_length_slot`](#deflate-length-slot) | function | The slot of a length in the length tables: the largest base not above it. |
| [`deflate_distance_slot`](#deflate-distance-slot) | function | — |
| [`deflate_longest`](#deflate-longest) | function | The longest earlier copy of the bytes at `at`, walking at most `chain` candidates, as `length * 65536 + distance`; 0 whe |
| [`deflate_enter`](#deflate-enter) | function | Enters every position from `from` up to (not including) `to` into the hash chains, so a search at `to` sees exactly the  |
| [`deflate_tokens`](#deflate-tokens) | function | The input as tokens. `chain` caps how many candidates one search walks; `lazy` looks one byte ahead before taking a matc |
| [`deflate_costs`](#deflate-costs) | function | What each symbol costs, in bits, under the codes a token list would get: one table for the literal/length alphabet (286) |
| [`deflate_optimal_tokens`](#deflate-optimal-tokens) | function | **Optimal parsing.** Greedy and lazy matching decide one position at a time; this finds the cheapest sequence of literal |
| [`deflate_run_lengths`](#deflate-run-lengths) | function | A sequence of code lengths as RFC 1951's code-length alphabet (§3.2.7), as pairs: the symbol, then the value of its extr |
| [`deflate_run_extra`](#deflate-run-extra) | function | The extra bits a code-length symbol carries. |
| [`deflate_fixed_lengths`](#deflate-fixed-lengths) | function | The fixed code lengths of §3.2.6, for the literal/length alphabet. |
| [`deflate_write_tokens`](#deflate-write-tokens) | function | Writes the tokens from `from` to `to` with the given codes, then the end-of-block symbol. |
| [`deflate_write_block`](#deflate-write-block) | function | One block: the tokens from `from` to `to`, covering `data[first..last]`, in the smallest form. |
| [`deflate_dense_into`](#deflate-dense-into) | function | **The dense door.** A raw DEFLATE stream, as `deflate_into` writes, smaller: blocks of at most 16,384 tokens, each in it |

## Types
{: #types}

### `Deflater`
{: #deflater}

```burxt
class Deflater
```

The window is 32 KB because RFC 1951 fixes it there: a distance is at most 32,768, so a match further back cannot be expressed. `head` is indexed by a hash of three bytes and holds the most recent position with that hash; `prev` chains backwards from any position to the one before it with the same hash. That is the standard structure and it is what makes matching linear-ish rather than quadratic.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L80)

## Functions
{: #functions}

### `deflate_put_bits`
{: #deflate-put-bits}

```burxt
function deflate_put_bits(mutable state: Deflater, mutable out: [Int], value: Int, count: Int) -> Int
```

`count` bits of `value`, least significant first. Every field RFC 1951 calls a "data element" goes through here: the block header, and every extra-bits field of a length or a distance.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L95)

### `deflate_put_code`
{: #deflate-put-code}

```burxt
function deflate_put_code(mutable state: Deflater, mutable out: [Int], code: Int, count: Int) -> Int
```

A Huffman code, most significant bit first — the opposite order, per §3.1.1. Written a bit at a time rather than by reversing the code, because a reversal helper is a second place for the bit order to be wrong and this loop is obviously the order it says it is.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L115)

### `deflate_flush`
{: #deflate-flush}

```burxt
function deflate_flush(mutable state: Deflater, mutable out: [Int]) -> Int
```

Pad the final byte with zeroes. A deflate stream ends on a bit boundary that is rarely a byte boundary, and the padding is not part of the stream — a reader stops at the end-of-block symbol.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L127)

### `deflate_put_symbol`
{: #deflate-put-symbol}

```burxt
function deflate_put_symbol(mutable state: Deflater, mutable out: [Int], symbol: Int) -> Int
```

RFC 1951 §3.2.6, written out rather than derived. The four ranges are the specification's, and the codes are the canonical ones its table gives:

```burxt
 0..143    8 bits   00110000 .. 10111111    (0x30 + symbol)
 144..255  9 bits   110010000 .. 111111111  (0x190 + symbol - 144)
 256..279  7 bits   0000000 .. 0010111      (symbol - 256)
 280..287  8 bits   11000000 .. 11000111    (0xC0 + symbol - 280)
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L145)

### `deflate_fill_tables`
{: #deflate-fill-tables}

```burxt
function deflate_fill_tables(mutable state: Deflater) -> Int
```

Filled by a method rather than declared at the top level, because a top-level `let` is not visible inside a function body and a `const` holds a scalar. That is a real constraint of the language and the shape it forces — one filler, called once — is fine.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L163)

### `deflate_code_lengths`
{: #deflate-code-lengths}

```burxt
pure function deflate_code_lengths(counts: [Int], limit: Int) -> [Int] allocates
```

The length of every symbol's code, from how often each occurs: 0 for a symbol that never does. **Optimal under `limit`** — DEFLATE allows 15 bits for a literal or distance code and 7 for a code-length code, and a plain Huffman tree over skewed counts goes past both. Package-merge (Larmore and Hirschberg) gives the cheapest code that respects the cap: the symbols are coins, `limit - 1` rounds each pair up the cheapest coins into packages and merge them back with the originals, and a symbol's length is how many of the first `2n - 2` items contain it.

Ties break by symbol number, and a leaf goes before a package of equal weight, so the same counts always give the same lengths — the size tests above this depend on it. One used symbol gets length 1: a code needs at least one bit, and every inflater accepts a one-code table.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L202)

### `deflate_canonical_codes`
{: #deflate-canonical-codes}

```burxt
pure function deflate_canonical_codes(lengths: [Int]) -> [Int] allocates
```

The canonical code for every symbol, from its length — RFC 1951 §3.2.2, exactly: shorter codes first, and within one length in symbol order. A length of 0 gets code 0 and is never written.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L316)

### `deflate_put_length`
{: #deflate-put-length}

```burxt
function deflate_put_length(mutable state: Deflater, mutable out: [Int], length: Int) -> Int
```

A length becomes the largest code whose base does not exceed it, plus the difference in extra bits. Walked from the top so the first match is the right one.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L353)

### `deflate_put_distance`
{: #deflate-put-distance}

```burxt
function deflate_put_distance(mutable state: Deflater, mutable out: [Int], distance: Int) -> Int
```

A distance's code comes from the same shape of table, but its code goes through the fixed DISTANCE tree, which is five bits flat for every code 0..29 — §3.2.6 again, and the one place the two trees differ in a way that is easy to miss.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L371)

### `deflate_hash`
{: #deflate-hash}

```burxt
pure function deflate_hash(data: [Int], at: Int) -> Int
```

Three bytes into one of 32,768 buckets. Any hash works — a bad one costs speed and never correctness, because every candidate is verified byte by byte before it is used.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L390)

### `deflate_start_hash`
{: #deflate-start-hash}

```burxt
function deflate_start_hash(mutable state: Deflater, count: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L397)

### `deflate_remember`
{: #deflate-remember}

```burxt
function deflate_remember(mutable state: Deflater, data: [Int], at: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L411)

### `deflate_into`
{: #deflate-into}

```burxt
function deflate_into(mutable out: [Int], data: [Int]) -> Int
```

A raw deflate stream — no zlib header, no trailing checksum — which is exactly what a ZIP entry of method 8 holds. `zlib.decompress(stream, -15)` reads one of these; a zlib stream would need two header bytes and an adler32 after it, which `lib/zip.bx` deliberately does not want.

**One block for the whole input, BFINAL set immediately.** Multiple blocks exist to let a compressor change strategy partway through a stream it is receiving live; nothing here is streaming, so a second block would be a second thing to get wrong for no gain.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L427)

### `deflate_length_slot`
{: #deflate-length-slot}

```burxt
pure function deflate_length_slot(state: Deflater, length: Int) -> Int
```

The slot of a length in the length tables: the largest base not above it.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L532)

### `deflate_distance_slot`
{: #deflate-distance-slot}

```burxt
pure function deflate_distance_slot(state: Deflater, distance: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L543)

### `deflate_longest`
{: #deflate-longest}

```burxt
pure function deflate_longest(state: Deflater, data: [Int], at: Int, chain: Int) -> Int
```

The longest earlier copy of the bytes at `at`, walking at most `chain` candidates, as `length * 65536 + distance`; 0 when there is none of at least three bytes.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L556)

### `deflate_enter`
{: #deflate-enter}

```burxt
function deflate_enter(mutable state: Deflater, data: [Int], from: Int, to: Int) -> Int
```

Enters every position from `from` up to (not including) `to` into the hash chains, so a search at `to` sees exactly the positions before it. Answers `to`, the next position not yet entered.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L604)

### `deflate_tokens`
{: #deflate-tokens}

```burxt
function deflate_tokens(data: [Int], chain: Int, lazy: Bool) -> [Int]
```

The input as tokens. `chain` caps how many candidates one search walks; `lazy` looks one byte ahead before taking a match, and takes the later one when it is longer (zlib's rule at its higher levels), emitting the byte in between as a literal.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L618)

### `deflate_costs`
{: #deflate-costs}

```burxt
pure function deflate_costs(state: Deflater, tokens: [Int]) -> [Int] allocates
```

What each symbol costs, in bits, under the codes a token list would get: one table for the literal/length alphabet (286) and one for distances (30), from the whole list's counts. A symbol the list never used gets 15 bits, the most a code can take, so the search may still choose it.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L657)

### `deflate_optimal_tokens`
{: #deflate-optimal-tokens}

```burxt
function deflate_optimal_tokens(data: [Int], chain: Int, rounds: Int) -> [Int]
```

**Optimal parsing.** Greedy and lazy matching decide one position at a time; this finds the cheapest sequence of literals and matches for the whole input under a bit-cost model, by dynamic programming over positions (Zopfli's approach, kept to DEFLATE's own format). For every position the chain search records, for each match length, the nearest distance that reaches it; every length 3..longest is then a way forward, at its cost. The model starts from the lazy tokens and is rebuilt from each round's result, `rounds` times.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L697)

### `deflate_run_lengths`
{: #deflate-run-lengths}

```burxt
pure function deflate_run_lengths(lengths: [Int]) -> [Int] allocates
```

A sequence of code lengths as RFC 1951's code-length alphabet (§3.2.7), as pairs: the symbol, then the value of its extra bits. 16 repeats the previous length 3..6 times, 17 writes 3..10 zeros, 18 writes 11..138 zeros.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L825)

### `deflate_run_extra`
{: #deflate-run-extra}

```burxt
pure function deflate_run_extra(symbol: Int) -> Int
```

The extra bits a code-length symbol carries.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L872)

### `deflate_fixed_lengths`
{: #deflate-fixed-lengths}

```burxt
pure function deflate_fixed_lengths() -> [Int] allocates
```

The fixed code lengths of §3.2.6, for the literal/length alphabet.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L880)

### `deflate_write_tokens`
{: #deflate-write-tokens}

```burxt
function deflate_write_tokens(mutable state: Deflater, mutable out: [Int], tokens: [Int], from: Int, to: Int,
```

Writes the tokens from `from` to `to` with the given codes, then the end-of-block symbol.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L899)

### `deflate_write_block`
{: #deflate-write-block}

```burxt
function deflate_write_block(mutable state: Deflater, mutable out: [Int], tokens: [Int], from: Int, to: Int,
```

One block: the tokens from `from` to `to`, covering `data[first..last]`, in the smallest form.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L927)

### `deflate_dense_into`
{: #deflate-dense-into}

```burxt
function deflate_dense_into(mutable out: [Int], data: [Int]) -> Int
```

**The dense door.** A raw DEFLATE stream, as `deflate_into` writes, smaller: blocks of at most 16,384 tokens, each in its cheapest form. Answers the length of `out`.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/deflate.bx#L1073)


{% endraw %}
