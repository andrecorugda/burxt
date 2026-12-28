#!/bin/sh
# Install Burxt on Linux or macOS, with everything it needs:
#
#     curl -fsSL https://burxt-lang.org/install.sh | sh
#
# What it does, in order:
#   1. works out your system (Linux or macOS, Intel/AMD or ARM) and the latest release
#   2. downloads that release, checks it against the release's SHA256SUMS, and installs the
#      compiler and its standard library into ~/.local (no sudo), or /usr/local with --all-users
#   3. installs what is missing: a C compiler (`burxt build` and `burxt run` link with it), git
#      (for `burxt fetch` and packages such as star), and on a minimal Linux the shared libraries
#      the binary needs. This uses your package manager, so it may ask for your password.
#      On macOS the C compiler comes from Apple's command line tools, which open their own window.
#   4. puts Burxt on your PATH, makes ~/burxt-start/hello.bx, and runs it as a check
#
# Run it again to update. Options, after `sh -s --` when piping:
#     curl -fsSL https://burxt-lang.org/install.sh | sh -s -- --all-users
#   --all-users       install for everyone on this machine, into /usr/local (uses sudo)
#   --prefix DIR      install into DIR/bin and DIR/lib/burxt instead
#   --version X.Y.Z   a particular release instead of the latest
#   --tarball FILE    install from a release tarball you already have (no download, no checksum)
#   --no-deps         install nothing but Burxt itself
#   --uninstall       remove Burxt (the binary, its library, and the PATH line this script added)

set -eu

REPO="andrecorugda/burxt"
PREFIX="$HOME/.local"
VERSION=""
TARBALL=""
ALL_USERS=0
NO_DEPS=0
UNINSTALL=0
MARK="# added by the Burxt installer"

say()  { printf '\033[36m==>\033[0m %s\n' "$*"; }
fail() { printf '\033[31merror:\033[0m %s\n' "$*" >&2; exit 1; }
have() { command -v "$1" >/dev/null 2>&1; }

while [ $# -gt 0 ]; do
    case "$1" in
        --all-users) ALL_USERS=1; PREFIX="/usr/local" ;;
        --prefix)    [ $# -ge 2 ] || fail "--prefix needs a folder"; PREFIX="$2"; shift ;;
        --version)   [ $# -ge 2 ] || fail "--version needs a number, such as 1.10.0"; VERSION="$2"; shift ;;
        --tarball)   [ $# -ge 2 ] || fail "--tarball needs a file"; TARBALL="$2"; shift ;;
        --no-deps)   NO_DEPS=1 ;;
        --uninstall) UNINSTALL=1 ;;
        -h|--help)   sed -n '2,25p' "$0" 2>/dev/null || true; exit 0 ;;
        *)           fail "unknown option: $1 (try --help)" ;;
    esac
    shift
done

# sudo only where it is needed: never for ~/.local, and not at all when already root.
SUDO=""
if [ "$(id -u)" -ne 0 ] && have sudo; then SUDO="sudo"; fi
as_owner() {
    if [ "$ALL_USERS" -eq 1 ] && [ -n "$SUDO" ]; then $SUDO "$@"; else "$@"; fi
}

# The shell startup files that get the PATH line, for whichever shells exist.
profiles() {
    for f in "$HOME/.bashrc" "$HOME/.zshrc" "$HOME/.profile"; do
        [ -f "$f" ] && echo "$f"
    done
    if [ "$(uname -s)" = "Darwin" ] && [ ! -f "$HOME/.zshrc" ]; then echo "$HOME/.zshrc"; fi
}

if [ "$UNINSTALL" -eq 1 ]; then
    say "Removing Burxt from $PREFIX"
    as_owner rm -rf "$PREFIX/bin/burxt" "$PREFIX/lib/burxt"
    for f in $(profiles); do
        if [ -f "$f" ] && grep -q "$MARK" "$f"; then
            grep -v "$MARK" "$f" > "$f.burxt-tmp" && cat "$f.burxt-tmp" > "$f" && rm -f "$f.burxt-tmp"
            say "Removed the PATH line from $f"
        fi
    done
    printf '\033[32mBurxt is uninstalled.\033[0m Your ~/burxt-start folder was left in place.\n'
    exit 0
fi

