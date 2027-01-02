---
layout: doc
title: lib/http.bx
section: reference
description: "HTTP/1.1 over the sockets `net.bx` already opens."
---

{% raw %}

# `lib/http.bx`

HTTP/1.1 over the sockets `net.bx` already opens.

```burxt
use "lib/http.bx";
```

**Why this is Burxt's and not a framework's.** A request arriving on a socket is untrusted bytes becoming typed values, and that boundary is the one thing this language exists to make checkable: an `HttpRequest` whose fields carry contracts is a fact `burxt review` can diff between versions. Put the parser in a framework and the interesting property leaves the type system. It is the same call `lib/html.bx` got when star-burxt moved to its own repository — one escaping implementation, in the place where being right is checkable — and `lib/cgi.bx` is the precedent: HTTP protocol has lived in the standard library since it existed. Routing a request to a page is MEANING, and that belongs to whoever is building the framework.

**Nothing here is new capability.** `net_listen`, `net_accept`, `net_connect_ipv4`, `net_read` and `net_write` have all worked since v1.1.0, and `cgi.bx` already percent-decodes. What was missing was the framing in between: a method, a path, headers, a status line. A server written without it takes an opaque String and answers a document, which is a renderer.

---- what this slice does NOT do, named rather than discovered ---------------------------------

* **A server reads no chunked request.** A request body is read by `Content-Length` or not at

```burxt
 all; a request with `Transfer-Encoding: chunked` is REFUSED by name rather than half-read,
 because a body silently truncated is the wrong answer this language exists to avoid. A
 RESPONSE is different: `http_parse_response` decodes a chunked one (1.14.5), because real APIs
 send them and a client cannot ask them not to.
```

* **No DNS here**: a client takes four octets. `lib/dns.bx` turns a name into them over DNS's

```burxt
 TCP transport, and `https_request_host` in `lib/tls.bx` does both.
```

* **No TLS here.** `lib/tls.bx` wraps that, and an https client goes through it.

---- persistent connections (keep-alive) ------------------------------------------------------

**A server here keeps a connection open for the next request**, because over TLS and a long road a new connection costs two or three round trips before the server hears a word. `http_serve`, `http_serve_on`, `http_serve_one` and their `tls_serve_one` counterpart do it by default; `http_answer` answers ONE request, as it always did, because it is given no listener to watch.

* **HTTP/1.1 stays open** unless the client says `Connection: close`; HTTP/1.0 closes unless it

```burxt
 says `Connection: keep-alive`. A head written with bare newlines is answered and closed.
```

* **Bounded**: 5 seconds of quiet between requests, 100 requests on one connection. Change them

```burxt
 with `HttpKeepAlive`; `max_requests: 1` turns it off.
```

* **An idle connection is given up as soon as somebody else is waiting.** A server answering one

```burxt
 connection at a time, or a pool whose workers are all holding quiet browsers, would otherwise
 make each new visitor wait out the timeout. While waiting, the server watches its listener
 too, and closes the quiet connection if a new one is still unclaimed after 20 ms.
```

* **A request whose end is in doubt is refused and the connection closed**: a `Content-Length`

```burxt
 that is not digits, two that differ, any `Transfer-Encoding`, a space before a header's colon,
 a folded header line. Two programs that disagree about where a request ends are how one
 visitor's bytes become another request ("request smuggling").
```

* **The client half does not keep connections**: it sends `Connection: close` and reads to the end.

