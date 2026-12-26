---
layout: doc
title: lib/json.bx
section: reference
description: "JSON, parsed and rendered, in ordinary Burxt."
---

{% raw %}

# `lib/json.bx`

JSON, parsed and rendered, in ordinary Burxt.

```burxt
use "lib/json.bx";
```

Nothing here needs a compiler feature. It is the `enum` + `class` mutual recursion from docs/guide/03-types.md and the `Option`/`Result` from lib/, which is the same test `lib/map.bx` passed: if a JSON document had needed a keyword, the type system would not be real.

---- The one position this library takes ------------------------------------------------

**A JSON number is its DIGITS, not a float.**

JSON's own grammar says a number is arbitrary-precision decimal text. Every language then parses it into a `double` on the way in, which is where an exact `19.99` stops being exact — and it is the same abandonment `as scaled` exists to prevent at the C boundary. See spec/1.0/N1-BOUNDARY-EXACTNESS.md: real financial defects live at boundaries, not in arithmetic.

So `Json.Number` holds the digits exactly as they were written, and turning them into a typed value is a separate, checked step that can fail — `json_as_int`, `json_as_money`. Nothing is rounded on the way in, because nothing on the way in knows what rounding you wanted.

And going out, **money crosses as a quoted string**: `json_money($19.99)` renders `"19.99"`, not `19.99`. A JSON number reaches a JavaScript consumer as a double and loses the cent. A string reaches every consumer with all its digits. That costs one `JSON.parse` field being text on the far side, and it is the difference between exact and nearly.

