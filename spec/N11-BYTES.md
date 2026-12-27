# N11 — `[u8]`: an array that stores bytes as bytes

> Status: **designed and approved by Andre 2026-12-27; DONE in both compilers the same day (§9).** Raised by Black Hole (N10 §15): its
> fast mode decodes comet's page in 23 ms where xz takes 10, and what is left of the gap is the
> representation — every output byte is a 64-bit `Int`, so the decoder writes 8 MB to produce 1 MB.

## 1. The program that needs it

The feature bar (`CONTRIBUTING.md`): *a concrete, required program that cannot be written without
it.* Black Hole's decoder is that program. Measured 2026-12-27 on this machine:

- appending a megabyte to an `[Int]` costs **6 ms** (fresh pages, and growth copies of 8 MB); the
  same writes into a buffer that already has room cost **0.5 ms**;
- a `reserve(xs, n)` builtin would remove the growth copies but not the first touch of 8 MB of new
  pages: about 19 ms, still about 2× xz;
- an array of bytes touches 1 MB, which is what xz touches.

It is not only Black Hole. Every program in the repository that handles a file, an image or a
socket holds bytes as `[Int]`: `lib/deflate.bx`, `inflate.bx`, `zip.bx`, `png.bx`, `hash.bx`,
`http.bx`, the `.vsix` packer. All of them pay 8× in memory today.

## 2. Approaches considered

| | what it is | for | against |
|---|---|---|---|
| **A. `[u8]`, a storage width** (chosen) | an array whose elements are stored in one byte; an element READ is an `Int`; an element WRITTEN is checked to be 0..255 | one integer type in Burxt code, as today; the spelling `u8` already exists (A7, extern signatures) with the same rule, "values convert at the boundary"; the smallest change to the type system | a new runtime check on every write |
| B. A `Byte` scalar type | `Byte` as a type of its own, usable for variables, fields, parameters, with explicit conversions | most general | every expression that touches a byte needs a conversion; every byte API splits in two; a second integer type in ordinary code is exactly what Burxt has refused so far |
| C. An opaque `Bytes` class with builtins | `bytes_get(b, i)`, `bytes_set(b, i, v)` | no type-system change at all | no indexing, no `for`, no literals; a parallel API for everything `[Int]` already does |

A keeps what makes Burxt Burxt: **in code there is one integer type**, and a narrower width exists
only where it is *stored* — the C boundary already, an array element now. The check on a write is
the same kind of refusal as overflow: a value that does not fit is never silently truncated.

## 3. The rules

1. **Where `u8` may be written:** as the element type of a growable array, `[u8]`, and (as
   before) in an `external function` signature. Anywhere else — a `let`, a field, a parameter, a
   return type, a fixed array `[u8; N]`, a type argument — is refused, with advice:
   *"`u8` is a storage width: it exists only as an array element (`[u8]`) or at the C boundary.
   Use Int for the value, and `[u8]` to store many of them in a byte each."*
   (`[u8; N]` is left out of this step; its trigger is a fixed-size buffer a program needs.)
2. **Reading:** `xs[i]` and `for b in xs` give an `Int`, 0..255. Nothing downstream changes.
3. **Writing:** `xs[i] = v`, `push(xs, v)` and the elements of a literal must be 0..255.
   - A constant out of range is refused at compile time: *"300 does not fit a `[u8]` element,
     which holds 0 to 255."*
   - Any other value is checked when it runs, and a value out of range stops the program as
     overflow does: *"burxt runtime error: a [u8] element holds 0 to 255, and this value is 300 —
     take `bit_and(v, 255)` if the low byte is what you mean."*
4. **Literals:** `[1, 2, 3]` is an `[u8]` where the expected type says so
   (`let b: [u8] = [1, 2, 3];`, an argument to a `[u8]` parameter); otherwise `[Int]` as today.
   `[]` likewise.
5. **Everything else an array does, `[u8]` does:** `len`, indexing with the same bounds check,
   `push`, `truncate`, `for`, passing and returning, a class field of type `[u8]`, regions and
   escape rules exactly as for `[Int]` (an `[u8]` is a slice; only its element width differs).
6. **`[u8]` and `[Int]` are different types.** Neither converts to the other implicitly — one
   costs a loop, and Burxt does not hide loops. `lib/array.bx` gains the two loops by name.
7. **Layout:** the same 24-byte header (data, length, capacity); elements one byte each. The IR is
   still the same for every target.

## 4. Builtins and the library in this step

- `c_bytes_at(pointer, n)` and `c_bytes_to(pointer, bytes)` gain `[u8]` forms, chosen by the
  type: `c_bytes_to` by its argument, `c_bytes_at` by the type expected of its result. This is
  what lets a WebAssembly host hand Black Hole its input and take its output with no per-byte
  conversion. *(If choosing by expected type turns out to be new machinery in either compiler,
  the fallback is a second name, `c_u8s_at`, decided at implementation and recorded here.)*
- `file_read_bytes` and `write_bytes` stay `[Int]` in this step: changing them changes every
  program that reads a file. Their `[u8]` forms are the next step's, with the measurement that
  justifies them.
- **Black Hole moves to `[u8]`:** `blackhole_pack(data: [u8], mode) -> [u8]` and
  `blackhole_unpack(file: [u8], limit) -> Result<[u8], String>`. Black Hole shipped hours ago and
  comet is its only user, so its signature changes once, now, rather than carrying an `[Int]` API
  forever. `std/hash.bx` gains `crc32` over `[u8]`.

