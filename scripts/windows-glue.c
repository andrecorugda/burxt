/* Burxt on Windows: the few C library functions a Burxt program uses that Windows does not have. */
/* Windows 8 or later, for GetCurrentThreadStackLimits. Burxt supports Windows 10 and 11. */
#define _WIN32_WINNT 0x0602
#include <stdio.h>
#include <stdarg.h>
#include <io.h>
#include <fcntl.h>
#include <windows.h>

struct burxt_rlimit { unsigned long long cur, max; };

/* The stack this thread really has, which is what the runtime's stack guard is sized from. It was
   a fixed 1 MB, Windows' default, and building star overflowed it inside the compiler. The linker
   now reserves 8 MB for every program (Linux's default) and 64 MB for burxt.exe, and this reports
   whichever it is rather than assuming. */
int getrlimit(int resource, struct burxt_rlimit *l) {
    ULONG_PTR low = 0, high = 0;
    (void)resource;
    GetCurrentThreadStackLimits(&low, &high);
    l->cur = (unsigned long long)(high - low);
    l->max = l->cur;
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
