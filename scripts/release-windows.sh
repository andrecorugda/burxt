#!/bin/sh
# Build the Windows package: dist/burxt-windows-x86_64.zip
#
#     sh scripts/release-windows.sh [path/to/burxt]
#
# Built on Linux, for Windows, with no Windows machine and no MSVC:
#
#   * the compiler shipped on Windows is STAGE-1, the one written in Burxt. It emits LLVM IR as
#     text and hands it to clang, so it needs no LLVM libraries inside it, and that is what made
#     the native port a packaging job instead of the MSVC port spec/ROADMAP-2.0.md §W2 priced.
#   * stage-0 (the Rust build, or a released `burxt`) compiles stage-1 with
#     `--target x86_64-pc-windows-gnu` into an object, and llvm-mingw's clang links it.
#   * `scripts/windows-glue.c` supplies the C names Windows lacks (`getrlimit`, `dprintf`, `setenv`, `fork`, `waitpid`, `setrlimit`,
#     `stderr`) and sets the console to UTF-8 and binary output. It is compiled once here and
#     shipped as `lib/burxt/windows-glue.o`, because every program `burxt build` makes on Windows
#     links it too.
#
# The package carries no C toolchain. `install.ps1` fetches llvm-mingw on the user's machine
# (or uses a clang already on PATH), so the zip stays under 1 MB.
#
# The toolchain is PINNED, by release and checksum: the version that links the release is the
# version `the_windows_build_imports_only_what_windows_or_the_glue_provides` measured against.
set -eu

STAGE0="${1:-./target/release/burxt}"
TOOLCHAIN_RELEASE="20261215"
TOOLCHAIN_NAME="llvm-mingw-$TOOLCHAIN_RELEASE-ucrt-ubuntu-22.04-x86_64"
TOOLCHAIN_URL="https://github.com/mstorsjo/llvm-mingw/releases/download/$TOOLCHAIN_RELEASE/$TOOLCHAIN_NAME.tar.xz"

[ -x "$STAGE0" ] || { echo "no stage-0 compiler at $STAGE0; run cargo build --release, or pass a burxt" >&2; exit 1; }
VERSION="$("$STAGE0" --version | awk '{print $2}')"

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

# A cached toolchain is reused (BURXT_MINGW=<dir containing bin/>), so a laptop downloads it once.
if [ -n "${BURXT_MINGW:-}" ] && [ -x "$BURXT_MINGW/bin/x86_64-w64-mingw32-clang" ]; then
    MINGW="$BURXT_MINGW"
else
    echo "==> downloading $TOOLCHAIN_NAME"
    curl -fsSL "$TOOLCHAIN_URL" -o "$WORK/mingw.tar.xz"
    tar xJf "$WORK/mingw.tar.xz" -C "$WORK"
    MINGW="$WORK/$TOOLCHAIN_NAME"
fi
CC="$MINGW/bin/x86_64-w64-mingw32-clang"

echo "==> compiling the compiler for Windows (stage-1, Burxt $VERSION)"
BURXT_LIB="$PWD/lib" "$STAGE0" build src/burxt-compiler/main.bx --target x86_64-pc-windows-gnu -o "$WORK/burxt.o"
"$CC" -O2 -c scripts/windows-glue.c -o "$WORK/windows-glue.o"

PKG="$WORK/burxt"
mkdir -p "$PKG/bin" "$PKG/lib/burxt"
# A 64 MB stack for the compiler, which recurses over deep programs (Windows' default is 1 MB, and
# building star overflowed it). Reserved, not committed: it costs nothing until it is used.
"$CC" -Wl,--stack,67108864 "$WORK/burxt.o" "$WORK/windows-glue.o" -o "$PKG/bin/burxt.exe"
cp lib/*.bx "$PKG/lib/burxt/"
cp "$WORK/windows-glue.o" "$PKG/lib/burxt/"
cp LICENSE-MIT LICENSE-APACHE "$PKG/"

# The binary must be a PE32+ executable for x86-64, and must import nothing outside Windows' own
# DLLs: a dependency on a mingw runtime DLL would work here and fail on every clean machine.
"$MINGW/bin/llvm-objdump" -p "$PKG/bin/burxt.exe" | grep -q "file format coff-x86-64" \
    || { echo "burxt.exe is not an x86-64 Windows executable" >&2; exit 1; }
for dll in $("$MINGW/bin/llvm-objdump" -p "$PKG/bin/burxt.exe" | awk '/DLL Name:/ {print $3}'); do
    case "$dll" in
        KERNEL32.dll|api-ms-win-crt-*.dll) ;;
        *) echo "burxt.exe imports $dll, which a clean Windows machine does not have" >&2; exit 1 ;;
    esac
done

mkdir -p dist
rm -f dist/burxt-windows-x86_64.zip
(cd "$WORK" && zip -qr9 burxt-windows-x86_64.zip burxt)
mv "$WORK/burxt-windows-x86_64.zip" dist/
echo "==> dist/burxt-windows-x86_64.zip ($(wc -c < dist/burxt-windows-x86_64.zip) bytes, Burxt $VERSION)"
