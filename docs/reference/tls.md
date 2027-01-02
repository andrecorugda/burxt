---
layout: doc
title: lib/tls.bx
section: reference
description: "TLS by BINDING OpenSSL, which is the recorded decision rather than a shortcut."
---

{% raw %}

# `lib/tls.bx`

TLS by BINDING OpenSSL, which is the recorded decision rather than a shortcut.

```burxt
use "lib/tls.bx";
```

`docs/limitations.md` says why Burxt does not implement TLS: this language gives no control over instruction timing or cache behaviour, and a hand-rolled handshake that *looks* fine is exactly the silent wrong answer it exists to refuse. So the primitives are bound, never written, and the same rule sends AES, ChaCha20, RSA and the curves the same way.

**Nothing here needed a compiler change.** A TLS 1.3 handshake worked from a Burxt program with six `external function` declarations before this file existed; what was missing was a module, and the page said "No TLS" for two weeks after v1.0.0 shipped because nobody had tried.

---- the security posture, and every part of it was MEASURED ------------------------------------

**A handshake that succeeds proves nothing on its own**, and this file exists to make that impossible to get wrong by accident. Three things have to be true together:

1. `SSL_CTX_set_default_verify_paths` — the system CAs. Without them the chain cannot be built:

```burxt
  measured, `SSL_connect` answers -1 and the verify result is **20**, no local issuer.
```

2. `SSL_set_verify(ssl, SSL_VERIFY_PEER, NULL)` — **without this the chain is never checked at

```burxt
  all, and `SSL_get_verify_result` answers OK vacuously.** That is the trap: a program can set
  a hostname, read a verify result of 0, and have verified nothing.
```

3. `SSL_set1_host` — the hostname, checked against the certificate. Measured against a name no

```burxt
  certificate could cover: `SSL_connect` answers -1 and the verify result is **62**, hostname
  mismatch.
```

**And the control that nearly fooled me is worth the paragraph.** My first wrong-hostname test used `wrong.example.com` against 1.1.1.1 and verified CLEAN — which read as "verification is not working". It was working: `SSL_get0_peername` reported the matched name as `*.example.com`, which that certificate really does carry. The control was testing a case where the defect could not appear. A name genuinely outside the certificate is what makes the check falsifiable.

---- what this does not do -----------------------------------------------------------------

* **`https_send_request` takes four octets and the hostname separately**; `https_request_host`

```burxt
 takes only the name and looks it up with `lib/dns.bx`. The hostname is not decoration: it is
 the SNI sent and the name verified, so passing the wrong one is refused.
```

* **No client certificates**, no session resumption on the client, no ALPN — so no HTTP/2.

```burxt
 ALPN on the server needs `SSL_CTX_set_alpn_select_cb`, a C callback into Burxt, which the
 language cannot be (`docs/limitations.md`, C interoperation). A client offering `h2` and
 `http/1.1` and hearing no choice speaks HTTP/1.1, which is what this serves.
```

* **Blocking**, like `net.bx` beneath it, and bounded the way it is: `net_set_timeouts`.

---- the server half ---------------------------------------------------------------------------

A program serves HTTPS itself, with no proxy in front: `tls_server_context` loads a PEM chain and key (what `certbot` writes as `fullchain.pem` and `privkey.pem`), `tls_accept` turns an accepted socket into a `TlsLink`, and `tls_serve_one` is `http_serve_one` over it. Four decisions, each a way a server dies or lies on the open internet:

* **A failed handshake answers `None` and nothing else.** A scanner speaking plain HTTP, or

```burxt
 garbage, to port 443 is the normal case, not an attack to report.
```

* **The handshake is bounded.** `tls_accept` sets the server's timeout on the socket BEFORE

```burxt
 `SSL_accept`, so a peer that connects and never sends a ClientHello frees its worker after
 that many seconds instead of holding it forever.
```

* **SIGPIPE is ignored, process-wide, once a server context exists.** OpenSSL writes with

```burxt
 `write()`, not `send(..., MSG_NOSIGNAL)` as `net_write` does, so a peer that hangs up
 mid-conversation would otherwise kill the server with the signal's default action. Measured
 without the `signal` call: a client that completes a handshake, sends a request and resets
 the connection before the answer kills the worker serving it — two such clients took down a
 two-worker server, and the next visitor found the port closed. With it, four of them count as
 unanswered (`-1`) and the visitor after them is served.
```

