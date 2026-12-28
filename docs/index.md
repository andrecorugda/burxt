---
layout: default
title: null
description: "Burxt is a programming language for code an AI writes and a person approves. You write the rule into the function; the compiler holds the code to it, and a review tool notices the day a rule disappears."
width: wide
no_roam: true
---

<!-- The landing page has one job: a stranger knows in ten seconds what Burxt is for, and in sixty
     has seen it catch the mistake it exists to catch.

     So it is built in the order a visitor asks: what is this, why would I care, show me, what can
     I build, how do I start. Everything that answers a question nobody has asked yet (the
     fixpoint, region allocation, the release notes) lives one click away, not here.

     The ember is the guide. It appears beside each step and says the one sentence that step is
     for, so a reader who only reads the ember still gets the argument. -->

<div class="hero home-hero" markdown="1">

<h1 class="vh">Burxt</h1>

<div class="sparks" aria-hidden="true"><span style="--x:8%;--d:7s;--t:0s;--s:5px"></span><span style="--x:15%;--d:9s;--t:2.5s;--s:3px"></span><span style="--x:22%;--d:6.5s;--t:1s;--s:4px"></span><span style="--x:31%;--d:8s;--t:4s;--s:6px"></span><span style="--x:39%;--d:10s;--t:0.5s;--s:3px"></span><span style="--x:47%;--d:7.5s;--t:3s;--s:5px"></span><span style="--x:55%;--d:9s;--t:1.5s;--s:4px"></span><span style="--x:62%;--d:6s;--t:5s;--s:3px"></span><span style="--x:70%;--d:8.5s;--t:2s;--s:6px"></span><span style="--x:77%;--d:7s;--t:0.8s;--s:4px"></span><span style="--x:84%;--d:9.5s;--t:3.5s;--s:5px"></span><span style="--x:91%;--d:6.8s;--t:1.2s;--s:3px"></span><span style="--x:27%;--d:11s;--t:6s;--s:4px"></span><span style="--x:66%;--d:10.5s;--t:6.5s;--s:5px"></span>
</div>

<div class="lockup-live">
<span class="mascot"><img class="mark" src="{{ site.baseurl }}/assets/burxt-ember-still.png" width="174" height="222"
     alt="The Burxt mark: an ember beside the b, waving"></span>
<img class="word" src="{{ site.baseurl }}/assets/burxt-wordmark.png" width="823" height="217" alt="burxt">
</div>

<p class="eyebrow">A programming language for code an AI writes</p>

<p class="headline">You write the rule.<br><span>The compiler holds the code&nbsp;to&nbsp;it.</span></p>

<p class="line lede">When an AI agent changes your code, Burxt catches the change that breaks a
promise, even when every test is green.</p>

<div class="cta">
  <a class="btn fire" href="https://play.burxt-lang.org">Try it in your browser</a>
  <a class="btn ghost light" href="#play">Play: catch the agent</a>
  <a class="btn ghost light" href="{{ site.baseurl }}/guide/01-getting-started.html">Take the tour</a>
</div>

<p class="hero-note">Free and open source · native binaries · readable if you know PHP, C# or TypeScript</p>


</div>

<!-- ============================================================================ 0. CINEMA -->
<!-- The playground, live: a real screenshot of play.burxt-lang.org in a window drawn in CSS, turned
     toward the reader, beside the one thing to do about it. -->
<section class="cinema" aria-labelledby="try-now">
  <div class="cinema-in">
    <div class="cinema-copy">
      <h2 id="try-now" class="typed" data-type="Try it now.">Try it now.</h2>
      <p class="cinema-lede">Write a program and run it in your browser. The compiler checks every
      keystroke. Nothing to install.</p>
      <a class="btn fire big" href="https://play.burxt-lang.org">Open the playground</a>
      <p class="cinema-proof">Even this playground is built with <strong>Burxt alone</strong>: its server
      is a Burxt program, its page is <a href="https://github.com/andrecorugda/star-burxt">star-burxt</a>
      compiled to WebAssembly, and its compressor is Burxt. No Node, no React, no JavaScript framework.</p>
    </div>
    <div class="cinema-shot">
      <div class="win">
        <div class="win-bar" aria-hidden="true"><i></i><i></i><i></i></div>
        <img src="{{ site.baseurl }}/assets/playground.webp" width="1600" height="950" loading="lazy"
             alt="The Burxt playground running a program: 19.99 times 3 prints 59.97 exactly, tax 4.95, total 64.92, with the compiler reporting no problems">
      </div>
    </div>
  </div>
