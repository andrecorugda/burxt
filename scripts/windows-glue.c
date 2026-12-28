/* Burxt on Windows: the few C library functions a Burxt program uses that Windows does not have. */
#include <stdio.h>
#include <stdarg.h>
#include <io.h>
#include <fcntl.h>
#include <windows.h>

struct burxt_rlimit { unsigned long long cur, max; };

/* The main thread's stack: 1 MB unless the linker was told otherwise. */
int getrlimit(int resource, struct burxt_rlimit *l) {
    (void)resource;
    l->cur = 1u << 20;
    l->max = 1u << 20;
    return 0;
}

/* POSIX dprintf on descriptors 1 and 2, the only two a Burxt program writes to. */
int dprintf(int fd, const char *format, ...) {
    va_list args;
    va_start(args, format);
    int n = vfprintf(fd == 2 ? __acrt_iob_func(2) : __acrt_iob_func(1), format, args);
    va_end(args);
    return n;
}

/* Objects from the Rust-written compiler refer to a global `stderr`. */
#undef stderr
FILE *stderr;

__attribute__((constructor)) static void burxt_windows_start(void) {
    stderr = __acrt_iob_func(2);
    /* Burxt strings are UTF-8. A console left on its old code page (437, 850...) shows
       "—" as "ΓÇö"; switch this console to UTF-8 so it shows what the program printed. */
    SetConsoleOutputCP(CP_UTF8);
    /* Bytes out exactly as written, as on every other platform: no \n to \r\n. */
    _setmode(1, _O_BINARY);
    _setmode(2, _O_BINARY);
}
