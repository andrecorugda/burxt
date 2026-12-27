---
layout: doc
title: lib/net.bx
section: reference
description: "TCP, over the pointer wall."
---

{% raw %}

# `lib/net.bx`

TCP, over the pointer wall.

```burxt
use "lib/net.bx";
```

A server that binds a chosen port, accepts a connection, reads a request and answers it; and a client that connects to an IPv4 address. Every function here says `touches network` in its signature, so a caller that never wrote those two words cannot reach any of it — which is the point of an effect, and the reason this module needed no new one.

**This module is younger than the wall it crosses, and the wall was smaller than it read.** `spec/1.0/ROADMAP-1.0.md` §G2 put sockets behind "the pointer wall's remaining doors" — four of them, callbacks and struct-returns included — and read as a milestone. Measured instead of reasoned about, a Burxt program accepted a connection and answered an HTTP request with **no compiler change at all**: `socket`, `listen`, `accept`, `read`, `write` and `close` are plain `external function` declarations, a Burxt String reaches C as a `char *` so sending needs nothing, and `listen()` auto-binds to an ephemeral port so a server ran before `bind` did.

One thing was genuinely missing, and it was one builtin: **`bind()` wants sixteen bytes of `struct sockaddr_in` handed over by pointer**, and Burxt could read C's memory and never write it. `c_bytes_to` is that, and it is the exact mirror of `c_bytes_at`. Seven doors were imagined; one was locked. See [[the wall pattern]] — the wall had been written down once, in prose, as the reason for a workaround, and then re-read as a fact by everyone who came after.

**What is here is TCP and nothing above it.**

- **No DNS.** `getaddrinfo` answers a *chain of structs* and hands back a pointer INSIDE one of them, and reading a pointer out of C's memory is a different door from writing bytes into it. So an address is four octets, and `net_connect_ipv4` says so in its name rather than promising a hostname it cannot resolve — the same bargain `string_to_upper_ascii` makes. - **No TLS.** Binding one is the recorded decision (§E5): there is no control over instruction timing here, and a hand-rolled handshake that *looks* fine is the exact failure this language exists to refuse. `lib/tls.bx` binds OpenSSL for both ends, over the sockets made here. - **No HTTP.** A request is bytes and a response is bytes. Parsing one is a library above this. - **Blocking, with per-socket timeouts.** `net_accept` waits until somebody connects unless `net_set_timeouts` has bounded the listening socket. A server that waits on several sockets at once needs `poll`, which wants a struct — reachable now, and not yet written.

**Errors answer `Option`, not a bare -1.** A socket call returns -1 and leaves the reason in `errno`, and -1 is a perfectly good file descriptor number as far as the type is concerned. The same argument `file_read_maybe` settled: absence goes in the type, or it gets discovered later wearing a disguise.