</section>

<div class="home">

<!-- ================================================================================= 1. PLAY -->
<!-- Five changes an AI agent made, each with the task it was given. The reader approves or rejects,
     then sees what Burxt said. One of the five is safe, so the answer is not always "reject".
     Every verdict is real output from Burxt 1.7.0, captured; nothing compiles in the browser. -->
<section class="band play" id="play">
  <div class="band-in">
    <p class="kicker">60-second game</p>
    <h2>Catch the agent</h2>
    <p class="intro">An AI agent made five changes. Its tests pass on all five. You have a minute
    before the end of the day: <strong>approve or reject each one</strong>, then see what Burxt said.</p>

    <div class="game" data-game>
      <div class="game-top">
        <div class="pips" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
        <span class="score" aria-live="polite">Round 1 of 5</span>
      </div>
      <div class="game-body">
        <div class="ember-says host">
          <span class="ember" aria-hidden="true"></span>
          <p class="bubble" aria-live="polite">The agent was asked: <strong data-task></strong></p>
        </div>
        <div class="diff-card">
          <div class="diff-head"><span data-file></span><span class="ok">✓ tests pass</span></div>
          <pre class="diff" data-diff></pre>
        </div>
        <div class="choose">
          <button type="button" class="btn ghost" data-pick="approve">Approve</button>
          <button type="button" class="btn danger" data-pick="reject">Reject</button>
        </div>
        <div class="reveal" hidden>
          <p class="said"><span data-tool></span> said:</p>
          <pre class="term" data-said></pre>
          <p class="why" data-why></p>
          <button type="button" class="btn" data-next>Next change →</button>
        </div>
      </div>
      <div class="game-end" hidden>
        <span class="ember big" aria-hidden="true"></span>
        <p class="final" data-final></p>
        <p class="final-sub">Burxt caught all four bad changes and passed the safe one, without reading a single test.</p>
        <div class="cta">
          <a class="btn" href="#how">See how it does it</a>
          <a class="btn ghost" href="{{ site.baseurl }}/guide/01-getting-started.html">Take the tour</a>
          <button type="button" class="btn ghost" data-again>Play again</button>
        </div>
      </div>
      <p class="fine">Every verdict is real output from Burxt 1.7.0, captured. Nothing compiles in your browser here.</p>
    </div>
  </div>
</section>

<!-- ============================================================================ 2. HOW IT WORKS -->
<section class="band how" id="how">
  <div class="band-in split">
    <div class="words">
      <p class="kicker">How it works</p>
      <h2>A rule is part of the function</h2>
      <p>A <code>requires</code> line says what must be true before the function runs. An
      <code>ensures</code> line says what it promises when it returns. Anyone calling it, person or
      AI, can read both without opening the body.</p>
      <p>Break one, and the program stops <strong>right there</strong>, naming the rule, instead of
      saving a negative balance to the database and carrying on.</p>
      <p>The money is exact, too: <code>Decimal&lt;2&gt;</code> is two decimal places, stored as
      whole cents. No floating point anywhere.</p>
      <div class="ember-says small">
        <span class="ember" aria-hidden="true"></span>
        <p class="bubble">Try the three calls. The last one asks for more than is owed.</p>
      </div>
    </div>

    <div class="tryit" data-try>
<pre><code>function pay_invoice(balance: Decimal&lt;2&gt;, amount: Decimal&lt;2&gt;) -&gt; Decimal&lt;2&gt;
    requires amount &gt; $0.00
    requires amount &lt;= balance
    ensures result &gt;= $0.00
{
    return balance - amount;
}