## 5. Goals, non-goals, anti-goals

- **Goal:** Black Hole's fast mode decodes comet's page within **1.5×** xz natively (today 2.3×),
  and holds 8× less memory doing it. Measured, then recorded in N10.
- **Goal:** both compilers accept and refuse the same programs, byte for byte in their messages;
  the self-hosting fixpoint holds.
- **Non-goal:** `u16`, `i16`, `u32`, `i8` arrays. The same rule extends to them; each waits for a
  program that needs it (audio samples would be the trigger for `[i16]`).
- **Non-goal:** moving the existing byte libraries (`deflate`, `png`, `zip`, `http`) to `[u8]`.
  Each moves when someone measures it; the type is there for them.
- **Anti-goal:** a value that silently changes. A store that does not fit is refused, never
  truncated; that is the whole difference between this and C's `uint8_t`.

## 6. Tests

- `tests/pass/`: reading, writing, push, truncate, for, a field, a literal by expected type,
  `len` of a large `[u8]`; output identical under both compilers.
- `tests/fail/`: `u8` as a `let` type, a field, a parameter, a return type, a type argument and in
  `[u8; 4]`; a constant 256 and -1 into a `[u8]`; an `[u8]` passed where `[Int]` is expected and the
  reverse.
- `tests/panic/`: a computed 300 pushed, and stored by index.
- `tests/runner.rs`: the memory claim, measured (an `[u8]` of 8 MB fits where the same `[Int]`
  does not, under a memory cap), and Black Hole's decode time against xz, gated at 1.5×.

## 7. Calls made after the builder check (each correctable)

1. **A generic `[T]` does not bind `T` to `u8` in this step.** `array_contains(bytes, 7)` on an
   `[u8]` is refused with advice to write the loop or convert; binding `T = u8` would make `T` a
   value of a type that cannot be a value. Trigger for lifting it: a generic over `[T]` that byte
   code genuinely needs, at which point the compiler specialises `[T]` code for byte-wide storage.
2. **The speed gate measures the decode, in-process**, as a browser runs it: `blackhole_unpack`
   on an `[u8]` already in memory, against xz decoding from memory (`lzma.decompress`). The whole
   CLI process is measured too and recorded, not gated — it includes `file_read_bytes`, which stays
   `[Int]` in this step.
3. **Prototype first, in stage 0.** The Rust compiler gets `[u8]`, Black Hole's decoder moves to
   it, and the decode is measured BEFORE stage 1 is touched. If it does not reach 1.5× xz, the
   number goes to Andre with what remains, and stage 1 waits for his call.
4. **The release is 1.10.0**, because `blackhole_pack` and `blackhole_unpack` change signature;
   the README says so. comet moves to it in the same piece of work.

## 8. What is left to the builder

The order of work inside each compiler, the exact LLVM for a checked byte store, and how stage 1
threads the element width through code that today assumes one 8-byte cell per element (that is
where most of the work is: `emit.bx` indexes every slice as `getelementptr i64`).

## 9. As built (2026-12-27)

**Both compilers.** Stage 0: `Type::Width { 8, unsigned }` is legal as a slice element only; a
read zero-extends, every store (`xs[i] = v`, `push`, a literal) goes through
`burxt.checked.byte`, one unsigned compare. Stage 1: the parser reads `[u8]` by its exact shape,
so `[u8; 4]` and every other position keep the refusal; the runtime's array header now counts an
element in BYTES (8 per cell, 1 for `[u8]`), which is the one change every array helper needed.
Messages are the same text in both, except where stage 1's argument-mismatch wording already
differed from stage 0's for every type.

**`c_bytes_at` and `c_bytes_to`** take `[u8]` by the expected type and by the argument, and are one
`memcpy` each. No second name was needed (§4's fallback).

**Black Hole** takes and answers `[u8]`; `crc32_u8` is new in `std/hash.bx`, slicing-by-8 because a
`[u8]` element is guaranteed to index a 256-entry table (0.43-0.65 ms on a megabyte against
1.8-2.0 ms a byte at a time); `std/array.bx` gains `array_u8_from_ints` and `array_ints_from_u8`.
The decoder makes the output's room once, from the declared size (0.8 ms of the remainder).

**The gate, measured on comet's 921,461-byte page module, this machine, in-process:**

| | decode | vs xz |
|---|---|---|
| xz -9e (`lzma.decompress`) | 9.0 ms | 1.0× |
| Black Hole fast, `[Int]` (1.9.1) | 23 ms | 2.5× |
| Black Hole fast, `[u8]` | 15.0 ms | 1.66× |
| + slicing-by-8 CRC and one allocation | **12.7-13.3 ms** | **1.41-1.47×** |
| Black Hole dense, `[u8]` | 44 ms (was 62) | |

Under the 1.5× gate. The `.bh` files are byte-identical before and after: the format did not change.
In WebAssembly under node the decoder is 56,537 bytes and decodes the page in 28-38 ms (was 33-42).
A Black Hole built by stage 1 writes the same file and decodes it correctly; it is slower, as all
stage-1 output is.

**What `[u8]` costs a reader:** nothing new to learn about integers. A byte reads as an `Int`;
storing one that does not fit stops the program with the advice to take `bit_and(v, 255)`.
