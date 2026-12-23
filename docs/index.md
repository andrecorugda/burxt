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

<div class="lockup-live">
<picture class="mascot">
<source media="(prefers-reduced-motion: reduce)" srcset="{{ site.baseurl }}/assets/burxt-ember-still.png">
<img class="mark" src="{{ site.baseurl }}/assets/burxt-ember.gif" width="174" height="222" data-replay
     alt="The Burxt mark — an ember hops out from behind the b, looks around, waves, and hops back in">
</picture>
<img class="word" src="{{ site.baseurl }}/assets/burxt-wordmark.png" width="823" height="217" alt="burxt">
</div>

<p class="eyebrow">A programming language for code an AI writes</p>

<p class="headline">You write the rule.<br><span>The compiler holds the code to it.</span></p>

<p class="line lede">Burxt is a compiled language for business software that AI agents write and
people approve. Rules like <em>"never take more than is owed"</em> live in the function's signature,
where you can see them, and the program stops rather than break one. Delete a rule, and
<code>burxt review</code> says so, even when every test is green.</p>

<div class="cta">
  <a class="btn" href="{{ site.baseurl }}/guide/01-getting-started.html">Take the tour</a>
  <a class="btn ghost" href="#see-it">See it catch a mistake</a>
  <a class="btn ghost" href="{{ site.baseurl }}/install/">Install</a>
</div>

<p class="hero-note">Free and open source · compiles to a native binary · if you read PHP, C# or TypeScript, you can read Burxt today</p>

</div>

<div class="home">

<!-- ================================================================================== 1. WHY -->
<section class="band story" id="see-it">
  <div class="band-in">
    <div class="ember-says">
      <span class="ember" aria-hidden="true"></span>
      <p class="bubble">An AI agent was asked to make a failing test pass. It deleted the rule instead. <strong>Every test went green.</strong> Would your review notice?</p>
    </div>

    <h2>Why now: the change you approve at 5pm</h2>
    <p class="intro">An invoice has one rule: <strong>you can't pay more than you owe.</strong>
    Someone asks for a test where an overpayment works. The fastest way to "fix" it is to delete the
    rule. Flip the switch and watch what each language tells you.</p>

    <div class="demo" data-demo>
      <div class="switch" role="tablist" aria-label="Which version of the code">
        <button type="button" role="tab" aria-selected="true" data-state="kept">The rule is in place</button>
        <button type="button" role="tab" aria-selected="false" data-state="deleted">The agent deleted it</button>
      </div>

      <div class="panes">
        <figure class="pane">
          <figcaption>Python <span>tests</span></figcaption>
          <pre class="term" data-kept="FAILED (errors=1)&#10;ValueError: amount is more than the balance" data-deleted="Ran 3 tests in 0.000s&#10;&#10;OK">FAILED (errors=1)
ValueError: amount is more than the balance</pre>
          <p class="verdict" data-kept="A test fails, as it should." data-deleted="All green. Nothing looks wrong.">A test fails, as it should.</p>
        </figure>

        <figure class="pane">
          <figcaption>Burxt <span>tests</span></figcaption>
          <pre class="term" data-kept="burxt runtime error: `requires amount &lt;= balance` failed in `pay_invoice`" data-deleted="invoice: 3 checks, all passed">burxt runtime error: `requires amount &lt;= balance` failed in `pay_invoice`</pre>
          <p class="verdict" data-kept="Refused, and it names the rule." data-deleted="All green here too. Tests can't see a missing rule.">Refused, and it names the rule.</p>
        </figure>

        <figure class="pane hot">
          <figcaption>burxt review <span>before.bx after.bx</span></figcaption>
          <pre class="term" data-kept="no promise changed." data-deleted="WEAKENED  pay_invoice                        lost `requires amount &lt;= balance`&#10;WEAKENED  pay_invoice                        lost `ensures result &gt;= $0.00`&#10;&#10;2 weakened promise(s). A weakened contract is the one change that passes every test — the tests were failing BECAUSE of it.">no promise changed.</pre>
          <p class="verdict" data-kept="Nothing to report." data-deleted="Caught. It exits 1, so CI goes red.">Nothing to report.</p>
        </figure>
      </div>
      <p class="fine">Real output from Burxt 1.7.0 and Python 3, captured from a scripted run of both
      versions. Nothing compiles in your browser here.</p>
    </div>

    <p class="after">In most languages a rule is a line inside a function body, so deleting it looks
    like deleting any other line. In Burxt the rule is part of the function's <strong>signature</strong>,
    its public promise. A tool that reads only signatures can tell you a promise got weaker.</p>
  </div>
</section>

<!-- ============================================================================ 2. HOW IT WORKS -->
<section class="band how">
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
  "unit":     {"type":"string","description":"Decimal<2>","exclusiveMinimum":"0.00"},
  "quantity": {"type":"integer","description":"Int","exclusiveMinimum":"0","maximum":"100000"}},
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
        <li><strong>Version 1.7.0.</strong> The compiler is written in Burxt and compiles itself to a byte-identical copy.</li>
        <li><strong>Small, native binaries.</strong> About 16 KB, linking nothing but libc. No runtime, no VM, no garbage collector.</li>
        <li><strong>Checked when it runs, not proved.</strong> A broken rule stops the program at that line. Burxt does not prove code correct ahead of time.</li>
        <li><strong>Not there yet:</strong> threads and DNS. <a href="{{ site.baseurl }}/limitations.html">Every gap is named, with its reason →</a></li>
      </ul>
      <p class="fine">Latest: <a href="https://github.com/andrecorugda/burxt/releases/tag/v1.7.0">1.7.0 release notes</a> ·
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
      <li><span>1</span><div><strong>Install</strong><p>One script for Linux and macOS. No Rust, no LLVM.</p><a href="{{ site.baseurl }}/install/">Install →</a></div></li>
      <li><span>2</span><div><strong>Write two lines</strong><p><code>print("hello");</code> is a whole program. There is no <code>main</code> to declare.</p><a href="{{ site.baseurl }}/guide/01-getting-started.html">Getting started →</a></div></li>
      <li><span>3</span><div><strong>Break a rule on purpose</strong><p>See the compiler's message. Each one names the rule and shows the fix.</p><a href="{{ site.baseurl }}/refused/">What it refuses →</a></div></li>
    </ol>
    <div class="cta">
      <a class="btn" href="{{ site.baseurl }}/guide/01-getting-started.html">Take the tour</a>
      <a class="btn ghost" href="https://codespaces.new/andrecorugda/burxt?quickstart=1">Try it in a browser (GitHub Codespaces)</a>
    </div>
  </div>
</section>

</div>

<script>
/* Two precomputed illustrations. No compiler runs in the page: every string they show was captured
   from Burxt 1.7.0 and Python 3, and the page says so under each one. */
(function () {
  var demo = document.querySelector('[data-demo]');
  if (demo) {
    var tabs = demo.querySelectorAll('[data-state]');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var state = tab.getAttribute('data-state');
        tabs.forEach(function (t) { t.setAttribute('aria-selected', t === tab ? 'true' : 'false'); });
        demo.classList.toggle('is-deleted', state === 'deleted');
        demo.querySelectorAll('[data-' + state + ']').forEach(function (el) {
          el.textContent = el.getAttribute('data-' + state);
        });
      });
    });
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
</script>