## What is in it
{: #what-is-in-it}

| Name | Kind | What it answers |
|---|---|---|
| [`HttpHeader`](#httpheader) | class | Prefixed by hand, like every other name in this library. `cgi.bx` already has a `Request` and `use` concatenates sources |
| [`HttpRequest`](#httprequest) | class | A request, parsed. `target` is what arrived on the wire; `path` and `query` are it split, with the path percent-decoded  |
| [`HttpResponse`](#httpresponse) | class | — |
| [`HttpKeepAlive`](#httpkeepalive) | class | How long a connection may sit quiet between requests, and how many requests one may carry. `max_requests: 1` is one requ |
| [`HttpFramed`](#httpframed) | class | The bytes to send for one request on a connection that may carry another, and whether it does. |
| [`Handler`](#handler) | interface | What a server does with a request. The interface IS the handler, because Burxt has no function values — and `dynamic Han |
| [`http_parse_request`](#http-parse-request) | function | The wire format, or a refusal that says which part was wrong. |
| [`http_framing_doubt`](#http-framing-doubt) | function | Why the end of this request's body cannot be known, or "" when it can. Each of these is a request two readers could cut  |
| [`http_all_digits`](#http-all-digits) | function | — |
| [`http_header`](#http-header) | function | A header by name, case-insensitively, because the wire does not agree on capitalisation and a lookup that did would find |
| [`http_content_length`](#http-content-length) | function | How many bytes of body the headers say to expect. `None` when the header is absent or is not a number — the caller decid |
| [`http_query_params`](#http-query-params) | function | The query string, decoded into name/value pairs. Uses `cgi.bx`'s decoder rather than a second one: two percent-decoders  |
| [`http_form_params`](#http-form-params) | function | A form-encoded body, decoded the same way. |
| [`http_response`](#http-response) | function | — |
| [`http_html`](#http-html) | function | — |
| [`http_text`](#http-text) | function | — |
| [`http_json`](#http-json) | function | — |
| [`http_not_found`](#http-not-found) | function | — |
| [`http_with_header`](#http-with-header) | function | One more header on a response. Answers a NEW response rather than mutating, so a handler can build one from another with |
| [`http_render_response`](#http-render-response) | function | The bytes to put on the socket. |
| [`http_keep_alive_defaults`](#http-keep-alive-defaults) | function | — |
| [`http_header_lists`](#http-header-lists) | function | Whether `token` is one of the comma-separated words of any header called `name`. |
| [`http_wants_keep_alive`](#http-wants-keep-alive) | function | What the CLIENT asked for: another request on this connection, or not. |
| [`http_head_is_strict`](#http-head-is-strict) | function | Whether the request at the start of `text` has a head written exactly as the wire says: every line ending in CRLF. Bare  |
| [`http_frame_response`](#http-frame-response) | function | `keep` is what the server would like; the answer's `keep` is what is true once the response is looked at. It closes when |
| [`http_closing`](#http-closing) | function | `response` with `Connection: close` unless it already says something about the connection: what a caller who sends one r |
| [`http_await_next`](#http-await-next) | function | Between two requests: true when the next one has begun to arrive on `fd`, false when the connection should be closed — i |
| [`http_skip_blank_lines`](#http-skip-blank-lines) | function | `text` without the empty lines a client may put between two requests. |
| [`http_with_body`](#http-with-body) | function | The first `count` bytes of a request's body as that request's own, on a connection that goes on. |
| [`http_parse_response`](#http-parse-response) | function | A response read back from a server, for the client half. |
| [`http_dechunk`](#http-dechunk) | function | The body a `Transfer-Encoding: chunked` message carries (RFC 9112 §7.1): hexadecimal sizes, each chunk followed by CRLF, |
| [`http_response_header`](#http-response-header) | function | — |
| [`http_request_wanted`](#http-request-wanted) | function | How many more bytes a request read so far is waiting for — the framing decision, with no socket in it, so that every tra |
| [`http_request_from`](#http-request-from) | function | The request in `text`, once a transport has stopped reading — or the refusal that says which part was missing. A body sh |
| [`http_read_request`](#http-read-request) | function | Read one request off an accepted connection. |
| [`http_send_response`](#http-send-response) | function | One response, on a connection the caller is about to close: it says `Connection: close` unless the response already says |
| [`http_serve_one`](#http-serve-one) | function | Serve one connection: accept, then answer its requests until it closes (see "persistent connections" above). Answers whe |
| [`http_answer`](#http-answer) | function | Answer ONE request on an accepted connection and close it. Whether a response was written. |
| [`http_converse`](#http-converse) | function | Answer the requests of an accepted connection, one after another, then close it. Whether at least one response was writt |
| [`http_serve`](#http-serve) | function | Listen, then serve until the listening socket itself fails. `None` when the port could not be taken — which is the one f |
| [`http_serve_on`](#http-serve-on) | function | `http_serve` on a socket the caller already listens on — one from `net_listen_any_port`, or one shared by forked workers |
| [`http_serve_on_keeping`](#http-serve-on-keeping) | function | `http_serve_on` with the persistent-connection bounds chosen by the caller. |
| [`http_send_request`](#http-send-request) | function | One request to a server at a known address, and the response. |
| [`http_get`](#http-get) | function | The common case. |
| [`http_post`](#http-post) | function | A POST with a body and a content type. |

## Types
{: #types}

### `HttpHeader`
{: #httpheader}

```burxt
class HttpHeader { name: String, value: String }
```

Prefixed by hand, like every other name in this library. `cgi.bx` already has a `Request` and `use` concatenates sources into one buffer, so there is nothing to be namespaced apart — see `docs/limitations.md` on the absence of a registry and of namespacing. `Param` is deliberately NOT redefined here: it comes from `cgi.bx` and one decoded name/value pair should be one type.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L58)

### `HttpRequest`
{: #httprequest}

```burxt
class HttpRequest
```

A request, parsed. `target` is what arrived on the wire; `path` and `query` are it split, with the path percent-decoded and the query left encoded because `http_query` is what decodes it — decoding before splitting is how a `%3D` in a value becomes an extra `=`.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L63)

### `HttpResponse`
{: #httpresponse}

```burxt
class HttpResponse
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L73)

### `HttpKeepAlive`
{: #httpkeepalive}

```burxt
class HttpKeepAlive { idle_seconds: Int, max_requests: Int }
```

How long a connection may sit quiet between requests, and how many requests one may carry. `max_requests: 1` is one request per connection.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L322)

### `HttpFramed`
{: #httpframed}

```burxt
class HttpFramed { bytes: String, keep: Bool }
```

The bytes to send for one request on a connection that may carry another, and whether it does.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L368)

### `Handler`
{: #handler}

```burxt
interface Handler
```

What a server does with a request. The interface IS the handler, because Burxt has no function values — and `dynamic Handler` is one in all but name, which is the recorded decision rather than a workaround (`docs/limitations.md`, "No closures"). `lib/fn.bx`'s `Mapper` and `Predicate` are the precedent.

A caller binds its handler to a variable before passing it: an interface object borrows the storage it refers to, so a literal has nowhere to be borrowed from, and the compiler says so.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L589)

## Functions
{: #functions}

### `http_parse_request`
{: #http-parse-request}

```burxt
pure function http_parse_request(text: String) -> Result<HttpRequest, String> allocates
```

The wire format, or a refusal that says which part was wrong.

Every failure names the part rather than the whole: a reader who gets "no request line" and a reader who gets "no blank line after the headers" have different problems, and one message for both sends one of them to the wrong place.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L86)

### `http_framing_doubt`
{: #http-framing-doubt}

```burxt
pure function http_framing_doubt(request: HttpRequest) -> String allocates
```

Why the end of this request's body cannot be known, or "" when it can. Each of these is a request two readers could cut in different places, and on a connection that carries the next request after it, the bytes between those two places would be read as a request of their own.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L170)

### `http_all_digits`
{: #http-all-digits}

```burxt
pure function http_all_digits(text: String) -> Bool
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L211)

### `http_header`
{: #http-header}

```burxt
pure function http_header(request: HttpRequest, name: String) -> Option<String>
```

A header by name, case-insensitively, because the wire does not agree on capitalisation and a lookup that did would find `Content-Length` and miss `content-length`.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L224)

### `http_content_length`
{: #http-content-length}

```burxt
pure function http_content_length(request: HttpRequest) -> Option<Int>
```

How many bytes of body the headers say to expect. `None` when the header is absent or is not a number — the caller decides whether that means zero or means refuse.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L237)

### `http_query_params`
{: #http-query-params}

```burxt
pure function http_query_params(request: HttpRequest) -> Option<[Param]> allocates
```

The query string, decoded into name/value pairs. Uses `cgi.bx`'s decoder rather than a second one: two percent-decoders is two chances to disagree about `+`.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L246)

### `http_form_params`
{: #http-form-params}

```burxt
pure function http_form_params(request: HttpRequest) -> Option<[Param]> allocates
```

A form-encoded body, decoded the same way.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L251)

### `http_response`
{: #http-response}

```burxt
pure function http_response(status: Int, content_type: String, body: String) -> HttpResponse allocates
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L257)

### `http_html`
{: #http-html}

```burxt
pure function http_html(body: String) -> HttpResponse allocates
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L266)

### `http_text`
{: #http-text}

```burxt
pure function http_text(body: String) -> HttpResponse allocates
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L270)

### `http_json`
{: #http-json}

```burxt
pure function http_json(body: String) -> HttpResponse allocates
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L274)

### `http_not_found`
{: #http-not-found}

```burxt
pure function http_not_found() -> HttpResponse allocates
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L278)

### `http_with_header`
{: #http-with-header}

```burxt
pure function http_with_header(response: HttpResponse, name: String, value: String) -> HttpResponse allocates
```

One more header on a response. Answers a NEW response rather than mutating, so a handler can build one from another without the caller wondering which of the two changed.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L284)

### `http_render_response`
{: #http-render-response}

```burxt
pure function http_render_response(response: HttpResponse) -> String allocates
```

The bytes to put on the socket.

`cgi_status_text` supplies **the code AND the reason** — it answers `"200 OK"`, not `"OK"` — which is right for CGI's `Status:` header and is the whole line here. Writing the code again in front of it produced `HTTP/1.1 200 200 OK`, and it was invisible until the bytes were printed: both halves were correct and the composition was not. Reusing it keeps the two transports from disagreeing about what 404 is called, which is worth the sharp edge as long as it is named.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L302)

### `http_keep_alive_defaults`
{: #http-keep-alive-defaults}

```burxt
pure function http_keep_alive_defaults() -> HttpKeepAlive allocates
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L324)

### `http_header_lists`
{: #http-header-lists}

```burxt
pure function http_header_lists(headers: [HttpHeader], name: String, token: String) -> Bool allocates
```

Whether `token` is one of the comma-separated words of any header called `name`.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L329)

### `http_wants_keep_alive`
{: #http-wants-keep-alive}

```burxt
pure function http_wants_keep_alive(request: HttpRequest) -> Bool allocates
```

What the CLIENT asked for: another request on this connection, or not.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L346)

### `http_head_is_strict`
{: #http-head-is-strict}

```burxt
pure function http_head_is_strict(text: String) -> Bool
```

Whether the request at the start of `text` has a head written exactly as the wire says: every line ending in CRLF. Bare newlines are read (see `http_parse_request`), but a connection is not kept after them, since another reader may cut such a head elsewhere.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L356)

### `http_frame_response`
{: #http-frame-response}

```burxt
pure function http_frame_response(method: String, response: HttpResponse, keep: Bool,
```

`keep` is what the server would like; the answer's `keep` is what is true once the response is looked at. It closes when the handler asked (`Connection: close`), or when the client could not find the end: a `Transfer-Encoding`, or a `Content-Length` that does not match the body. `Content-Length` is added when absent. A `HEAD` request and a 204 or 304 get the headers and no body. `left` is how many more requests the connection will carry after this one.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L375)

### `http_closing`
{: #http-closing}

```burxt
pure function http_closing(response: HttpResponse) -> HttpResponse allocates
```

`response` with `Connection: close` unless it already says something about the connection: what a caller who sends one response and closes should put on the wire.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L416)

### `http_await_next`
{: #http-await-next}

```burxt
function http_await_next(fd: Int, listener: Int, idle_seconds: Int) -> Bool allocates touches network
```

Between two requests: true when the next one has begun to arrive on `fd`, false when the connection should be closed — it was quiet for `idle_seconds`, or somebody else is waiting on `listener` and nobody has taken them. Pass -1 for `listener` to watch the connection alone.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L426)

### `http_skip_blank_lines`
{: #http-skip-blank-lines}

```burxt
pure function http_skip_blank_lines(text: String) -> String allocates
```

`text` without the empty lines a client may put between two requests.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L444)

### `http_with_body`
{: #http-with-body}

```burxt
pure function http_with_body(request: HttpRequest, count: Int) -> HttpRequest allocates
```

The first `count` bytes of a request's body as that request's own, on a connection that goes on.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L454)

### `http_parse_response`
{: #http-parse-response}

```burxt
pure function http_parse_response(text: String) -> Result<HttpResponse, String> allocates
```

A response read back from a server, for the client half.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L462)

### `http_dechunk`
{: #http-dechunk}

```burxt
pure function http_dechunk(text: String) -> Result<String, String> allocates
```

The body a `Transfer-Encoding: chunked` message carries (RFC 9112 §7.1): hexadecimal sizes, each chunk followed by CRLF, ended by a chunk of size 0. Extensions after `;` and trailers are passed over. Anything cut short or malformed is refused, never guessed at.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L527)

### `http_response_header`
{: #http-response-header}

```burxt
pure function http_response_header(response: HttpResponse, name: String) -> Option<String>
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L569)

### `http_request_wanted`
{: #http-request-wanted}

```burxt
pure function http_request_wanted(text: String) -> Int allocates
```

How many more bytes a request read so far is waiting for — the framing decision, with no socket in it, so that every transport reading a request asks the SAME question. `lib/tls.bx` reads through OpenSSL and this file reads through `recv`; the loop around a read differs by one call, and the judgement of when a request is whole must not differ at all. Two copies of this would be two chances to disagree about a body, and the one that truncated would be the one nobody tested.

* `-1` — the head is not complete yet: no blank line has arrived. Keep reading. * `0`  — stop reading. Either the request is whole, or its head does not parse, and the parser

```burxt
        will say why when `http_request_from` is asked.
```

* `n`  — the head is in and says `Content-Length`; `n` more body bytes are owed.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L603)

### `http_request_from`
{: #http-request-from}

```burxt
pure function http_request_from(text: String) -> Result<HttpRequest, String> allocates
```

The request in `text`, once a transport has stopped reading — or the refusal that says which part was missing. A body shorter than its `Content-Length` is refused rather than handed on short.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L623)

### `http_read_request`
{: #http-read-request}

```burxt
function http_read_request(fd: Int, limit: Int) -> Result<HttpRequest, String>
```

Read one request off an accepted connection.

**Reading continues past the head, and that is what makes a body arrive.** `net_read` answers what one `recv` gave, which for a request with a body is usually the head and some of it. So: read until the blank line is in hand, then keep reading until `Content-Length` bytes of body have arrived. A server that read once and parsed would work on every hand-typed request and truncate every real POST — the class of bug that passes a demo and fails a form. `http_request_wanted` is the decision and `tls_read_request` asks it too.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L653)

### `http_send_response`
{: #http-send-response}

```burxt
function http_send_response(fd: Int, response: HttpResponse) -> Bool allocates touches network
```

One response, on a connection the caller is about to close: it says `Connection: close` unless the response already says something about the connection.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L675)

### `http_serve_one`
{: #http-serve-one}

```burxt
function http_serve_one(server: Int, handler: dynamic Handler, limit: Int) -> Bool
```

Serve one connection: accept, then answer its requests until it closes (see "persistent connections" above). Answers whether a response was written, so a caller's loop can count failures rather than guess.

**A malformed request is answered with 400 rather than dropped.** A client that gets nothing back cannot tell a rejection from a hang, and "the server closed on me" is the least actionable thing a server can say.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L689)

### `http_answer`
{: #http-answer}

```burxt
function http_answer(fd: Int, handler: dynamic Handler, limit: Int) -> Bool
```

Answer ONE request on an accepted connection and close it. Whether a response was written.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L708)

### `http_converse`
{: #http-converse}

```burxt
function http_converse(fd: Int, listener: Int, handler: dynamic Handler, limit: Int,
```

Answer the requests of an accepted connection, one after another, then close it. Whether at least one response was written. `listener` is the socket new visitors arrive on, watched while the connection is quiet so they are not kept waiting; -1 when there is none to watch.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L717)

### `http_serve`
{: #http-serve}

```burxt
function http_serve(port: Int, handler: dynamic Handler, limit: Int) -> Option<Int>
```

Listen, then serve until the listening socket itself fails. `None` when the port could not be taken — which is the one failure a caller can act on, by choosing another.

**A visitor who hangs up is not the server failing.** This loop used to stop at the first response that could not be written, so one client resetting its connection — a closed tab, a cancelled preconnect — ended the server for everyone after it. Only a broken listener stops it now; a connection that could not be answered is counted out and the next one is served.

**No fork here on purpose.** `os_fork` exists and a pre-forked server is written with it, but how many workers and how they are supervised is an application's decision, not a protocol's. This serves one connection at a time and says so; `http_serve_one` is what a forking loop calls.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L794)

### `http_serve_on`
{: #http-serve-on}

```burxt
function http_serve_on(server: Int, handler: dynamic Handler, limit: Int) -> Int
```

`http_serve` on a socket the caller already listens on — one from `net_listen_any_port`, or one shared by forked workers. Serves until the listener itself is broken (`HTTP_ACCEPT_FAILURES_MAX` failures in a row) and answers how many connections got a response. **A timeout on the listener does not end it** — one timed-out `accept` is one failure, and the next succeeds — so a caller bounds it from its handler or with `os_die_after`. The listener stays open: it is the caller's.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L819)

### `http_serve_on_keeping`
{: #http-serve-on-keeping}

```burxt
function http_serve_on_keeping(server: Int, handler: dynamic Handler, limit: Int,
```

`http_serve_on` with the persistent-connection bounds chosen by the caller.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L825)

### `http_send_request`
{: #http-send-request}

```burxt
function http_send_request(a: Int, b: Int, c: Int, d: Int, port: Int, host: String,
```

One request to a server at a known address, and the response.

**Four octets rather than a hostname.** `dns_resolve_ipv4` in `lib/dns.bx` gives them for a name. This module does not import it, so a program that speaks HTTP to a fixed address reads no system file and asks no nameserver.

`host` is still needed because HTTP/1.1 requires a `Host:` header and a virtual host answers by it — so the name travels even when the address does not come from it.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L853)

### `http_get`
{: #http-get}

```burxt
function http_get(a: Int, b: Int, c: Int, d: Int, port: Int, host: String, path: String)
```

The common case.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L903)

### `http_post`
{: #http-post}

```burxt
function http_post(a: Int, b: Int, c: Int, d: Int, port: Int, host: String, path: String,
```

A POST with a body and a content type.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/http.bx#L910)


{% endraw %}