# ---- 1. which build -------------------------------------------------------------------------
OS="$(uname -s)"
ARCH="$(uname -m)"
case "$OS" in
    Linux)  os="linux" ;;
    Darwin) os="darwin" ;;
    MINGW*|MSYS*|CYGWIN*) fail "this is Windows: use PowerShell instead:  irm https://burxt-lang.org/install.ps1 | iex" ;;
    *)      fail "Burxt has no build for $OS. The playground needs nothing installed: https://play.burxt-lang.org" ;;
esac
case "$ARCH" in
    x86_64|amd64)  arch="x86_64" ;;
    aarch64|arm64) if [ "$os" = "darwin" ]; then arch="arm64"; else arch="aarch64"; fi ;;
    *)             fail "Burxt has no build for the $ARCH processor yet" ;;
esac

have curl || fail "curl is needed to download Burxt; install it with your package manager"

if [ -n "$TARBALL" ]; then
    [ -f "$TARBALL" ] || fail "no such tarball: $TARBALL"
    VERSION="$(basename "$TARBALL" | sed -n 's/^burxt-\([0-9][0-9.]*\)-.*/\1/p')"
    [ -n "$VERSION" ] || fail "$TARBALL is not named like a release tarball (burxt-X.Y.Z-os-arch.tar.gz)"
elif [ -z "$VERSION" ]; then
    # The releases page redirects /latest to /tag/v<version>; reading the redirect needs no API key.
    latest="$(curl -fsSLI -o /dev/null -w '%{url_effective}' "https://github.com/$REPO/releases/latest")"
    VERSION="${latest##*/v}"
    case "$VERSION" in
        [0-9]*.[0-9]*.[0-9]*) ;;
        *) fail "could not work out the latest release (got '$latest'); try --version 1.10.0" ;;
    esac
fi

# ---- 3a. prerequisites ------------------------------------------------------------------------
# A package manager, and the names it gives the C compiler and the five shared libraries.
pm=""
if   have apt-get; then pm="apt"
elif have dnf;     then pm="dnf"
elif have pacman;  then pm="pacman"
elif have zypper;  then pm="zypper"
elif have apk;     then pm="apk"
fi

install_packages() {
    [ -n "$pm" ] || { echo "    no supported package manager found; please install: $*"; return 0; }
    if [ "$(id -u)" -ne 0 ] && [ -z "$SUDO" ]; then
        echo "    no sudo; please install as root: $*"; return 0
    fi
    say "Installing $* (your package manager may ask for your password)"
    case "$pm" in
        apt)    $SUDO apt-get update -qq && $SUDO apt-get install -y -qq "$@" ;;
        dnf)    $SUDO dnf install -y -q "$@" ;;
        pacman) $SUDO pacman -S --needed --noconfirm "$@" ;;
        zypper) $SUDO zypper --non-interactive install "$@" ;;
        apk)    $SUDO apk add --quiet "$@" ;;
    esac
}

if [ "$NO_DEPS" -eq 0 ]; then
    if [ "$os" = "darwin" ]; then
        if ! xcode-select -p >/dev/null 2>&1; then
            say "Installing Apple's command line tools (the C compiler)"
            xcode-select --install >/dev/null 2>&1 || true
            echo "    A window has opened. Click Install, wait for it to finish, then run this installer again."
            exit 0
        fi
    else
        need=""
        if ! have cc; then
            case "$pm" in
                apt) need="$need build-essential" ;; dnf) need="$need gcc" ;;
                pacman) need="$need base-devel" ;; zypper) need="$need gcc" ;; apk) need="$need build-base" ;;
            esac
        fi
        have git || need="$need git"
        [ -z "$need" ] || install_packages $need
    fi
fi

# ---- 2. download, check, install ----------------------------------------------------------------
NAME="burxt-$VERSION-$os-$arch"
URL="https://github.com/$REPO/releases/download/v$VERSION"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

if [ -n "$TARBALL" ]; then
    say "Using $TARBALL"
    cp "$TARBALL" "$WORK/$NAME.tar.gz"
