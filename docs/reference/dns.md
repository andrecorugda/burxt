---
layout: doc
title: lib/dns.bx
section: reference
description: "A hostname to its IPv4 addresses, in Burxt, over DNS's TCP transport."
---

{% raw %}

# `lib/dns.bx`

A hostname to its IPv4 addresses, in Burxt, over DNS's TCP transport.

```burxt
use "lib/dns.bx";
```

`docs/limitations.md` said "No DNS" because `getaddrinfo` answers a chain of C structs and reading a pointer back out of C's memory is a door Burxt keeps shut. That door is still shut, and this module does not need it: **DNS is a protocol, and it runs over TCP** (RFC 1035 §4.2.2, and RFC 7766 makes TCP support a requirement of every resolver). So this asks the system's own nameserver directly, the one `/etc/resolv.conf` names, with the TCP that `net.bx` already has. No compiler change, no C struct walked; the wall was a caption, not a wall.

```burxt
 use "std/dns.bx";
 match dns_resolve_ipv4("openrouter.ai") {
     Ok(octets) => { ... octets[0], octets[1], octets[2], octets[3] is the first address ... }
     Error(why) => { print_error(why); }
 }
```

What it does, in order: a dotted quad is its own answer; `/etc/hosts` is read next, as every resolver does, so `localhost` needs no network; then each `nameserver` line of `/etc/resolv.conf` is asked in turn, with a 5 second limit each, and the first answer holding an address wins.

**What it does not do**, each named so it is not mistaken for an absence nobody noticed: * **IPv4 only** — A records. `net.bx` connects to IPv4 only, so an AAAA answer could not be used. * **No UDP.** Every resolver must answer over TCP, and it is one connection a lookup. * **No cache and no search domains.** A name is asked as written; `ndots` and `search` lines are

```burxt
 ignored, so a bare `db` is not expanded to `db.example.internal`.
```

* **Windows has no `/etc/resolv.conf`.** `dns_resolve_ipv4_via` takes a nameserver's address. * **No DNSSEC.** The answer is trusted as the nameserver gave it, which is what `getaddrinfo`

```burxt
 does too. TLS checks the certificate against the NAME, so a wrong address fails the handshake
 rather than reaching an impostor.
```

## What is in it
{: #what-is-in-it}

| Name | Kind | What it answers |
|---|---|---|
| [`dns_dotted_quad`](#dns-dotted-quad) | function | `s` as four octets when it is a dotted quad ("93.184.216.34"), otherwise an empty array. |
| [`dns_words`](#dns-words) | function | The words of a line of a system file, with a `#` comment taken off. |
| [`dns_hosts_lookup`](#dns-hosts-lookup) | function | The IPv4 addresses `/etc/hosts`-shaped `text` gives `name`, four octets each, in file order. |
| [`dns_nameservers`](#dns-nameservers) | function | The IPv4 nameservers `/etc/resolv.conf`-shaped `text` names, four octets each, in file order. IPv6 nameservers are skipp |
| [`dns_u16`](#dns-u16) | function | — |
| [`dns_name_ok`](#dns-name-ok) | function | `name` is a name DNS can carry: labels of 1 to 63 bytes, 253 in all, no empty label. |
| [`dns_query`](#dns-query) | function | The query for `name`'s A records with transaction `id`, as it goes on a TCP connection: a two-byte length first (RFC 103 |
| [`dns_at16`](#dns-at16) | function | — |
| [`dns_skip_name`](#dns-skip-name) | function | The index just past the name starting at `at`, or -1 when it runs off the end. A compressed name ends at its two-byte po |
| [`dns_answer`](#dns-answer) | function | The IPv4 addresses in DNS message `m` (without the TCP length) answering transaction `id`, four octets each: every A rec |
| [`dns_resolve_ipv4_via`](#dns-resolve-ipv4-via) | function | Asks the nameserver at a.b.c.d for `name`'s IPv4 addresses. |
| [`dns_resolve_ipv4`](#dns-resolve-ipv4) | function | `name`'s IPv4 addresses, four octets each: a dotted quad as itself, then `/etc/hosts`, then each nameserver of `/etc/res |

## Functions
{: #functions}

### `dns_dotted_quad`
{: #dns-dotted-quad}

```burxt
pure function dns_dotted_quad(s: String) -> [Int] allocates
```

`s` as four octets when it is a dotted quad ("93.184.216.34"), otherwise an empty array.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/dns.bx#L44)

### `dns_words`
{: #dns-words}

```burxt
pure function dns_words(line: String) -> [String] allocates
```

The words of a line of a system file, with a `#` comment taken off.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/dns.bx#L60)

### `dns_hosts_lookup`
{: #dns-hosts-lookup}

```burxt
pure function dns_hosts_lookup(text: String, name: String) -> [Int] allocates
```

The IPv4 addresses `/etc/hosts`-shaped `text` gives `name`, four octets each, in file order.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/dns.bx#L81)

### `dns_nameservers`
{: #dns-nameservers}

```burxt
pure function dns_nameservers(text: String) -> [Int] allocates
```

The IPv4 nameservers `/etc/resolv.conf`-shaped `text` names, four octets each, in file order. IPv6 nameservers are skipped: `net.bx` cannot reach them.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/dns.bx#L110)

### `dns_u16`
{: #dns-u16}

```burxt
pure function dns_u16(n: Int) -> String allocates
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/dns.bx#L128)

### `dns_name_ok`
{: #dns-name-ok}

```burxt
pure function dns_name_ok(name: String) -> Bool
```

`name` is a name DNS can carry: labels of 1 to 63 bytes, 253 in all, no empty label.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/dns.bx#L133)

### `dns_query`
{: #dns-query}

```burxt
pure function dns_query(id: Int, name: String) -> String allocates
```

The query for `name`'s A records with transaction `id`, as it goes on a TCP connection: a two-byte length first (RFC 1035 §4.2.2), then the message.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/dns.bx#L149)

### `dns_at16`
{: #dns-at16}

```burxt
pure function dns_at16(m: String, at: Int) -> Int
```

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/dns.bx#L164)

### `dns_skip_name`
{: #dns-skip-name}

```burxt
pure function dns_skip_name(m: String, start: Int) -> Int
```

The index just past the name starting at `at`, or -1 when it runs off the end. A compressed name ends at its two-byte pointer; the pointer is not followed, because only the end is wanted.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/dns.bx#L170)

### `dns_answer`
{: #dns-answer}

```burxt
pure function dns_answer(m: String, id: Int) -> Result<[Int], String> allocates
```

The IPv4 addresses in DNS message `m` (without the TCP length) answering transaction `id`, four octets each: every A record of the answer section, CNAMEs followed by the nameserver already.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/dns.bx#L189)

### `dns_resolve_ipv4_via`
{: #dns-resolve-ipv4-via}

```burxt
function dns_resolve_ipv4_via(name: String, a: Int, b: Int, c: Int, d: Int) -> Result<[Int], String>
```

Asks the nameserver at a.b.c.d for `name`'s IPv4 addresses.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/dns.bx#L233)

### `dns_resolve_ipv4`
{: #dns-resolve-ipv4}

```burxt
function dns_resolve_ipv4(name: String) -> Result<[Int], String> allocates touches network, input, files
```

`name`'s IPv4 addresses, four octets each: a dotted quad as itself, then `/etc/hosts`, then each nameserver of `/etc/resolv.conf` in turn. The error names every nameserver tried and why each failed, because "could not resolve" alone sends a reader to check the wrong thing.

[Source](https://github.com/andrecorugda/burxt/blob/main/lib/dns.bx#L273)


{% endraw %}