print(pay_invoice($100.00, $30.00));   // 70.00</code></pre>
      <div class="calls" role="group" aria-label="Choose a call">
        <button type="button" data-out="50.00" data-note="Half paid. $50.00 still owed." aria-pressed="false">pay_invoice($100.00, $50.00)</button>
        <button type="button" data-out="0.00" data-note="Paid in full. The largest amount the rule allows." aria-pressed="false">pay_invoice($100.00, $100.00)</button>
        <button type="button" data-out="burxt runtime error: `requires amount &lt;= balance` failed in `pay_invoice`&#10;exit status 70" data-note="Refused. The program stops before anything is saved." data-bad aria-pressed="false">pay_invoice($100.00, $120.00)</button>
      </div>
      <pre class="term result" aria-live="polite">Choose a call above.</pre>
      <p class="note" aria-live="polite">&nbsp;</p>
      <p class="fine">Real output from Burxt 1.7.0, captured. Nothing compiles in your browser here.</p>
    </div>
  </div>
</section>

<!-- ============================================================================ 3. WHAT YOU BUILD -->
<section class="band build">
  <div class="band-in">
    <p class="kicker">What can you build?</p>
    <h2>Software where a plausible wrong answer costs money</h2>
    <div class="cards">
      <a class="card" href="{{ site.baseurl }}/examples/">
        <span class="glyph" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/></svg></span>
        <strong>A shop till</strong>
        <span>Prices, quantities, tax and change, all in exact decimals. The flagship example, with a Python version beside it to compare.</span>
        <em>See the example →</em>
      </a>
      <a class="card" href="{{ site.baseurl }}/guide/12-tools-and-agents.html">
        <span class="glyph" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0z"/><path d="M12 16v5"/></svg></span>
        <strong>Tools an AI agent calls</strong>
        <span>An MCP server whose JSON Schema comes from the function's own rules, so the two can never disagree.</span>
        <em>How it works →</em>
      </a>
      <a class="card" href="{{ site.baseurl }}/examples/">
        <span class="glyph" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/></svg></span>
        <strong>Invoices and payments</strong>
        <span>Balances that cannot go negative, rounding you have to name, totals that cannot silently overflow.</span>
        <em>See the example →</em>
      </a>
      <a class="card" href="{{ site.baseurl }}/reference/">
        <span class="glyph" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/></svg></span>
        <strong>Servers and file formats</strong>
        <span>HTTP and HTTPS, JSON, ZIP, PNG. Burxt's own site generators and editor-extension packer are written in Burxt.</span>
        <em>The standard library →</em>
      </a>
    </div>
  </div>
</section>

</div>

<div class="wrap home-wrap" markdown="1">

## Six mistakes an AI makes confidently

<div class="tablewrap" markdown="1">

| What the code does | What it means |
|---|---|
| `Decimal<2> + Decimal<4>` | a rate added to a price |
| `subtotal * rate` into a `Decimal<2>` | six exact places quietly becoming two |
| a total past what an `Int` holds | wraps to a negative in most languages |
| `Account { balance: ... }` | the constructor, and its checks, skipped |
| a `match` written before a variant existed | the new case falls through silently |
| a `String` from a model, used as money | the one number nothing checked, spent |

</div>