## What is in it
{: #what-is-in-it}

| Name | Kind | What it answers |
|---|---|---|
| [`net_uses_bsd_sockaddr`](#net-uses-bsd-sockaddr) | function | The null pointer these calls want comes from `lib/os.bx`, which needed the same one for `fork` and already had the trick |
| [`write_sockaddr_in`](#write-sockaddr-in) | function | `struct sockaddr_in`, the sixteen bytes every one of these calls is really about. |
| [`net_listen`](#net-listen) | function | A socket bound to `port` on every interface, listening, ready for `net_accept`. |
| [`net_accept`](#net-accept) | function | Waits for a connection and answers the socket that talks to it. **Blocks until one arrives.** |
| [`net_never_signal_on_write`](#net-never-signal-on-write) | function | Makes a write to a peer that has gone answer an error instead of killing the process, on macOS, for a CLIENT: `net_conne |
| [`net_connect_ipv4`](#net-connect-ipv4) | function | Connects to an IPv4 address given as four octets. **No hostname**, and the name says so. |
| [`net_read`](#net-read) | function | Reads up to `limit` bytes. Answers `None` on error and `Some("")` when the peer hung up. |
| [`net_write`](#net-write) | function | Writes every byte of `text`, or answers `None`. |
| [`net_wait_readable`](#net-wait-readable) | function | Waits up to `ms` milliseconds for either of two sockets to have something to read — data, a new connection on a listener |
| [`net_close`](#net-close) | function | Closes a socket. Answers whether the close itself succeeded — worth checking on a socket, where a failing close can mean |
| [`net_set_timeouts`](#net-set-timeouts) | function | Bounds every later read and write on `fd` to `seconds`: `SO_RCVTIMEO` and `SO_SNDTIMEO`. A read that waits longer answer |
| [`net_listen_any_port`](#net-listen-any-port) | function | A socket on a port the KERNEL picks, and the port it picked. |
| [`net_port_of`](#net-port-of) | function | The port a socket is actually bound to. `None` if it is not bound, or is not an IPv4 socket. |

## Functions
{: #functions}

### `net_uses_bsd_sockaddr`
{: #net-uses-bsd-sockaddr}

```burxt
function net_uses_bsd_sockaddr() -> Bool touches network
```

The null pointer these calls want comes from `lib/os.bx`, which needed the same one for `fork` and already had the trick: `getenv` of a name nothing sets answers NULL, guaranteed by POSIX. Spelling it twice would be a fact stored twice, and a fact stored twice disagrees with itself eventually. **Linux and the BSDs do not lay out `sockaddr_in` the same way, and this asks the kernel which one it is rather than inferring it.**

```burxt
 Linux:      sa_family_t sin_family;   // TWO bytes, little-endian  -> [2, 0, ...]
 macOS/BSD:  uint8_t     sin_len;      // ONE byte, the struct size -> [16, 2, ...]
             sa_family_t sin_family;   // ONE byte
```

No byte pair satisfies both — Linux needs `[2, 0]`, macOS needs the `2` second, and `[2, 2]` reads on Linux as family 514 — so the layout is a runtime question. Burxt has no conditional compilation, which is a recorded decision and the right one.

**The first version of this asked "does `bind` reject the Linux layout?" and that is not a question macOS answers.** It accepts it: the kernel takes the length from the `socklen_t` argument and tolerates `sin_family` reading as `AF_UNSPEC`. So the probe said "not BSD" on a Mac, everything wrote the Linux layout, and `bind` really did succeed — the failure surfaced two calls later in `getsockname`, which writes back a **BSD** struct on a BSD kernel. `net_port_of` checked byte 0 for `AF_INET`, found the length 16 sitting there, and answered `None`. The port became 0, the client connected to nothing, and the server waited in `accept()` until CI killed the job an hour later.

That was reasoned about rather than measured, twice, on a machine with no Mac. The answer came from a throwaway workflow that ran this same sequence on a real runner and printed what each call returned:

```burxt
 uname says darwin; net_uses_bsd_sockaddr says false
 net_listen_any_port -> fd 3
 net_port_of -> None, errno 0
```

So the question changed from "what does the kernel refuse" to **"what does the kernel write"**, which is a fact it hands over rather than one inferred from a failure. Bind a throwaway UDP socket — accepted by both, measured — and read the address back. A `16` in the first byte is BSD saying so in its own words.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/net.bx#L101)

### `write_sockaddr_in`
{: #write-sockaddr-in}

```burxt
function write_sockaddr_in(where: CPointer, port: Int, a: Int, b: Int, c: Int, d: Int) -> Int touches network
```

`struct sockaddr_in`, the sixteen bytes every one of these calls is really about.

```burxt
 struct sockaddr_in {
     sa_family_t    sin_family;   // 2 bytes, HOST order — AF_INET is 2
     in_port_t      sin_port;     // 2 bytes, NETWORK order — big-endian, always
     struct in_addr sin_addr;     // 4 bytes, network order
     char           sin_zero[8];  // padding, and it must be zero
 };
```

**The port is big-endian and the family is not**, which is the single most-fumbled detail in this struct and the reason it is written out here once rather than at three call sites. A port written little-endian binds successfully to a completely different number: 8080 becomes 36895, nothing fails, and the mistake is found by a client that cannot connect. That is a silent wrong answer, so it gets a function and a comment instead of four inline subtractions.

`requires` rather than a `Result`: a port outside 1..=65535 is not a condition a caller handles, it is a caller that has made a mistake — and this is the load-bearing/partition line the guide draws. Port 0 is excluded deliberately even though the kernel accepts it as "pick one for me", because a caller who wanted that wanted `net_listen_any_port`, which does not exist yet and would say so in its name.

**It writes the struct rather than answering it**, and taking the destination pointer is the better API for it — one place knows this layout, which is the point.

The reason recorded here used to be a region rule: *"a function whose parameters are all `Int` carries no caller region, so it may not return `[Int]`"*. **That is no longer true, and it was stated more strongly than it ever was.** A function that builds an array is inferred to allocate, its allocation goes in the CALLER's region, and it may answer `[Int]` — measured: `function fill(n: Int) -> [Int] { let mutable out: [Int] = []; push(out, n); return out; }` compiles. What the region model refuses is returning storage built inside a `region` BLOCK, which is a different rule. The shape here stands on its own merits; the constraint it was attributed to does not exist.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/net.bx#L160)

### `net_listen`
{: #net-listen}

```burxt
function net_listen(port: Int, backlog: Int) -> Option<Int> touches network, input
```

A socket bound to `port` on every interface, listening, ready for `net_accept`.

`SO_REUSEADDR` is set, and that is a decision rather than a copied incantation. Without it a server that has just exited leaves the port in TIME_WAIT for up to two minutes and the next start fails with EADDRINUSE — which reads, to whoever is restarting it, as "the port is taken" by something that is not there. The cost is the documented one: two servers may bind the same port on different addresses. For a server on `0.0.0.0` that is not reachable.

Answers `None` when the socket cannot be made, bound or listened on. The commonest reason by a long way is that something else already has the port.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/net.bx#L193)

### `net_accept`
{: #net-accept}

```burxt
function net_accept(server: Int) -> Option<Int> touches network, input
```

Waits for a connection and answers the socket that talks to it. **Blocks until one arrives.**

The peer's address is discarded — `accept` will fill a struct with it if given one, and there is nothing in this module that reads a `sockaddr` back into an address yet. `None` is a real failure (the listening socket was closed, or a signal interrupted the wait), not "nobody came".

**A program that accepts a connection ignores SIGPIPE from then on**, process-wide, as `tls_server_context` already did. `net_write`'s `MSG_NOSIGNAL` is Linux's flag (0x4000 means something else to Darwin), so on a Mac a write to a client that had reset raised SIGPIPE and killed the server. A per-socket `SO_NOSIGPIPE` was tried first and measured short: macOS refuses to set an option on a socket whose peer has ALREADY reset, which is exactly the socket that needs it — it held when the reset came after `accept` and the server died when it came before. It went unseen because GitHub's runner starts shells with SIGPIPE ignored and children inherit that; a program launched by `burxt run` gets the default back, and the 1.8.1 release suite hung there on both Macs (2026-12-26). A server's peers come and go; a signal that kills it for that is never what the program wants.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/net.bx#L241)

### `net_never_signal_on_write`
{: #net-never-signal-on-write}

```burxt
function net_never_signal_on_write(fd: Int) -> Bool touches network
```

Makes a write to a peer that has gone answer an error instead of killing the process, on macOS, for a CLIENT: `net_connect_ipv4` sets it on the socket it has just connected, which no peer can have reset yet. (A server is covered by `net_accept` ignoring SIGPIPE; see there for why a socket option was not enough on that side.) Darwin's switch is `SO_NOSIGPIPE`; on Linux this does nothing, because `MSG_NOSIGNAL` already does the job.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/net.bx#L260)

### `net_connect_ipv4`
{: #net-connect-ipv4}

```burxt
function net_connect_ipv4(a: Int, b: Int, c: Int, d: Int, port: Int) -> Option<Int> touches network, input
```

Connects to an IPv4 address given as four octets. **No hostname**, and the name says so.

`net_connect_ipv4(93, 184, 216, 34, 80)` is `93.184.216.34:80`. Resolving a name needs `getaddrinfo`, which answers a chain of structs and hands back a pointer buried in one of them; reading a pointer out of C's memory is a door that is still shut, and a function called `net_connect` that only worked for addresses would be a promise this cannot keep.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/net.bx#L278)

### `net_read`
{: #net-read}

```burxt
function net_read(fd: Int, limit: Int) -> Option<String> touches network
```

Reads up to `limit` bytes. Answers `None` on error and `Some("")` when the peer hung up.

**Those two are different facts and the type keeps them apart**, which is the whole reason this does not answer a bare String. `recv` says 0 for a clean close and -1 for a broken one, and a library that folded both into `""` would be `file_read`'s missing-file bug again, in a module written after that bug was fixed.

**One `recv` is not a message.** TCP is a stream: a 4 KB request can arrive as three reads, and a caller that treats one `net_read` as the whole request works perfectly on localhost and fails against a real client. Reading until a terminator is the caller's job, and it is a real job.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/net.bx#L316)

### `net_write`
{: #net-write}

```burxt
function net_write(fd: Int, text: String) -> Option<Int> touches network
```

Writes every byte of `text`, or answers `None`.

**Loops, because `send` is allowed to write less than it was given** and routinely does on a slow peer. A single `send` whose result nobody checks is the oldest bug in network code and it only shows up under load, which is the worst time to find it.

`MSG_NOSIGNAL` (0x4000) is passed for a reason worth naming: writing to a socket the peer has closed raises SIGPIPE, whose default action **kills the process**. A server that dies because a browser closed a tab is not a server, and Burxt has no signal handlers to install instead. With this flag the call answers EPIPE like any other error and the program stays alive. The flag is Linux's. On macOS a server is kept alive by `net_accept` ignoring SIGPIPE, and a client by the `SO_NOSIGPIPE` that `net_connect_ipv4` sets; see each for why.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/net.bx#L346)

### `net_wait_readable`
{: #net-wait-readable}

```burxt
function net_wait_readable(first: Int, second: Int, ms: Int) -> Int allocates touches network
```

Waits up to `ms` milliseconds for either of two sockets to have something to read — data, a new connection on a listener, or the peer's close. Answers 1 for `first`, 2 for `second`, 3 for both, 0 for neither. Pass -1 as `second` to watch one socket.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/net.bx#L368)

### `net_close`
{: #net-close}

```burxt
function net_close(fd: Int) -> Bool touches network
```

Closes a socket. Answers whether the close itself succeeded — worth checking on a socket, where a failing close can mean data the kernel never managed to send.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/net.bx#L398)

### `net_set_timeouts`
{: #net-set-timeouts}

```burxt
function net_set_timeouts(fd: Int, seconds: Int) -> Bool touches network
```

Bounds every later read and write on `fd` to `seconds`: `SO_RCVTIMEO` and `SO_SNDTIMEO`. A read that waits longer answers `None`, exactly as a broken connection does, which is the point — a peer that goes quiet is handled by the code that already handles a peer that went away.

**Each wait is bounded, not the conversation.** The timer restarts with every byte that arrives, so a peer that drips one byte every `seconds - 1` is never cut off by this alone. A worker that needs a ceiling on the whole connection sets one on itself with `os_die_after` after it forks.

On a LISTENING socket the receive timeout bounds `accept`, which is how a pre-forked worker gets a moment to look up between connections. Answers whether both options were set. The option numbers and `struct timeval`'s place in them differ between Linux and the BSDs, and the kernel is asked which it is the same way `write_sockaddr_in` asks.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/net.bx#L414)

### `net_listen_any_port`
{: #net-listen-any-port}

```burxt
function net_listen_any_port(backlog: Int) -> Option<Int> touches network, input
```

A socket on a port the KERNEL picks, and the port it picked.

`net_listen` takes the port a program has decided on. These two are for the program that has not: a test that must not collide with another test, a client that only needs somewhere to be reached, a service that publishes its address rather than agreeing on it in advance.

**This pair is the reason `c_bytes_to` is more than a `bind` helper.** `getsockname` fills a `sockaddr_in` AND takes its size by pointer — in on the way in, the real size on the way out — so it needs C's memory written *and* read, in one call. Before `c_bytes_to` the port a program had been given was simply unreachable from inside it.

The fixture that made this necessary is the honest story: `tests/pass/net_loopback.bx` bound a fixed 18099, passed alone, and failed the moment two of the suite's tests ran it at once. The comment in that fixture predicted it and the fixed port was kept anyway, because the alternative looked bigger than the test. It was about twenty lines.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/net.bx#L457)

### `net_port_of`
{: #net-port-of}

```burxt
function net_port_of(fd: Int) -> Option<Int> touches network
```

The port a socket is actually bound to. `None` if it is not bound, or is not an IPv4 socket.

The size argument is in-out: it must say how much room the struct has before the call, and the kernel writes back how much it used. Sixteen goes in as four little-endian bytes; a smaller number coming back would mean this is not the address family assumed here.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/net.bx#L491)


{% endraw %}
