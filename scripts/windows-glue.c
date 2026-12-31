/* Burxt on Windows: the C library functions a Burxt program or the standard library uses that
   Windows does not have. */
/* Windows 8 or later, for GetCurrentThreadStackLimits. Burxt supports Windows 10 and 11. */
#define _WIN32_WINNT 0x0602
#include <stdio.h>
#include <stdlib.h>
#include <errno.h>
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

/* POSIX `setenv`, which std/os.bx's `os_set_env` calls. Windows spells it `_putenv_s`; the refusals
   are POSIX's: an empty name or one holding `=` is EINVAL. Without this, a program using std/os.bx
   did not link on Windows at all, whether it called `os_set_env` or not. */
int setenv(const char *name, const char *value, int overwrite) {
    const char *c;
    if (name == NULL || name[0] == 0) { errno = EINVAL; return -1; }
    for (c = name; *c; c++) { if (*c == '=') { errno = EINVAL; return -1; } }
    if (!overwrite && getenv(name) != NULL) { return 0; }
    return _putenv_s(name, value) == 0 ? 0 : -1;
}

/* Windows has no `fork`, no `waitpid` and no `setrlimit`. These answer the failure each one reports
   on a POSIX system that cannot do it, -1 with errno set, and std/os.bx already turns -1 into "it
   did not happen": `os_fork` and `os_wait_for_child` answer a negative number, `os_set_limit` false.
   A program can therefore tell, at run time, that it is on Windows, rather than failing to link. */
int fork(void) { errno = ENOSYS; return -1; }
int waitpid(int pid, int *status, int options) { (void)pid; (void)status; (void)options; errno = ECHILD; return -1; }
int setrlimit(int resource, const void *limit) { (void)resource; (void)limit; errno = ENOSYS; return -1; }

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
    /* And every file this process opens, unless its mode says "t". The runtime's `read_file` and
       std/files.bx open with "r", which on Windows is TEXT mode: \r\n became \n and a 0x1A byte
       ended the read. Black Hole's tool then refused its own packed files, and a file of noise came
       back different (found 2026-12-31). A Burxt program reads the bytes the file holds, on every
       platform; both compilers already read a source's \r\n as whitespace. */
    _set_fmode(_O_BINARY);
}