## What is in it
{: #what-is-in-it}

| Name | Kind | What it answers |
|---|---|---|
| [`Json`](#json) | enum | A JSON value. |
| [`Field`](#field) | class | One member of an object. A class rather than a two-payload variant, because a name and a value travelling together is a  |
| [`Reader`](#reader) | class | Where the parser is. A class with `mutable self` methods, because Burxt has no writable parameters — the same constraint |
| [`json_null`](#json-null) | function | — |
| [`json_truth`](#json-truth) | function | — |
| [`json_int`](#json-int) | function | — |
| [`json_money`](#json-money) | function | Money, as a quoted string. See the header: this is the position, and it is deliberate. |
| [`json_text`](#json-text) | function | — |
| [`json_list`](#json-list) | function | — |
| [`json_object`](#json-object) | function | — |
| [`json_field`](#json-field) | function | — |
| [`json_hex_nibble`](#json-hex-nibble) | function | One lowercase hex digit, for the `\u00XX` escapes below. `to_string` for a digit and the letters by arithmetic — `a` is  |
| [`json_escape`](#json-escape) | function | A String with every escape JSON requires, and nothing else. |
| [`json_render`](#json-render) | function | One JSON value as text, with no whitespace. Recursive, because the shape is. |
| [`json_at`](#json-at) | function | A member by name, or None. Linear, like every other lookup in this repository at this scale — an MCP request has single- |
| [`json_as_text`](#json-as-text) | function | — |
| [`json_digits`](#json-digits) | function | The digits of a number, whether it arrived as a JSON number or as a quoted string. |
| [`json_as_int`](#json-as-int) | function | — |
| [`json_as_truth`](#json-as-truth) | function | — |
| [`json_as_money`](#json-as-money) | function | Money, at two places, or None when the digits are not exactly that. |
| [`is_json_digit`](#is-json-digit) | function | — |
| [`json_parse`](#json-parse) | function | One JSON document. Trailing whitespace is allowed; trailing anything else is not, because a second document where one wa |
| [`skip_space`](#skip-space) | method on `Reader` | — |
| [`peek`](#peek) | method on `Reader` | — |
| [`parse_value`](#parse-value) | method on `Reader` | Parse one value at the cursor. Recursive through `parse_list` and `parse_object`. |
| [`word`](#word) | method on `Reader` | Consume `word` if it is at the cursor. Answers whether it was. |
| [`parse_number`](#parse-number) | method on `Reader` | A number, kept as the digits it was written with. Only the SHAPE is checked here — that it is a number at all — because  |
| [`parse_unicode_escape`](#parse-unicode-escape) | method on `Reader` | One `\uXXXX`, with `self.at` sitting on the `u`. Answers the character and leaves `self.at` just past the escape. B9. |
| [`read_four_hex`](#read-four-hex) | method on `Reader` | The four hex digits of a `\uXXXX`, with `self.at` on the `u`. Leaves `self.at` past the digits. |
| [`parse_text`](#parse-text) | method on `Reader` | A quoted string, with the escapes undone. **Linear, for the reason `json_escape` is**: every escape used to copy the who |
| [`parse_list`](#parse-list) | method on `Reader` | — |
| [`parse_object`](#parse-object) | method on `Reader` | — |

## Types
{: #types}

### `Json`
{: #json}

```burxt
enum Json
```

A JSON value.

`List` holds a slice of itself and `Object` a slice of `Field`, which holds a `Json` — the two halves of one recursive shape. A slice is a pointer and a length, so neither is infinitely wide, which is why this works where an enum directly inside an enum does not.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L38)

### `Field`
{: #field}

```burxt
class Field { name: String, value: Json }
```

One member of an object. A class rather than a two-payload variant, because a name and a value travelling together is a thing worth naming — and because a variant may not carry an enum, while a class field may.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L52)

### `Reader`
{: #reader}

```burxt
class Reader { text: String, at: Int }
```

Where the parser is. A class with `mutable self` methods, because Burxt has no writable parameters — the same constraint that made `lib/map.bx` method-based, and the same outcome: the cursor being a value you can name reads better than threading an index through twelve returns.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L351)

## Functions
{: #functions}

### `json_null`
{: #json-null}

```burxt
pure function json_null() -> Json
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L58)

### `json_truth`
{: #json-truth}

```burxt
pure function json_truth(value: Bool) -> Json
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L62)

### `json_int`
{: #json-int}

```burxt
pure function json_int(value: Int) -> Json
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L66)

### `json_money`
{: #json-money}

```burxt
pure function json_money(amount: Decimal<2>) -> Json
```

Money, as a quoted string. See the header: this is the position, and it is deliberate.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L71)

### `json_text`
{: #json-text}

```burxt
pure function json_text(value: String) -> Json
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L75)

### `json_list`
{: #json-list}

```burxt
pure function json_list(values: [Json]) -> Json
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L79)

### `json_object`
{: #json-object}

```burxt
pure function json_object(fields: [Field]) -> Json
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L83)

### `json_field`
{: #json-field}

```burxt
pure function json_field(name: String, value: Json) -> Field
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L87)

### `json_hex_nibble`
{: #json-hex-nibble}

```burxt
pure function json_hex_nibble(n: Int) -> String
```

One lowercase hex digit, for the `\u00XX` escapes below. `to_string` for a digit and the letters by arithmetic — `a` is 97, so 87 + n lands on the right letter for n in 10..15.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L95)

### `json_escape`
{: #json-escape}

```burxt
pure function json_escape(text: String) -> String
```

A String with every escape JSON requires, and nothing else.

**Seven short forms and `\u00XX` for the rest.** RFC 8259 §7 forbids ANY unescaped character below 0x20, and this escaped seven of the thirty-two and passed the others through raw until 2026-08-21 — so `json_render` emitted text that is not JSON, and for a zero byte it emitted a string that never closed. Found by the BMX session against published 1.6.0, when their JavaScript renderer escaped a byte this one did not.

Built in RUNS rather than a byte at a time: `out = out + one_byte` copies the whole String on every byte, which this project has paid for three times — the lexer was quadratic for eleven versions on exactly this shape. Everything from `copied` to here is appended in one slice.

**Runs were not enough, and that cost a public service a worker at 13.7 GB.** The runs went into `out = out + run + escape`, which still copies everything built so far at EVERY escape — and a newline is an escape. A megabyte of program output in 60-byte lines is 17,000 newlines, each copying about half a megabyte that the arena keeps until the region ends: roughly 9 GB to escape 1 MB (measured on comet, 2026-12-26). The pieces now go through `lib/string.bx`'s chunk idiom — small ones gathered into `chunk` and flushed at `STRING_CHUNK`, large runs pushed as they are — and are joined once, so the cost is linear in the output plus a `log` of the piece count.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L121)

### `json_render`
{: #json-render}

```burxt
pure function json_render(value: Json) -> String
```

One JSON value as text, with no whitespace. Recursive, because the shape is.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L187)

### `json_at`
{: #json-at}

```burxt
pure function json_at(value: Json, name: String) -> Option<Json>
```

A member by name, or None. Linear, like every other lookup in this repository at this scale — an MCP request has single-digit field counts, and a map would allocate to save nothing.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L226)

### `json_as_text`
{: #json-as-text}

```burxt
pure function json_as_text(value: Json) -> Option<String>
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L247)

### `json_digits`
{: #json-digits}

```burxt
pure function json_digits(value: Json) -> Option<String>
```

The digits of a number, whether it arrived as a JSON number or as a quoted string.

Both, on purpose: an exact producer sends money as a string (see the header) and a careless one sends it as a number, and a server that reads only one of the two rejects half its callers for a difference that carries no information.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L263)

### `json_as_int`
{: #json-as-int}

```burxt
pure function json_as_int(value: Json) -> Option<Int>
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L274)

### `json_as_truth`
{: #json-as-truth}

```burxt
pure function json_as_truth(value: Json) -> Option<Bool>
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L282)

### `json_as_money`
{: #json-as-money}

```burxt
pure function json_as_money(value: Json) -> Option<Decimal<2>>
```

Money, at two places, or None when the digits are not exactly that.

**It never rounds.** `"19.999"` answers None rather than `20.00`, because a value arriving from outside with more precision than you asked for is a question and not a rounding: the caller sent a third decimal place for a reason, and no default here can know what it was. `1.5` is fine — `1.50` loses nothing — and `1.567` is refused.

The reconstruction is a count of pennies times a penny, which is exact by construction and needs no rounding contract, because that is literally what a scaled decimal already is.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L302)

### `is_json_digit`
{: #is-json-digit}

```burxt
pure function is_json_digit(b: Int) -> Bool
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L454)

### `json_parse`
{: #json-parse}

```burxt
function json_parse(text: String) -> Result<Json, String>
```

One JSON document. Trailing whitespace is allowed; trailing anything else is not, because a second document where one was expected means the caller framed its input wrong and saying so beats parsing half of it.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L690)

## Methods
{: #methods}

### `skip_space`
{: #skip-space}

```burxt
function (mutable self: Reader) skip_space() -> Int
```

Takes `mutable self`, so it changes the value it is called on.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L353)

### `peek`
{: #peek}

```burxt
pure function (self: Reader) peek() -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L360)

### `parse_value`
{: #parse-value}

```burxt
function (mutable self: Reader) parse_value() -> Result<Json, String>
```

Parse one value at the cursor. Recursive through `parse_list` and `parse_object`.

Takes `mutable self`, so it changes the value it is called on.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L368)

### `word`
{: #word}

```burxt
function (mutable self: Reader) word(word: String) -> Bool
```

Consume `word` if it is at the cursor. Answers whether it was.

Takes `mutable self`, so it changes the value it is called on.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L396)

### `parse_number`
{: #parse-number}

```burxt
function (mutable self: Reader) parse_number() -> Result<Json, String>
```

A number, kept as the digits it was written with. Only the SHAPE is checked here — that it is a number at all — because deciding what type it should become is the caller's, and doing it here would be the silent conversion this file exists to avoid.

Takes `mutable self`, so it changes the value it is called on.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L415)

### `parse_unicode_escape`
{: #parse-unicode-escape}

```burxt
function (mutable self: Reader) parse_unicode_escape() -> Result<String, String>
```

One `\uXXXX`, with `self.at` sitting on the `u`. Answers the character and leaves `self.at` just past the escape. B9.

**Surrogate pairs are the reason this is a function rather than four lines inline.** JSON is specified in terms of UTF-16, so every codepoint above U+FFFF is written as TWO escapes — an emoji is `😀`, never one escape. A decoder that treats each `\uXXXX` independently produces two half-characters, and `from_codepoint` refuses those outright (they are surrogates, and encoding one is CESU-8, which this library's own `is_valid_utf8` rejects). So the choice was never "handle pairs or ignore them" — it was "handle pairs or refuse every emoji in real-world JSON".

A lone surrogate, high or low, is an error rather than U+FFFD. Substituting a replacement character is the same silent repair as the `"?"` that `os_byte_as_string` used to make: the caller asked for text and would get text, subtly not the text that was sent.

Takes `mutable self`, so it changes the value it is called on.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L472)

### `read_four_hex`
{: #read-four-hex}

```burxt
function (mutable self: Reader) read_four_hex() -> Result<Int, String>
```

The four hex digits of a `\uXXXX`, with `self.at` on the `u`. Leaves `self.at` past the digits.

Takes `mutable self`, so it changes the value it is called on.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L510)

### `parse_text`
{: #parse-text}

```burxt
function (mutable self: Reader) parse_text() -> Result<String, String>
```

A quoted string, with the escapes undone. **Linear, for the reason `json_escape` is**: every escape used to copy the whole decoded string so far (`out = out + …`), so a megabyte of newline-dense text cost gigabytes to READ as well as to write. Decoded pieces are gathered in `out` and moved to `pieces` past `STRING_CHUNK`; large unescaped runs go to `pieces` directly; one `string_join_chunks` at the closing quote.

Takes `mutable self`, so it changes the value it is called on.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L537)

### `parse_list`
{: #parse-list}

```burxt
function (mutable self: Reader) parse_list() -> Result<Json, String>
```

Takes `mutable self`, so it changes the value it is called on.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L610)

### `parse_object`
{: #parse-object}

```burxt
function (mutable self: Reader) parse_object() -> Result<Json, String>
```

Takes `mutable self`, so it changes the value it is called on.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/json.bx#L641)


{% endraw %}