else
    say "Downloading Burxt $VERSION for $os-$arch"
    curl -fsSL "$URL/$NAME.tar.gz" -o "$WORK/$NAME.tar.gz" || fail "could not download $URL/$NAME.tar.gz"
    curl -fsSL "$URL/SHA256SUMS" -o "$WORK/SHA256SUMS" || fail "could not download the release's SHA256SUMS"
    want="$(grep " $NAME.tar.gz\$" "$WORK/SHA256SUMS" | cut -d' ' -f1)"
    if have sha256sum; then got="$(sha256sum "$WORK/$NAME.tar.gz" | cut -d' ' -f1)"
    else got="$(shasum -a 256 "$WORK/$NAME.tar.gz" | cut -d' ' -f1)"; fi
    [ -n "$want" ] && [ "$want" = "$got" ] || fail "the download does not match SHA256SUMS; nothing was installed"
fi

tar xzf "$WORK/$NAME.tar.gz" -C "$WORK"
say "Installing into $PREFIX"
as_owner mkdir -p "$PREFIX/bin" "$PREFIX/lib/burxt"
as_owner rm -f "$PREFIX/lib/burxt/"*.bx
# Copied beside it, then renamed over it: `burxt update` runs this script FROM the binary being
# replaced, and Linux refuses to write into a running executable ("Text file busy"), while a
# rename is allowed and leaves the running process its old copy until it exits.
as_owner cp "$WORK/$NAME/burxt" "$PREFIX/bin/burxt.new"
as_owner chmod 755 "$PREFIX/bin/burxt.new"
as_owner mv -f "$PREFIX/bin/burxt.new" "$PREFIX/bin/burxt"
as_owner cp "$WORK/$NAME/lib/"*.bx "$PREFIX/lib/burxt/"

# ---- 3b. shared libraries a minimal Linux lacks ---------------------------------------------------
if [ "$os" = "linux" ] && [ "$NO_DEPS" -eq 0 ] && have ldd; then
    missing="$(ldd "$PREFIX/bin/burxt" 2>/dev/null | awk '/not found/ {print $1}')"
    if [ -n "$missing" ]; then
        libs=""
        for m in $missing; do
            case "$pm:$m" in
                apt:libffi.so.8) libs="$libs libffi8" ;;  apt:libtinfo.so.6) libs="$libs libtinfo6" ;;
                apt:libz.so.1) libs="$libs zlib1g" ;;      apt:libzstd.so.1) libs="$libs libzstd1" ;;
                apt:libstdc++.so.6) libs="$libs libstdc++6" ;;
                dnf:libffi.so.8) libs="$libs libffi" ;;    dnf:libtinfo.so.6) libs="$libs ncurses-libs" ;;
                dnf:libz.so.1) libs="$libs zlib" ;;        dnf:libzstd.so.1) libs="$libs libzstd" ;;
                dnf:libstdc++.so.6) libs="$libs libstdc++" ;;
                *) echo "    missing $m; please install the package that provides it" ;;
            esac
        done
        [ -z "$libs" ] || install_packages $libs
    fi
fi

# ---- 4. PATH, a starter program, and a check ------------------------------------------------------
case ":$PATH:" in
    *":$PREFIX/bin:"*) ;;
    *)
        line="export PATH=\"$PREFIX/bin:\$PATH\"  $MARK"
        for f in $(profiles); do
            if ! grep -q "$MARK" "$f" 2>/dev/null; then
                printf '\n%s\n' "$line" >> "$f"
                say "Added Burxt to your PATH in $f"
            fi
        done
        ;;
esac

mkdir -p "$HOME/burxt-start"
[ -f "$HOME/burxt-start/hello.bx" ] || printf 'print("hello from Burxt");\n' > "$HOME/burxt-start/hello.bx"

say "Checking"
"$PREFIX/bin/burxt" --version
said="$(cd "$WORK" && "$PREFIX/bin/burxt" run "$HOME/burxt-start/hello.bx" 2>&1)" || true
if [ "$said" != "hello from Burxt" ]; then
    echo "$said"
    fail "the check failed: 'burxt run' did not print 'hello from Burxt'. Please report this at https://github.com/$REPO/issues"
fi
echo "    $said"

printf '\n\033[32mBurxt is installed.\033[0m\n'
echo "  1. Open a NEW terminal (burxt works from any folder)."
echo "  2. Type:  burxt run ~/burxt-start/hello.bx"
echo "  You should see:  hello from Burxt"