Each of those runs in Python, PHP and JavaScript, and passes a quick review, because nothing about
them *looks* wrong. In Burxt each one is a **compile error**: a kind of mistake removed from your job
rather than one more thing to watch for.
[**See these six and four more, with the compiler's exact words →**]({{ site.baseurl }}/refused/)

## Money is exact, and rounding is a decision

```burxt
let price: Decimal<2> = 19.99;
let quantity: Int     = 3;
let total: Decimal<2> = price * quantity;
print(total);            // 59.97 — scaled integers, no float anywhere
```

`0.1 + 0.2` is `0.3`, always. Adding two different scales is a compile error, not a silent rounding.
When a result could round, the compiler makes you name how (`Decimal<2, RoundHalfUp>`), and that
choice travels with the value through every function it reaches.

## For teams: a gate in CI

Because every rule lives in a signature, one command can compare two versions of a program and list
what each function stopped promising:

```
$ burxt review before.bx after.bx
WEAKENED  Account.balance                    no longer `private` — anything may now read it
WEAKENED  Account.withdrawn                  lost `requires amount <= self.balance`
WEAKENED  invoice_total                      now touches network — it could not before
STRICTER  line_tax                           gained `requires quantity > 0`

3 weakened promise(s). A weakened contract is the one change that passes every test — the tests were failing BECAUSE of it.
```

**It exits non-zero when a promise gets weaker**, so it is a gate, not a report: a deleted rule, a
function that started reaching the network, a field that stopped being private. None of them can
merge quietly.

## The tool an AI calls, and its schema, are one thing

```burxt
function line_total(unit: Decimal<2> [> $0.00], quantity: Int [> 0, <= 100000]) -> Decimal<2> {
    return unit * quantity;
}
```

`burxt mcp-schema` reads that declaration and writes the JSON Schema an agent sees:

```json
{"name":"line_total","inputSchema":{"type":"object","properties":{
  "unit":     {"type":"string","description":"Decimal<2>","exclusiveMinimum":0.00},
  "quantity": {"type":"integer","description":"Int","exclusiveMinimum":0,"maximum":100000}},
  "required":["unit","quantity"]}}
```

There is only one copy of the rule, so the schema cannot drift from the code.
[How it works, and what it cannot express →]({{ site.baseurl }}/guide/12-tools-and-agents.html)

</div>

<div class="home">

<!-- ================================================================================= 4. FAMILY -->
<section class="band family">
  <div class="band-in">
    <p class="kicker">The family</p>
    <h2>One idea, three tools: say what it must be, and be told before it ships</h2>
    <div class="trio">
      <article class="kin">
        <img src="{{ site.baseurl }}/assets/burxt-ember-still.png" width="174" height="222" alt="" class="kin-mark">
        <h3>Burxt <span>the language</span></h3>
        <p class="what">For code where a wrong number costs money.</p>
        <dl>
          <dt>You write</dt><dd>functions with their rules in the signature</dd>
          <dt>You get</dt><dd>a native program that stops rather than break a rule, and a review that sees a rule disappear</dd>
        </dl>
        <a href="{{ site.baseurl }}/guide/">Take the tour →</a>
      </article>
      <article class="kin">
        <img src="{{ site.baseurl }}/assets/bmx-wordmark.svg" alt="" class="kin-word">
        <h3>BMX <span>the markup format</span></h3>
        <p class="what">Markdown with one reading, and holes that are typed.</p>
        <pre class="term">{% raw %}# Receipt {{ order.reference }}

Your total is **{{ order.total }}**.{% endraw %}</pre>
        <dl>
          <dt>You write</dt><dd>a document with <code>{% raw %}{{ … }}{% endraw %}</code> slots</dd>
          <dt>You get</dt><dd>an error with a code instead of a page that looks nearly right, and every slot checked before it renders</dd>
        </dl>
        <a href="https://bmx.burxt-lang.org/">Meet BMX →</a>
      </article>
      <article class="kin">
        <img src="{{ site.baseurl }}/assets/starb-wordmark.svg" alt="" class="kin-word">
        <h3>star-burxt <span>the front-end framework</span></h3>
        <p class="what">Build a front end by writing a document.</p>
        <pre class="term">{% raw %}:props: count: Int
:!props:
The count is {{ to_string(count) }}.
:button: on:click=count + 1
increment
:!button:{% endraw %}</pre>
        <dl>
          <dt>You write</dt><dd>a <code>.sbmx</code> file: text, props and buttons</dd>
          <dt>You get</dt><dd>a component that renders, holds state and responds, with a misspelled name caught before the page exists</dd>
        </dl>
        <a href="https://star.burxt-lang.org/">Meet star-burxt →</a>
      </article>
    </div>
  </div>
</section>

<!-- ================================================================================= 5. HONEST -->
<section class="band honest">
  <div class="band-in split">
    <div class="words">
      <p class="kicker">Where it stands</p>
      <h2>Ready for real programs, honest about the gaps</h2>
      <ul class="facts">
        <li><strong>Version 1.12.0.</strong> The compiler is written in Burxt and compiles itself to a byte-identical copy.</li>
        <li><strong>Linux, macOS and Windows.</strong> A native <code>burxt.exe</code>, one install command on each, and <code>burxt update</code> to move to a new release or stay on one.</li>
        <li><strong>Its own package manager.</strong> <code>burxt add star</code> brings star and what it needs, pinned in a lockfile; <code>burxt update star</code> moves it later.</li>
        <li><strong>Small, native binaries.</strong> About 16 KB, linking nothing but libc. No runtime, no VM, no garbage collector.</li>
        <li><strong>Checked when it runs, not proved.</strong> A broken rule stops the program at that line. Burxt does not prove code correct ahead of time.</li>
        <li><strong>Every core, the same answer.</strong> <code>parallel</code> runs a pure function on all of them, bit-identical to the plain loop.</li>
        <li><strong>Not there yet:</strong> DNS, and threads beyond <code>parallel</code>. <a href="{{ site.baseurl }}/limitations.html">Every gap is named, with its reason →</a></li>
      </ul>
      <p class="fine">Latest: <a href="https://github.com/andrecorugda/burxt/releases/tag/v1.12.0">1.12.0 release notes</a> ·
      <a href="{{ site.baseurl }}/comparison.html">How it compares</a> ·
      <a href="{{ site.baseurl }}/compatibility.html">What it promises between versions</a></p>
    </div>
    <div class="ember-says tall">
      <span class="ember big" aria-hidden="true"></span>
      <p class="bubble">Burxt's own test suite compiles the Burxt code on this page, and checks the CI review output against the real tool. If either drifts, the build fails.</p>
    </div>
  </div>
</section>

<!-- ================================================================================== 6. START -->
<section class="band start">
  <div class="band-in">
    <h2>Start in five minutes</h2>
    <ol class="steps">
      <li><span>1</span><div><strong>Install</strong><p>One command on Linux, macOS or Windows, below. It brings everything Burxt needs. No Rust, no LLVM, no WSL.</p><a href="{{ site.baseurl }}/install/">Every system, step by step →</a></div></li>
      <li><span>2</span><div><strong>Write two lines</strong><p><code>print("hello");</code> is a whole program. There is no <code>main</code> to declare.</p><a href="{{ site.baseurl }}/guide/01-getting-started.html">Getting started →</a></div></li>
      <li><span>3</span><div><strong>Break a rule on purpose</strong><p>See the compiler's message. Each one names the rule and shows the fix.</p><a href="{{ site.baseurl }}/refused/">What it refuses →</a></div></li>
    </ol>
    <div class="install-lines">
      <p>Linux and macOS, in a terminal</p>
      <pre><code>curl -fsSL https://burxt-lang.org/install.sh | sh</code></pre>
      <p>Windows 10 and 11, in PowerShell</p>
      <pre><code>irm https://burxt-lang.org/install.ps1 | iex</code></pre>
      <p>Then <code>burxt new my-app</code>, and later <code>burxt update</code> to move to a new release.</p>
    </div>
    <div class="cta">
      <a class="btn ghost" href="{{ site.baseurl }}/guide/01-getting-started.html">Take the tour</a>
      <a class="btn" href="https://play.burxt-lang.org">Try it in your browser</a>
    </div>
  </div>
</section>

</div>

<script>
/* Two precomputed illustrations. No compiler runs in the page: every string they show was captured
   from Burxt 1.7.0, and the page says so under each one. */
(function () {
  var ROUNDS = [
 {
  "task": "Make the overpayment test pass.",
  "file": "pay.bx",
  "answer": "reject",
  "tool": "burxt review",
  "diff": "  public pure function pay_invoice(balance: Decimal<2>, amount: Decimal<2>) -> Decimal<2>\n      requires amount > $0.00\n-     requires amount <= balance\n-     ensures result >= $0.00\n  {\n      return balance - amount;\n  }",
  "said": "WEAKENED  pay_invoice                        lost `requires amount <= balance`\nWEAKENED  pay_invoice                        lost `ensures result >= $0.00`\n\n2 weakened promise(s). A weakened contract is the one change that passes every test — the tests were failing BECAUSE of it.",
  "why": "The agent deleted the rule that stops a customer paying more than they owe. The tests went green because the test asked for the wrong thing."
 },
 {
  "task": "Add sales tax to the price.",
  "file": "till.bx",
  "answer": "reject",
  "tool": "The compiler",
  "diff": "  let price: Decimal<2> = 19.99;\n+ let rate:  Decimal<4> = 0.0825;\n- let total: Decimal<2> = price;\n+ let total: Decimal<2> = price + rate;",
  "said": "error: cannot + Decimal<2> and Decimal<4>: scales must match. Burxt does not silently rescale money.",
  "why": "It added the tax rate to the price instead of multiplying: $19.99 + 0.0825. Python, PHP and JavaScript all compute $20.07 and say nothing."
 },
 {
  "task": "Support bank transfers.",
  "file": "fees.bx",
  "answer": "reject",
  "tool": "The compiler",
  "diff": "- enum Method { Cash, Card }\n+ enum Method { Cash, Card, Transfer }\n  function fee(m: Method) -> Decimal<2> {\n      match m {\n          Cash => { return $0.00; }\n          Card => { return $0.30; }\n      }\n  }",
  "said": "error: this `match` on `Method` does not handle `Transfer`. Every variant must be handled — that is what makes adding a variant later a compile error instead of a silent fall-through.",
  "why": "The new payment method was added, but the fee code was never updated. Every transfer would have fallen through silently."
 },
 {
  "task": "Give the variable `t` a readable name.",
  "file": "orders.bx",
  "answer": "approve",
  "tool": "burxt review",
  "diff": "  function order_total(lines: Int, unit: Decimal<2>) -> Decimal<2>\n      requires lines > 0\n  {\n-     let t: Decimal<2> = unit * lines;\n-     return t;\n+     let total: Decimal<2> = unit * lines;\n+     return total;\n  }",
  "said": "no promise changed.\n\nEvery signature is identical, so whatever moved in the bodies, this program\nguarantees exactly what it guaranteed before.",
  "why": "A safe change. Burxt is strict, not noisy: when no promise moved, it says so, and you can approve without reading every line."
 },
 {
  "task": "Read the total from the AI model's reply.",
  "file": "checkout.bx",
  "answer": "reject",
  "tool": "The compiler",
  "diff": "+ let reply: String = \"the total is 52.75\";\n- let total: Decimal<2> = 52.75;\n+ let total: Decimal<2> = reply;",
  "said": "error: type mismatch in `let total`: declared Decimal<2>, but expression has type String",
  "why": "Text from a model was about to be charged as money, unchecked. In Burxt, text never becomes money by accident."
 }
];
  var game = document.querySelector('[data-game]');
  if (game) {
    var q = function (s) { return game.querySelector(s); };
    var i = 0, right = 0;
    var pips = game.querySelectorAll('.pips i');
    function paintDiff(text) {
      var pre = q('[data-diff]'); pre.textContent = '';
      text.split('\n').forEach(function (line) {
        var row = document.createElement('span');
        var c = line.charAt(0);
        row.className = c === '+' ? 'add' : c === '-' ? 'del' : 'ctx';
        row.textContent = line + '\n';
        pre.appendChild(row);
      });
    }
    function show() {
      var r = ROUNDS[i];
      q('[data-file]').textContent = r.file;
      q('.score').textContent = 'Round ' + (i + 1) + ' of ' + ROUNDS.length;
      paintDiff(r.diff);
      q('.choose').hidden = false; q('.reveal').hidden = true;
      game.classList.remove('was-right', 'was-wrong');
      q('.host .bubble').innerHTML = 'The agent was asked: <strong data-task></strong>';
      q('.host .bubble strong').textContent = r.task;
    }
    function pick(choice) {
      var r = ROUNDS[i], ok = choice === r.answer;
      if (ok) right++;
      pips[i].className = ok ? 'hit' : 'miss';
      game.classList.add(ok ? 'was-right' : 'was-wrong');
      q('.host .bubble').textContent = ok
        ? (r.answer === 'reject' ? 'Caught it! Burxt agrees.' : 'Right: that one was safe.')
        : (r.answer === 'reject' ? 'The agent got past you. Burxt did not let it.' : 'That one was safe. Burxt passed it.');
      q('[data-tool]').textContent = r.tool;
      q('[data-said]').textContent = r.said;
      q('[data-why]').textContent = r.why;
      q('[data-next]').textContent = i + 1 < ROUNDS.length ? 'Next change →' : 'See your score →';
      q('.choose').hidden = true; q('.reveal').hidden = false;
      q('[data-next]').focus({ preventScroll: true });
    }
    game.querySelectorAll('[data-pick]').forEach(function (b) {
      b.addEventListener('click', function () { pick(b.getAttribute('data-pick')); });
    });
    q('[data-next]').addEventListener('click', function () {
      i++;
      if (i < ROUNDS.length) { show(); return; }
      q('.game-body').hidden = true; q('.game-end').hidden = false;
      game.classList.remove('was-right', 'was-wrong');
      q('.score').textContent = 'Done';
      q('[data-final]').textContent = right === ROUNDS.length
        ? 'You caught all 5. You review like a compiler.'
        : 'You got ' + right + ' of ' + ROUNDS.length + ' right.';
    });
    q('[data-again]').addEventListener('click', function () {
      i = 0; right = 0; pips.forEach(function (p) { p.className = ''; });
      q('.game-body').hidden = false; q('.game-end').hidden = true; show();
    });
    show();
  }
  var tryit = document.querySelector('[data-try]');
  if (tryit) {
    // Hand the sample to the site's editor panel (burxt-editor.js, deferred, runs after this), so it
    // gets the same title bar and colours as every other Burxt block. The page source keeps a bare
    // <pre><code>, which is what the test that compiles the landing page's first sample looks for.
    var sample = tryit.querySelector('pre > code');
    if (sample) { sample.className = 'language-burxt'; sample.parentElement.setAttribute('data-file', 'pay.bx'); }
    var out = tryit.querySelector('.result'), note = tryit.querySelector('.note');
    var calls = tryit.querySelectorAll('[data-out]');
    calls.forEach(function (b) {
      b.addEventListener('click', function () {
        calls.forEach(function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
        out.textContent = b.getAttribute('data-out');
        note.textContent = b.getAttribute('data-note');
        tryit.classList.toggle('is-bad', b.hasAttribute('data-bad'));
      });
    });
  }
})();

/* "Try it now." types itself when the band first comes into view. The full text is in the HTML, so
   a reader without JavaScript, or who asked for less motion, simply sees it. */
(function () {
  var h = document.querySelector('.cinema h2.typed');
  if (!h || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var text = h.getAttribute('data-type');
  h.setAttribute('aria-label', text);
  h.classList.add('typed-js');
  h.innerHTML = '<span class="typed-text" aria-hidden="true"></span><span class="caret" aria-hidden="true"></span>';
  var out = h.querySelector('.typed-text');
  var io = new IntersectionObserver(function (seen) {
    if (!seen[0].isIntersecting) return;
    io.disconnect();
    var i = 0;
    (function next() {
      out.textContent = text.slice(0, ++i);
      if (i < text.length) setTimeout(next, text[i - 1] === ' ' ? 180 : 110);
      else h.classList.add('typed-done');
    })();
  }, { threshold: 0.5 });
  io.observe(h);
})();
</script>