* **TLS 1.2 is the floor** and OpenSSL's default cipher list is left alone; nothing here chooses

```burxt
 a cipher, because choosing one is the hand-rolling this file refuses.
```

A renewed certificate is picked up without a restart by asking `tls_server_changed` now and then and swapping in `tls_server_reload`'s answer. There is no signal for it because Burxt has no signal handlers; a file read once a minute costs nothing beside a handshake.

Link with `-lssl -lcrypto`. That is a build-time fact this file cannot state for you.

## What is in it
{: #what-is-in-it}

| Name | Kind | What it answers |
|---|---|---|
| [`TlsLink`](#tlslink) | class | An open TLS connection, from either end, and both constructors refuse rather than answer a link that is not what it clai |
| [`TlsServer`](#tlsserver) | class | A server's TLS context, with what it was loaded from so it can be loaded again. `chain_text` is the chain file as it rea |
| [`tls_verify_explained`](#tls-verify-explained) | function | What a verify result means, for the codes a caller actually meets. The number is kept in the message because it is what  |
| [`tls_connect`](#tls-connect) | function | Open TCP, then TLS, verifying the chain AND the hostname. Refuses with a reason a reader can act on rather than answerin |
| [`tls_write`](#tls-write) | function | — |
| [`tls_read`](#tls-read) | function | Up to `limit` bytes. `None` at end of stream or on error, which a caller reads as "stop". |
| [`tls_close`](#tls-close) | function | — |
| [`https_send_request`](#https-send-request) | function | One request over TLS, and the response. The same shape as `http_send_request` and deliberately so: a caller moving from  |
| [`https_get`](#https-get) | function | — |
| [`https_post`](#https-post) | function | — |
| [`https_request_host`](#https-request-host) | function | One request to `host` by NAME: looked up with `dns.bx`, then sent to its first IPv4 address on port 443, with the certif |
| [`tls_openssl_reason`](#tls-openssl-reason) | function | OpenSSL's reason for the newest error on its queue, and the queue emptied, so the next refusal does not report this one. |
| [`tls_server_context`](#tls-server-context) | function | A server context from a PEM certificate chain and the PEM private key that belongs to it: the leaf first, then its inter |
| [`tls_key_mismatch`](#tls-key-mismatch) | function | — |
| [`tls_server_with_timeout`](#tls-server-with-timeout) | function | The same server with a different handshake timeout. Each read and write of the handshake waits at most `seconds`, and th |
| [`tls_server_changed`](#tls-server-changed) | function | Whether the certificate chain on disk is no longer the one this context was loaded from — the question a long-running se |
| [`tls_server_reload`](#tls-server-reload) | function | The same two files read again into a NEW context, with the same timeout. **The old context is not touched**, so a reload |
| [`tls_server_free`](#tls-server-free) | function | — |
| [`tls_accept`](#tls-accept) | function | TLS over a connection `net_accept` answered. `None` when the handshake did not complete, for any reason — a scanner spea |
| [`tls_read_request`](#tls-read-request) | function | `http_read_request` over TLS. The framing decision is `http.bx`'s own `http_request_wanted` and the parse is `http_reque |
| [`tls_send_response`](#tls-send-response) | function | One response, on a connection the caller is about to close: see `http_send_response`. |
| [`tls_await_next`](#tls-await-next) | function | `http_await_next` over TLS: OpenSSL may already hold the next request, decrypted, with nothing left on the socket to wak |
| [`tls_converse`](#tls-converse) | function | `http_converse` over TLS: the requests of one handshaken link, one after another, then close. Whether at least one respo |
| [`tls_serve_one`](#tls-serve-one) | function | `http_serve_one` over TLS: accept, handshake, then answer the connection's requests until it closes — persistent connect |
| [`tls_serve_one_keeping`](#tls-serve-one-keeping) | function | `tls_serve_one` with the persistent-connection bounds chosen by the caller. |

## Types
{: #types}

### `TlsLink`
{: #tlslink}

```burxt
class TlsLink { context: CPointer, ssl: CPointer, fd: Int, protocol: String }
```

An open TLS connection, from either end, and both constructors refuse rather than answer a link that is not what it claims. `tls_connect` answers one only when the SERVER's chain and hostname verified. `tls_accept` answers one only when the handshake completed with this program's own certificate; the peer is anonymous, because no client certificate is asked for. `context` is one reference to the context the link was made from, released by `tls_close`.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L121)

### `TlsServer`
{: #tlsserver}

```burxt
class TlsServer { context: CPointer, chain_path: String, key_path: String, chain_text: String, seconds: Int }
```

A server's TLS context, with what it was loaded from so it can be loaded again. `chain_text` is the chain file as it read when this context was made: `tls_server_changed` compares against it. `seconds` bounds each wait of a handshake; see `tls_server_with_timeout`.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L316)

## Functions
{: #functions}

### `tls_verify_explained`
{: #tls-verify-explained}

```burxt
pure function tls_verify_explained(code: Int) -> String allocates
```

What a verify result means, for the codes a caller actually meets. The number is kept in the message because it is what an OpenSSL manual is indexed by.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L125)

### `tls_connect`
{: #tls-connect}

```burxt
function tls_connect(a: Int, b: Int, c: Int, d: Int, port: Int, host: String)
```

Open TCP, then TLS, verifying the chain AND the hostname. Refuses with a reason a reader can act on rather than answering a link that might be worthless.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L147)

### `tls_write`
{: #tls-write}

```burxt
function tls_write(link: TlsLink, text: String) -> Option<Int> touches network
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L206)

### `tls_read`
{: #tls-read}

```burxt
function tls_read(link: TlsLink, limit: Int) -> Option<String> allocates touches network
```

Up to `limit` bytes. `None` at end of stream or on error, which a caller reads as "stop".

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L213)

### `tls_close`
{: #tls-close}

```burxt
function tls_close(link: TlsLink) -> Bool touches network
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L229)

### `https_send_request`
{: #https-send-request}

```burxt
function https_send_request(a: Int, b: Int, c: Int, d: Int, port: Int, host: String,
```

One request over TLS, and the response. The same shape as `http_send_request` and deliberately so: a caller moving from HTTP to HTTPS changes the function name and the port.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L241)

### `https_get`
{: #https-get}

```burxt
function https_get(a: Int, b: Int, c: Int, d: Int, host: String, path: String)
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L285)

### `https_post`
{: #https-post}

```burxt
function https_post(a: Int, b: Int, c: Int, d: Int, host: String, path: String,
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L291)

### `https_request_host`
{: #https-request-host}

```burxt
function https_request_host(host: String, method: String, path: String, extra: [HttpHeader], body: String)
```

One request to `host` by NAME: looked up with `dns.bx`, then sent to its first IPv4 address on port 443, with the certificate checked against the name. Only the first address is tried: a request that failed after it was sent must not be sent twice, and nothing here can tell those failures apart from a refused connection.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L303)

### `tls_openssl_reason`
{: #tls-openssl-reason}

```burxt
function tls_openssl_reason() -> String allocates touches files
```

OpenSSL's reason for the newest error on its queue, and the queue emptied, so the next refusal does not report this one. OpenSSL keeps errors per thread until asked; a server that never asked would explain a later failure with an earlier one.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L321)

### `tls_server_context`
{: #tls-server-context}

```burxt
function tls_server_context(chain_path: String, key_path: String) -> Result<TlsServer, String>
```

A server context from a PEM certificate chain and the PEM private key that belongs to it: the leaf first, then its intermediates, which is the order `certbot`'s `fullchain.pem` holds.

Refuses with a sentence a person can act on: which file, and what about it. **A key that does not belong to the certificate is refused here, at startup,** and not discovered by the first browser that connects — OpenSSL would otherwise load both and fail every handshake with a reason nobody reads. The handshake timeout starts at 10 seconds.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L339)

### `tls_key_mismatch`
{: #tls-key-mismatch}

```burxt
pure function tls_key_mismatch(chain_path: String, key_path: String) -> String allocates
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L397)

### `tls_server_with_timeout`
{: #tls-server-with-timeout}

```burxt
pure function tls_server_with_timeout(server: TlsServer, seconds: Int) -> TlsServer allocates
```

The same server with a different handshake timeout. Each read and write of the handshake waits at most `seconds`, and the bound stays on the connection afterwards; `net_set_timeouts` on the link's `fd` changes it for the rest of the conversation.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L406)

### `tls_server_changed`
{: #tls-server-changed}

```burxt
function tls_server_changed(server: TlsServer) -> Bool allocates touches files
```

Whether the certificate chain on disk is no longer the one this context was loaded from — the question a long-running server asks to notice that `certbot renew` has run. It compares CONTENT, so it sees a renewal through certbot's `live/` symlinks and needs no file times. A chain that can no longer be read counts as changed, so the reload that follows says why rather than this hiding it.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L420)

### `tls_server_reload`
{: #tls-server-reload}

```burxt
function tls_server_reload(server: TlsServer) -> Result<TlsServer, String>
```

The same two files read again into a NEW context, with the same timeout. **The old context is not touched**, so a reload that fails — certbot caught mid-write, a key that no longer matches — leaves the caller serving with the certificate it had, and the `Error` says what to fix. On `Ok` the caller swaps the new one in and frees the old with `tls_server_free`; links already accepted from the old one hold their own reference and finish undisturbed.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L432)

### `tls_server_free`
{: #tls-server-free}

```burxt
function tls_server_free(server: TlsServer) -> Bool
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L440)

### `tls_accept`
{: #tls-accept}

```burxt
function tls_accept(server: TlsServer, fd: Int) -> Option<TlsLink> allocates touches network
```

TLS over a connection `net_accept` answered. `None` when the handshake did not complete, for any reason — a scanner speaking plain HTTP, a client that does not trust the certificate, a peer that went quiet for longer than the server's timeout — and **on `None` the socket is already closed**, since there is nothing left to say over it and a server that leaked one descriptor per scanner would stop accepting within the day.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L450)

### `tls_read_request`
{: #tls-read-request}

```burxt
function tls_read_request(link: TlsLink, limit: Int) -> Result<HttpRequest, String>
```

`http_read_request` over TLS. The framing decision is `http.bx`'s own `http_request_wanted` and the parse is `http_request_from`, so the two transports cannot disagree about where a request ends.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L477)

### `tls_send_response`
{: #tls-send-response}

```burxt
function tls_send_response(link: TlsLink, response: HttpResponse) -> Bool allocates touches network
```

One response, on a connection the caller is about to close: see `http_send_response`.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L498)

### `tls_await_next`
{: #tls-await-next}

```burxt
function tls_await_next(link: TlsLink, listener: Int, idle_seconds: Int) -> Bool
```

`http_await_next` over TLS: OpenSSL may already hold the next request, decrypted, with nothing left on the socket to wake a wait.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L507)

### `tls_converse`
{: #tls-converse}

```burxt
function tls_converse(link: TlsLink, listener: Int, handler: dynamic Handler, limit: Int,
```

`http_converse` over TLS: the requests of one handshaken link, one after another, then close. Whether at least one response was written.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L515)

### `tls_serve_one`
{: #tls-serve-one}

```burxt
function tls_serve_one(server: TlsServer, listener: Int, handler: dynamic Handler, limit: Int) -> Int
```

`http_serve_one` over TLS: accept, handshake, then answer the connection's requests until it closes — persistent connections, with `http.bx`'s defaults and rules.

Answers an `Int` rather than `http_serve_one`'s `Bool`, because over TLS a loop needs to tell two failures apart that HTTP did not have: `1` a response was written; `0` nothing arrived — the listening socket's own timeout passed, or it was closed; `-1` a connection arrived and was not answered — a failed handshake, or a response that would not write. **A loop must not stop on `-1`**: that is a scanner, and the next visitor is real. A malformed request over a good handshake is answered with 400, as over HTTP.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L587)

### `tls_serve_one_keeping`
{: #tls-serve-one-keeping}

```burxt
function tls_serve_one_keeping(server: TlsServer, listener: Int, handler: dynamic Handler, limit: Int,
```

`tls_serve_one` with the persistent-connection bounds chosen by the caller.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/tls.bx#L593)


{% endraw %}
