---
layout: default
title: null
description: "Burxt is a programming language for code an AI writes and a person approves. You write the rule into the function; the compiler holds the code to it, and a review tool notices the day a rule disappears."
width: wide
no_roam: true
---

<!-- The landing page has one job: a stranger knows in ten seconds what Burxt is for, and in sixty
     has seen it catch the mistake it exists to catch.

     Its second job: show what Burxt BUILT, so a visitor can see it rather than take it on trust.
     The order: what is this; the system of things made in Burxt (the one memorable picture);
     seven technologies, each an ordinary object you can operate; the benchmarks as scenes; the
     bodies of the system, each with its own machine; then the game, and how to start. Every
     message a machine shows is real tool output and every number is quoted from the page it links.

     Ember is the guide and the runner: Ember alone (burxt-ember-alone.png, no letters beside it)
     stands at the centre of the system, runs at the head of Burxt's bar in every race, and speaks
     beside the steps. The logo, ember and b together, appears only where the logo belongs. -->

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

<!-- The hand: the one roughen filter every drawn frame on this page uses (site.css, "the hand").
     It bends the frame's ink line a pixel or two, so it reads as drawn rather than ruled. Frames are
     pseudo-elements, so no text is ever filtered. Beside it, Ember's rocket: drawn once, used by the
     still pictures of the flight, the hole and Black Hole up close (the 3D world draws its own). -->
<svg class="hand-defs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute">
  <filter id="hand-rough" x="-4%" y="-4%" width="108%" height="108%">
    <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="11"/>
    <feDisplacementMap in="SourceGraphic" scale="3.2"/>
  </filter>
  <symbol id="rocket" viewBox="0 0 100 210">
    <defs>
      <linearGradient id="rk-flame" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffffff"/><stop offset=".25" stop-color="#ffd0a8"/>
        <stop offset=".6" stop-color="#ff8a4c"/><stop offset="1" stop-color="#e8512a" stop-opacity="0"/>
      </linearGradient>
      <clipPath id="rk-window"><circle cx="50" cy="80" r="16"/></clipPath>
    </defs>
    <path d="M36 158 Q50 214 64 158 Z" fill="url(#rk-flame)"/>
    <path d="M28 118 Q8 140 12 170 L33 152 Z M72 118 Q92 140 88 170 L67 152 Z" fill="#e8512a" stroke="#1d1d1f" stroke-width="3" stroke-linejoin="round"/>
    <rect x="37" y="148" width="26" height="12" rx="4" fill="#3a2a30" stroke="#1d1d1f" stroke-width="3"/>
    <path d="M50 6 C79 30 81 72 76 150 Q50 160 24 150 C19 72 21 30 50 6 Z" fill="#fff4ec" stroke="#1d1d1f" stroke-width="3"/>
    <path d="M24 126 Q50 134 76 126 L76 137 Q50 145 24 137 Z M33 34 Q50 40 67 34 L70 42 Q50 49 30 42 Z" fill="#e8512a"/>
    <circle cx="50" cy="80" r="19" fill="#1a0f1f" stroke="#e8512a" stroke-width="5"/>
    <image href="{{ site.baseurl }}/assets/burxt-ember-alone.png" x="39" y="66" width="22" height="41" clip-path="url(#rk-window)"/>
    <path d="M38 72 A14 14 0 0 1 52 66" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
    <circle cx="50" cy="80" r="21.5" fill="none" stroke="#1d1d1f" stroke-width="2"/>
  </symbol>
</svg>

<!-- ==================================================================================== STORY -->
<!-- Four short scenes that play as they scroll into view: a joke at a slogan, then three true
     things. The page source is the FINISHED state of every scene; a script arms a scene (sets it to
     its first frame) only where it can also play it, so without JavaScript, or with motion reduced,
     every scene reads as a still picture with its words.

     What each line rests on:
     - "smaller than any gzip": measured 2026-12-29, three corpora, gzip -9 vs Black Hole (11-39%).
     - "arrives up to a third sooner": comet's README, first load in Chromium on four throttled real
       network profiles, 25-37%, unpacking included. NOT faster unpacking: Black Hole unpacks slower
       than gzip and xz, and the scene says so.
     - "every bit, exactly": blackhole_pack unpacks its own output with the real decoder and compares
       every byte before returning it (lib/blackhole.bx), or stores the data as it is.
     - universes: N12 §2. Every block releases what nothing outside can reach in one pointer
       assignment (guide 4); a `parallel` call runs in its own arena, freed in one move, with only its
       result copied home. A plain call does NOT copy its result home today (that is M17,
       specified, not built): it builds what it returns where its caller can keep it. -->
<section class="story" aria-label="Four claims, played as you scroll">

  <div class="shot shot-fast" data-shot data-world="flight">
    <div class="space" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <svg class="flyer rocket2d" viewBox="0 0 100 210" aria-hidden="true" focusable="false"><use href="#rocket"/></svg>
    <div class="shot-words">
      <p class="shot-line">Stupidly fast?</p>
      <p class="shot-line big">In Burxt, fast is just a side&nbsp;effect.</p>
      <p class="shot-sub">The only one you don't have to declare. (The races are further down, run on
      a machine we name.)</p>
    </div>
  </div>

  <div class="shot shot-hole" data-shot data-world="hole">
    <div class="space" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <div class="hole" aria-hidden="true">
      <span class="disc"></span>
      <span class="crumb c1">&lt;html&gt;</span><span class="crumb c2">0x61736d</span><span class="crumb c3">function</span><span class="crumb c4">{ "total" }</span><span class="crumb c5">0101 1100</span>
      <svg class="flyer caught rocket2d" viewBox="0 0 100 210" aria-hidden="true" focusable="false"><use href="#rocket"/></svg>
    </div>
    <div class="shot-words">
      <p class="shot-line">Lightweight?</p>
      <p class="shot-line big">Wait till you meet Black&nbsp;Hole.</p>
      <p class="shot-sub">Burxt's own compressor. Smaller than any gzip: <strong>39% smaller</strong>
      on our playground's page. gzip is still what most of the web sends, and Black Hole
      gets that page there <strong>up to a third sooner</strong> on real, throttled networks.</p>
      <p class="shot-sub">And every Black Hole file says up front how much memory it will need, so a
      hostile one is refused before it is opened.</p>
      <p class="shot-fine">It unpacks more slowly than gzip; it just has far less to send.
      <a href="#inside-black-hole">How it works →</a></p>
    </div>
  </div>

  <div class="shot shot-bits" data-shot data-world="bits">
    <div class="bits" aria-hidden="true">
      <p class="bits-row b-in"><span>went in</span><b>01000010</b><b>01110101</b><b>01110010</b><b>01111000</b></p>
      <p class="bits-row b-out"><span>came out</span><b>01000010</b><b>01110101</b><b>01110010</b><b>01111000</b></p>
      <p class="bits-row b-ok"><span></span><b>✓</b><b>✓</b><b>✓</b><b>✓</b></p>
    </div>
    <div class="shot-words">
      <p class="shot-line big">Out the other side: every bit, exactly.</p>
      <p class="shot-sub">Before Black Hole keeps a file, it unpacks it with the real decoder and
      compares every byte with what went in. One wrong byte, and it stores the data as it is
      instead. Lossless isn't a hope here; it's checked on every file.</p>
    </div>
  </div>

  <div class="shot shot-universes" data-shot data-world="universes">
    <div class="universes" aria-hidden="true">
      <div class="uni-step s1"><span class="split"><i></i><b></b><i></i></span><em>one world splits along a seam of light: a universe per core</em></div>
      <div class="uni-step s2"><span class="bubbles popped"><i></i><i></i><i></i></span><em>each one pops: all its space goes at once</em></div>
      <div class="uni-step s3"><img src="{{ site.baseurl }}/assets/burxt-ember-alone.png" width="92" height="171" alt=""><span class="answer">42</span><em>only the answer comes home</em></div>
    </div>
    <div class="shot-words">
      <p class="shot-line">No garbage collector?</p>
      <p class="shot-line big">Every core gets its own universe.</p>
      <p class="shot-sub">Every block in Burxt is scratch space. When it ends, everything it built
      that nothing outside can reach vanishes in one move: one pointer assignment. Nothing is traced,
      nothing is counted, and nothing pauses.</p>
      <p class="shot-sub"><code>parallel</code> takes it all the way. Each call runs in a universe of
      its own, on its own core, sealed off from the others. When the work is done, that universe pops,
      all of its space at once, and only the answer comes home. No universe keeps anything, so the
      answer is the same, bit for bit, on one core or twenty-two.</p>
      <div class="uni-row" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
    </div>
  </div>

</section>


<!-- ================================================================================ THE SYSTEM -->
<!-- Burxt at the centre, and what is built in Burxt going round it. Only things that exist, each
     with the version its own repository declares. The orbit is a list: a screen reader hears four
     links in order, and with motion reduced, or on a phone, the bodies sit still and stay readable.
     Each body links to the place on this page where it is shown working. -->
<section class="cosmos" aria-labelledby="cosmos-h" data-world="orrery">
  <div class="cosmos-in">
    <div class="cosmos-copy">
      <h2 id="cosmos-h">One language, and what it has made</h2>
      <p>Burxt is the centre of a small system. A compressor, a document format, a front-end
      framework and a playground go round it, and each is built in Burxt. Each one is shown working
      further down this page.</p>
      <p class="cosmos-hint">Hover or focus the system to stop it.</p>
    </div>
    <div class="orrery">
      <div class="sun">
        <img src="{{ site.baseurl }}/assets/burxt-ember-alone.png" width="92" height="171" alt="">
        <p><strong>Burxt</strong> {{ site.burxt_version }}<br>the language</p>
      </div>
      <ul class="orbits" aria-label="Built in Burxt">
        <li class="body bh" style="--f:.36; --a0:200deg; --d:80s">
          <div class="arm"><a href="#blackhole"><span class="globe" aria-hidden="true"></span><span class="tag"><strong>Black Hole</strong>a compressor, in the standard library</span></a></div>
        </li>
        <li class="body bmx" style="--f:.54; --a0:320deg; --d:110s">
          <div class="arm"><a href="#bmx"><span class="globe" aria-hidden="true"></span><span class="tag"><strong>BMX 0.12</strong>documents into HTML</span></a></div>
        </li>
        <li class="body star" style="--f:.70; --a0:60deg; --d:140s">
          <div class="arm"><a href="#star"><span class="globe" aria-hidden="true"></span><span class="tag"><strong>star 0.4</strong>apps from documents</span></a></div>
        </li>
        <li class="body comet" style="--f:.86; --a0:145deg; --d:180s">
          <div class="arm"><a href="#comet"><span class="globe" aria-hidden="true"></span><span class="tag"><strong>comet</strong>all of it, live</span></a></div>
        </li>
      </ul>
    </div>
  </div>
</section>

<!-- ======================================================================== WHAT IS INSIDE -->
<!-- Seven things Burxt built, each explained by an ordinary object you can operate. The guide uses
     the same objects (the receipt, coins, the passport, the tray), so a reader who follows a link
     meets the picture they already have.

     Every machine is radio buttons and CSS: it works with JavaScript off, and the arrow keys move
     between its choices. Every message a machine shows is real output, captured from the compiler
     built from this repository at 1.12.0, and every number is quoted from the page it links to. -->
<section class="inside" id="inside" aria-labelledby="inside-h">
  <div class="inside-in">
    <h2 id="inside-h">Seven ordinary things, and what Burxt built from each</h2>
    <p class="inside-lede">Burxt has its own way of handling memory, numbers, effects, threads and
    compression. Each one is shown below as a small object you can operate. Press its buttons; the
    messages are the compiler's own.</p>
    <ol class="shelf">
      <li><a href="#how"><span class="shelf-n">1</span><span class="shelf-thing">A signed receipt</span><span class="shelf-what">contracts</span></a></li>
      <li><a href="#numbers"><span class="shelf-n">2</span><span class="shelf-thing">A till roll</span><span class="shelf-what">exact numbers</span></a></li>
      <li><a href="#effects"><span class="shelf-n">3</span><span class="shelf-thing">A passport</span><span class="shelf-what">effects</span></a></li>
      <li><a href="#memory"><span class="shelf-n">4</span><span class="shelf-thing">A tray</span><span class="shelf-what">memory, no collector</span></a></li>
      <li><a href="#parallel"><span class="shelf-n">5</span><span class="shelf-thing">Checkout lanes</span><span class="shelf-what">parallel</span></a></li>
      <li><a href="#blackhole"><span class="shelf-n">6</span><span class="shelf-thing">A sealed parcel</span><span class="shelf-what">Black Hole</span></a></li>
      <li><a href="#speed"><span class="shelf-n">7</span><span class="shelf-thing">A seatbelt</span><span class="shelf-what">checks that stay on</span></a></li>
    </ol>
  </div>
</section>

<div class="home">

<!-- =========================================================================== 1. CONTRACTS -->
<!-- The pay_invoice sample below is the first bare pre-and-code pair in this file, and must stay
     first: `the_landing_page_code_compiles` finds it by that literal and compiles it. -->
<section class="band thing" id="how" aria-labelledby="t-receipt">
  <div class="band-in thing-in">
    <div class="thing-words">
      <p class="thing-no"><span>1</span> Contracts</p>
      <h2 id="t-receipt">A receipt with two signatures</h2>
      <p>A courier's receipt says what you handed over and what came back. A Burxt function carries
      the same two halves in its signature: <code>requires</code> is what the caller promises,
      <code>ensures</code> is what the function promises back.</p>
      <p>Break one and the program stops <strong>at that line</strong>, quoting the rule, before a
      wrong balance reaches the database. No build mode turns the checks off.</p>
      <p class="thing-honest">They are checked while the program runs. Burxt does not prove them
      ahead of time.</p>
      <p class="thing-more"><a href="{{ site.baseurl }}/guide/05-contracts.html">Contracts, in the guide →</a></p>
    </div>

    <div class="machine">
      <p class="scenario">An invoice for $100.00. <strong>Choose a payment.</strong></p>
      <fieldset class="seg">
        <legend class="vh">Payment</legend>
        <input type="radio" name="m-receipt" id="m-receipt-1" class="t1" checked><label for="m-receipt-1">$50.00</label>
        <input type="radio" name="m-receipt" id="m-receipt-2" class="t2"><label for="m-receipt-2">$100.00</label>
        <input type="radio" name="m-receipt" id="m-receipt-3" class="t3"><label for="m-receipt-3">$120.00</label>
      </fieldset>

      <div class="stage">
        <div class="v v1">
          <div class="slip">
            <p class="slip-head"><span>pay_invoice</span><span>balance $100.00 · amount $50.00</span></p>
            <p class="slip-side">The caller signs</p>
            <ul class="sig"><li class="ok"><code>requires amount &gt; $0.00</code></li><li class="ok"><code>requires amount &lt;= balance</code></li></ul>
            <p class="slip-side">The function signs</p>
            <ul class="sig"><li class="ok"><code>ensures result &gt;= $0.00</code></li></ul>
            <p class="slip-foot">Still owed <strong>$50.00</strong></p>
          </div>
          <pre class="term">50.00</pre>
        </div>
        <div class="v v2">
          <div class="slip">
            <p class="slip-head"><span>pay_invoice</span><span>balance $100.00 · amount $100.00</span></p>
            <p class="slip-side">The caller signs</p>
            <ul class="sig"><li class="ok"><code>requires amount &gt; $0.00</code></li><li class="ok"><code>requires amount &lt;= balance</code></li></ul>
            <p class="slip-side">The function signs</p>
            <ul class="sig"><li class="ok"><code>ensures result &gt;= $0.00</code></li></ul>
            <p class="slip-foot">Paid in full: the largest amount the rule allows</p>
          </div>
          <pre class="term">0.00</pre>
        </div>
        <div class="v v3">
          <div class="slip is-refused">
            <p class="slip-head"><span>pay_invoice</span><span>balance $100.00 · amount $120.00</span></p>
            <p class="slip-side">The caller signs</p>
            <ul class="sig"><li class="ok"><code>requires amount &gt; $0.00</code></li><li class="no"><code>requires amount &lt;= balance</code> <em>stopped here</em></li></ul>
            <p class="slip-side">The function signs</p>
            <ul class="sig"><li class="unreached"><code>ensures result &gt;= $0.00</code> <em>never reached</em></li></ul>
            <p class="slip-foot">Nothing was saved</p>
          </div>
          <pre class="term is-bad">burxt runtime error: `requires amount &lt;= balance` failed in `pay_invoice`
exit status 70</pre>
        </div>
      </div>

<pre><code>function pay_invoice(balance: Decimal&lt;2&gt;, amount: Decimal&lt;2&gt;) -&gt; Decimal&lt;2&gt;
    requires amount &gt; $0.00
    requires amount &lt;= balance
    ensures result &gt;= $0.00
{
    return balance - amount;
}

print(pay_invoice($100.00, $30.00));   // 70.00</code></pre>
    </div>
  </div>
</section>

<!-- ========================================================================= 2. EXACT NUMBERS -->
<section class="band thing" id="numbers" aria-labelledby="t-till">
  <div class="band-in thing-in">
    <div class="thing-words">
      <p class="thing-no"><span>2</span> Exact numbers</p>
      <h2 id="t-till">A till roll that never loses a cent</h2>
      <p>A float is water: pour it from glass to glass and a drop stays behind. Money in Burxt is
      coins. <code>Decimal&lt;2&gt;</code> is a count of cents, so there is nothing smaller than a
      cent to lose.</p>
      <p>There are no binary floats at all. Adding two scales is a compile error, and a number too
      big for its type stops the program instead of wrapping around to a negative.</p>
      <p class="thing-more"><a href="{{ site.baseurl }}/guide/02-numbers-and-money.html">Numbers and money, in the guide →</a></p>
    </div>

    <div class="machine">
      <p class="scenario">Three items at $1.10. <strong>Ring them up.</strong></p>
      <fieldset class="seg">
        <legend class="vh">Ring them up</legend>
        <input type="radio" name="m-till" id="m-till-1" class="t1" checked><label for="m-till-1">With a float</label>
        <input type="radio" name="m-till" id="m-till-2" class="t2"><label for="m-till-2">In Burxt</label>
        <input type="radio" name="m-till" id="m-till-3" class="t3"><label for="m-till-3">Add the tax rate</label>
        <input type="radio" name="m-till" id="m-till-4" class="t4"><label for="m-till-4">Past the top</label>
      </fieldset>

      <div class="stage">
        <div class="v v1">
          <div class="roll">
            <p class="roll-line"><span>3 × 1.10</span><span></span></p>
            <p class="roll-total is-wrong"><span>Total</span><span>3.3000000000000003</span></p>
            <p class="roll-note">What JavaScript and Python store for <code>1.10 * 3</code>. The screen
            rounds it to 3.30; the ledger keeps the rest.</p>
          </div>
        </div>
        <div class="v v2">
          <div class="roll">
            <p class="roll-line"><span>3 × 1.10</span><span></span></p>
            <p class="roll-total"><span>Total</span><span>3.30</span></p>
            <p class="coins" aria-label="330 cents"><i></i><i></i><i></i><b>330 cents, counted, not poured</b></p>
          </div>
          <pre class="term">3.30</pre>
        </div>
        <div class="v v3">
          <div class="roll">
            <p class="roll-line"><span>price</span><span>Decimal&lt;2&gt;</span></p>
            <p class="roll-line"><span>+ rate 0.0825</span><span>Decimal&lt;4&gt;</span></p>
            <p class="roll-total is-wrong"><span>Total</span><span>refused</span></p>
            <p class="roll-note">A tax rate added to a price instead of multiplied. Python and
            JavaScript print 1.1825 and say nothing.</p>
          </div>
          <pre class="term is-bad">error: cannot + Decimal&lt;2&gt; and Decimal&lt;4&gt;: scales must match. Burxt does not silently rescale money.</pre>
        </div>
        <div class="v v4">
          <div class="roll">
            <p class="roll-line"><span>9,223,372,036,854,775,807</span><span>the largest Int</span></p>
            <p class="roll-line"><span>+ 1</span><span></span></p>
            <p class="roll-total is-wrong"><span>Total</span><span>stopped</span></p>
            <p class="roll-note">In Java and Go this wraps to −9,223,372,036,854,775,808 and the
            program carries on.</p>
          </div>
          <pre class="term is-bad">burxt runtime error: arithmetic overflow — the exact result no longer fits in the value range</pre>
        </div>
      </div>

<pre data-file="till.bx"><code class="language-burxt">let price: Decimal&lt;2&gt; = 1.10;
let total: Decimal&lt;2&gt; = price * 3;
print(total);                    // 3.30, always</code></pre>
    </div>
  </div>
</section>

<!-- ================================================================================ 3. EFFECTS -->
<section class="band thing" id="effects" aria-labelledby="t-passport">
  <div class="band-in thing-in">
    <div class="thing-words">
      <p class="thing-no"><span>3</span> Effects</p>
      <h2 id="t-passport">A passport with stamps</h2>
      <p>A signature is a function's passport, and Burxt adds the stamps: what it may reach.
      <code>touches files</code>, <code>network</code>, <code>clock</code>, <code>commands</code>,
      <code>input</code>, <code>model</code>. Six, and no more.</p>
      <p>A function with no stamps may not reach the world at all. If a change makes it read a file,
      it stops compiling until the stamp is written, so a reviewer sees it in the diff.
      <code>pure</code> is the empty passport, promised.</p>
      <p class="thing-more"><a href="{{ site.baseurl }}/guide/06-effects.html">Effects, in the guide →</a></p>
    </div>

    <div class="machine">
      <p class="scenario">An agent was asked to read the tax rate from a file. <strong>Follow the change.</strong></p>
      <fieldset class="seg">
        <legend class="vh">Follow the change</legend>
        <input type="radio" name="m-pass" id="m-pass-1" class="t1" checked><label for="m-pass-1">Before</label>
        <input type="radio" name="m-pass" id="m-pass-2" class="t2"><label for="m-pass-2">The agent's change</label>
        <input type="radio" name="m-pass" id="m-pass-3" class="t3"><label for="m-pass-3">Stamped</label>
      </fieldset>

      <div class="stage">
        <div class="v v1">
          <div class="passport">
            <div class="pp-id"><span class="pp-photo" aria-hidden="true">ƒ</span><p><strong>invoice_total</strong><br>may reach: nothing</p></div>
            <ul class="pp-stamps" aria-label="Stamps">
              <li>files</li><li>network</li><li>clock</li><li>commands</li><li>input</li><li>model</li>
            </ul>
          </div>
          <p class="stage-note">No stamps: <code>invoice_total</code> may not read a file, run a program, ask the clock or speak to the network, and it compiles.</p>
        </div>
        <div class="v v2">
          <div class="passport">
            <div class="pp-id"><span class="pp-photo" aria-hidden="true">ƒ</span><p><strong>invoice_total</strong><br>may reach: nothing</p></div>
            <ul class="pp-stamps" aria-label="Stamps">
              <li class="missing">files</li><li>network</li><li>clock</li><li>commands</li><li>input</li><li>model</li>
            </ul>
          </div>
          <pre class="diff"><span class="add">+     let rate: String = read_file("rate.txt");</span></pre>
          <pre class="term is-bad">error: `read_file` touches files, but `invoice_total` does not say it does. Add `touches files` to `invoice_total`'s signature — so anyone reading it can see what this call can reach — or stop calling `read_file`.</pre>
        </div>
        <div class="v v3">
          <div class="passport">
            <div class="pp-id"><span class="pp-photo" aria-hidden="true">ƒ</span><p><strong>invoice_total</strong><br>may reach: files</p></div>
            <ul class="pp-stamps" aria-label="Stamps">
              <li class="inked">files</li><li>network</li><li>clock</li><li>commands</li><li>input</li><li>model</li>
            </ul>
          </div>
<pre data-file="invoice.bx"><code class="language-burxt">function invoice_total(net: Decimal&lt;2&gt;) -&gt; Decimal&lt;2&gt; touches files {
    let rate: String = read_file("rate.txt");
    return net;
}</code></pre>
          <p class="stage-note">Now the stamp is in the signature, and every caller must carry it too.</p>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- ================================================================================= 4. MEMORY -->
<section class="band thing" id="memory" aria-labelledby="t-tray">
  <div class="band-in thing-in">
    <div class="thing-words">
      <p class="thing-no"><span>4</span> Memory, with no garbage collector</p>
      <h2 id="t-tray">A tray, tipped in one motion</h2>
      <p>In a cafeteria nobody walks the room deciding which fork is still needed. You pile things on
      a tray and tip the whole tray at the door. Every Burxt block is a tray: what was built inside
      it and cannot be reached from outside is released at its closing brace.</p>
      <p>Releasing is <strong>one pointer assignment</strong>, whether the block built three values
      or three million. No garbage collector, no reference counts, no pauses, and nothing to write.</p>
      <p class="thing-more"><a href="{{ site.baseurl }}/guide/04-memory.html">Memory, in the guide →</a></p>
    </div>

    <div class="machine">
      <p class="scenario">A loop builds 100,000 strings, one per row. <strong>Watch the memory.</strong></p>
      <fieldset class="seg">
        <legend class="vh">Watch the memory</legend>
        <input type="radio" name="m-tray" id="m-tray-1" class="t1" checked><label for="m-tray-1">Nothing leaves</label>
        <input type="radio" name="m-tray" id="m-tray-2" class="t2"><label for="m-tray-2">One string leaves</label>
        <input type="radio" name="m-tray" id="m-tray-3" class="t3"><label for="m-tray-3">Return it from a region</label>
      </fieldset>

      <div class="stage">
        <div class="v v1">
          <div class="tray-scene">
            <div class="tray is-tipping" aria-hidden="true"><i></i><i></i><i></i></div>
            <div class="gauge"><span class="gauge-fill" style="--w:27%"></span></div>
            <p class="gauge-read"><strong>1,408 KB, flat</strong> · each row's tray is tipped as the loop goes round</p>
          </div>
        </div>
        <div class="v v2">
          <div class="tray-scene">
            <div class="tray is-piling" aria-hidden="true"><i></i><i></i><i></i></div>
            <div class="gauge"><span class="gauge-fill is-climbing" style="--w:100%"></span></div>
            <p class="gauge-read"><strong>5,280 KB and climbing</strong> · the block keeps its memory
            rather than free something you can still reach. The failure is memory, never a dangling pointer.</p>
          </div>
          <pre class="diff"><span class="add">+     last = label;                    // the string now outlives the loop</span></pre>
        </div>
        <div class="v v3">
          <div class="tray-scene">
            <div class="tray is-blocked" aria-hidden="true"><i></i><i></i><i></i></div>
            <p class="gauge-read"><strong>Refused while compiling.</strong> A value built on a tray
            cannot leave with you: its storage would be gone.</p>
          </div>
          <pre class="diff"><span class="ctx">  region inner {</span><span class="ctx">      let s: String = "secret-" + to_string(tag);</span><span class="add">+     return s;</span><span class="ctx">  }</span></pre>
          <pre class="term is-bad">error: cannot return this String: it was built inside a `region` block, which releases at its closing brace, so its storage would not outlive the call. Move the allocation out of the `region` block, or return a scalar summary.</pre>
        </div>
      </div>

<pre data-file="rows.bx"><code class="language-burxt">let mutable width: Int = 0;
let mutable i: Int = 0;
while i &lt; 100000 {
    let label: String = "row {i}";  // on the tray
    width = len(label);             // only a number leaves
    i += 1;
}</code></pre>
    </div>
  </div>
</section>

<!-- =============================================================================== 5. PARALLEL -->
<section class="band thing" id="parallel" aria-labelledby="t-lanes">
  <div class="band-in thing-in">
    <div class="thing-words">
      <p class="thing-no"><span>5</span> Parallel</p>
      <h2 id="t-lanes">Checkout lanes that ring up the same total</h2>
      <p>Open every lane in a shop and hand each one a basket. Because a <code>pure</code> function
      cannot write anything another call can see, Burxt can run one on every core with no locks:
      <code>parallel score(10, ns)</code>.</p>
      <p>The answers come back in the order the baskets went out, and they are <strong>the same, bit
      for bit, as the plain loop</strong>, on 1 core or 64. In WebAssembly the same code runs on one
      thread, with the same answers.</p>
      <p class="thing-more"><a href="{{ site.baseurl }}/guide/06-effects.html">Parallel, in the guide →</a></p>
    </div>

    <div class="machine">
      <p class="scenario">One pure function, 44 baskets of work, a 22-core machine. <strong>Open lanes.</strong></p>
      <fieldset class="seg">
        <legend class="vh">Open lanes</legend>
        <input type="radio" name="m-lanes" id="m-lanes-1" class="t1" checked><label for="m-lanes-1">1 lane</label>
        <input type="radio" name="m-lanes" id="m-lanes-2" class="t2"><label for="m-lanes-2">4 lanes</label>
        <input type="radio" name="m-lanes" id="m-lanes-3" class="t3"><label for="m-lanes-3">22 lanes</label>
        <input type="radio" name="m-lanes" id="m-lanes-4" class="t4"><label for="m-lanes-4">A function that prints</label>
      </fieldset>

      <div class="stage">
        <div class="v v1">
          <div class="lanes o1" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
          <div class="clock"><span style="--w:100%"></span></div>
          <p class="gauge-read"><strong>2.00 s</strong> · answer identical to the plain loop ✓</p>
        </div>
        <div class="v v2">
          <div class="lanes o4" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
          <div class="clock"><span style="--w:26%"></span></div>
          <p class="gauge-read"><strong>0.52 s</strong> · answer identical to the plain loop ✓</p>
        </div>
        <div class="v v3">
          <div class="lanes o22" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
          <div class="clock"><span style="--w:8%"></span></div>
          <p class="gauge-read"><strong>0.16 s, 12.5× faster</strong> · answer identical to the plain loop ✓</p>
        </div>
        <div class="v v4">
          <div class="lanes o0 is-shut" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
          <pre class="diff"><span class="del">- pure function score(weight: Int, n: Int) -&gt; Int {</span><span class="add">+ function score(weight: Int, n: Int) -&gt; Int {</span><span class="add">+     print("scoring");</span></pre>
          <pre class="term is-bad">error: `parallel score` runs `score` on every core at once, so `score` must be `pure`: a pure function cannot write anything another call can see. Declare `pure function score`.</pre>
        </div>
      </div>
      <p class="fine">Measured 2026-12-28 on Linux with 22 logical cores, as recorded in
      <a href="https://github.com/andrecorugda/burxt/blob/main/spec/N12-PARALLEL.md">the design record</a>.</p>

<pre data-file="score.bx"><code class="language-burxt">pure function score(weight: Int, n: Int) -&gt; Int {
    return n * n * weight;
}

let ns: [Int] = [1, 2, 3, 4];
let scores: [Int] = parallel score(10, ns);
// [10, 40, 90, 160], on any number of cores</code></pre>
    </div>
  </div>
</section>

<!-- ============================================================================= 6. BLACK HOLE -->
<section class="band thing" id="blackhole" aria-labelledby="t-parcel">
  <div class="band-in thing-in">
    <div class="thing-words">
      <p class="thing-no"><span>6</span> Black Hole, Burxt's own compressor</p>
      <h2 id="t-parcel">A sealed parcel with an honest label</h2>
      <p>Black Hole packs our playground's page smaller than <code>xz -9e</code>, and it is lossless:
      every byte comes back. It is written in Burxt, in the standard library as <code>std/blackhole.bx</code>, and
      its decoder is under 64 KB of WebAssembly, small enough to send ahead of the page it opens.</p>
      <p>Every parcel carries a customs label: how big it is inside and how much memory opening it
      takes. If the label asks for more than you allow, the parcel is refused
      <strong>before a single byte is unpacked</strong>.</p>
      <p class="thing-more"><a href="https://github.com/andrecorugda/burxt/blob/main/spec/N10-BLACKHOLE.md">How it was built, and measured →</a></p>
    </div>

    <div class="machine">
      <p class="scenario">The playground's page module: 923,125 bytes. <strong>Pack it.</strong></p>
      <fieldset class="seg">
        <legend class="vh">Pack it</legend>
        <input type="radio" name="m-bh" id="m-bh-1" class="t1" checked><label for="m-bh-1">Pack</label>
        <input type="radio" name="m-bh" id="m-bh-2" class="t2"><label for="m-bh-2">Open</label>
        <input type="radio" name="m-bh" id="m-bh-3" class="t3"><label for="m-bh-3">A label that asks too much</label>
      </fieldset>
      <div class="stage">
        <div class="v v1">
          <table class="bars">
            <caption class="vh">Size after packing, in bytes</caption>
            <tr><th scope="row">unpacked</th><td><span style="--w:100%"></span>923,125</td></tr>
            <tr><th scope="row">gzip -9</th><td><span style="--w:26.26%"></span>242,389</td></tr>
            <tr><th scope="row">brotli -q 11</th><td><span style="--w:16.70%"></span>154,124</td></tr>
            <tr><th scope="row">xz -9e</th><td><span style="--w:16.47%"></span>152,064</td></tr>
            <tr class="ours"><th scope="row">Black Hole, fast</th><td><span style="--w:16.36%"></span>151,043</td></tr>
            <tr class="ours"><th scope="row">Black Hole, dense</th><td><span style="--w:15.93%"></span>147,070</td></tr>
          </table>
          <p class="gauge-read">Both modes come back byte for byte. Dense is the smallest here: 3.3% smaller than xz, 4.6% smaller than brotli.</p>
        </div>
        <div class="v v2">
          <table class="bars">
            <caption class="vh">Time to open, natively</caption>
            <tr><th scope="row">xz -9e</th><td><span style="--w:22.5%"></span>9 ms</td></tr>
            <tr class="ours"><th scope="row">Black Hole, fast</th><td><span style="--w:30%"></span>12 ms</td></tr>
            <tr class="ours"><th scope="row">Black Hole, dense</th><td><span style="--w:100%"></span>40 ms</td></tr>
          </table>
          <p class="gauge-read">xz opens it fastest: 9 ms, against 12 ms for fast mode and 40 ms for dense. Black Hole wins on what crosses the network, not on unpacking.</p>
        </div>
        <div class="v v3">
          <div class="parcel">
            <p class="parcel-label"><span>a small file declares</span><strong>24,978 bytes of memory</strong><span>199,824 to open here · you allow 4,096</span></p>
            <p class="parcel-stamp">refused unopened</p>
          </div>
          <pre class="term is-bad">the file declares 24978 bytes of memory, which costs 199824 here; the limit given is 4096</pre>
        </div>
      </div>
      <p class="fine">Measured 2026-12-29 on an Intel Core Ultra 7 155H under WSL2: native unpacking,
      best of several runs. The refusal is real output from
      <code>blackhole_unpack</code>.</p>

<pre data-file="open.bx"><code class="language-burxt">match blackhole_unpack(file, 4096) {
    Ok(page) =&gt; { print(len(page)); }
    Error(why) =&gt; { print(why); }
}</code></pre>
    </div>
  </div>
</section>

<!-- ============================================================================ PLAIN RULES -->
<section class="band rules" aria-labelledby="rules-h">
  <div class="band-in">
    <h2 id="rules-h">And three plain rules underneath</h2>
    <div class="rule-row">
      <div class="rule"><h3>No null</h3><p>A value that might be missing is an <code>Option</code>, and the compiler makes you look inside before you use it.</p><a href="{{ site.baseurl }}/guide/10-absence-and-failure.html">Absence →</a></div>
      <div class="rule"><h3>Failures are values</h3><p>A function that can fail answers a <code>Result</code>: the error is in its return type, where a caller cannot miss it.</p><a href="{{ site.baseurl }}/guide/10-absence-and-failure.html">Failure →</a></div>
      <div class="rule"><h3>Every index checked</h3><p>Reading past the end of an array stops the program and says where:</p><pre class="term is-bad">burxt runtime error: index 3 is out of bounds — this array holds 3 values (valid indexes 0 to 2)</pre></div>
    </div>
  </div>
</section>

</div>

<!-- ======================================================================== INSIDE BLACK HOLE -->
<!-- Black Hole's own reveal, in scenes. Same rules as the reel: the source is the finished state,
     a script arms and plays a scene only where it can.

     Facts: spec/N10-BLACKHOLE.md (§3 the recipe and its neighbours, §4 the format and its check,
     §5 join, §6 the compressor's self-check, §14 what is built, §16 an encoder-only gain) and
     lib/blackhole.bx. Sizes measured 2026-12-29, every Black Hole result unpacked and compared.

     Said carefully, because it would be easy to overclaim:
     - Built today: the .bh container, the recipe and its check, and two blocks (`stored`, and
       `copy` read through `predict`'s range coder). The `join` block and the format parsers that
       would split WebAssembly or JSON into streams are designed and NOT built; the scene says so.
     - A recipe carried to a universal decoder is not new on its own: Meta's OpenZL (2025) does it
       too (§3). New in Black Hole: limits proven from the recipe before a byte is unpacked, and a
       decoder small enough to send ahead of the data. The credit line says exactly that. -->
<section class="bhr" id="inside-black-hole" aria-labelledby="bhr-h">
  <div class="bhr-in">

    <div class="shot bhr-reveal" data-shot data-world="reveal">
      <div class="space" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <div class="big-hole" aria-hidden="true"><span class="disc"></span></div>
      <svg class="watcher rocket2d" viewBox="0 0 100 210" aria-hidden="true" focusable="false"><use href="#rocket"/></svg>
      <div class="shot-words">
        <p class="reel-kicker"><span class="dot-bh"></span> Black Hole, up close</p>
        <h2 id="bhr-h" class="reel-word">Everything pulled into the smallest space.<br><span>Nothing ever lost.</span></h2>
      </div>
    </div>

    <div class="shot bhr-customs" data-shot data-world="customs">
      <p class="shot-line big">It knows what a file will cost before it opens it.</p>
      <p class="shot-sub">Every <code>.bh</code> file declares, in its header, the most memory it will
      ever need: every byte of every stream and of the output, every value of every model. Before a
      single byte is unpacked, the decoder adds that up from the recipe and weighs it against the limit
      you gave. Too much, and the file is refused at the desk, with the rule it broke named.</p>
      <div class="desk">
        <div class="desk-row is-ok">
          <p class="desk-parcel"><b>a page</b><span>declares its peak memory</span></p>
          <p class="desk-scale" aria-hidden="true"><i style="--tip:-6deg"></i></p>
          <p class="desk-limit"><b>your limit</b><span>it fits</span></p>
          <p class="desk-stamp">opened</p>
        </div>
        <div class="desk-row is-bomb">
          <p class="desk-parcel"><b>a small file</b><span>declares 24,978</span></p>
          <p class="desk-scale" aria-hidden="true"><i style="--tip:14deg"></i></p>
          <p class="desk-limit"><b>you allow 4,096</b><span>it does not fit</span></p>
          <p class="desk-stamp">refused unopened</p>
        </div>
      </div>
      <pre class="term is-bad desk-term">the file declares 24978 bytes of memory, which costs 199824 here; the limit given is 4096</pre>
      <p class="shot-sub">A step that tries to write more than it declared is stopped the moment it
      tries. A step may read only streams numbered before its own, so a recipe cannot loop.</p>
      <p class="shot-sub">Most decompressors find out what a file costs by unpacking it, allocating as
      they go; that is how a decompression bomb works, a tiny file that unpacks into far more than you
      have. Black Hole knows the cost first and refuses before any harm. It is the rule Burxt follows
      everywhere: know the cost up front, and refuse the dangerous thing before it starts.</p>
      <p class="shot-fine">The refusal is real output from <code>blackhole_unpack</code> in
      <code>std/blackhole.bx</code>.</p>
    </div>

    <div class="shot bhr-fixed" data-shot data-world="fixed">
      <p class="shot-line big">Most compressors rebuild a file one fixed way.</p>
      <ul class="locks" aria-label="Decoders with one built-in method">
        <li><b>gzip</b><span>DEFLATE, built in</span></li>
        <li><b>zstd</b><span>its own method, built in</span></li>
        <li><b>brotli</b><span>its own method and dictionary, built in</span></li>
        <li><b>xz</b><span>LZMA2, built in</span></li>
      </ul>
      <p class="shot-sub">Their decoders know exactly one way to put a file back together.</p>
    </div>

    <div class="shot bhr-recipe" data-shot data-world="recipe">
      <p class="shot-line big">A Black Hole file carries its own recipe.</p>
      <div class="recipe-flow" aria-hidden="true">
        <span class="rf-file">a file</span>
        <span class="rf-arrow">→</span>
        <span class="rf-streams"><i>stream</i><i>stream</i><i>stream</i></span>
        <span class="rf-card"><b>recipe</b><code>1 · copy ← stream 1</code><code>2 · … ← 1</code><em>each step reads only what already exists</em></span>
        <span class="rf-arrow">→</span>
        <span class="rf-file out">the same file</span>
      </div>
      <p class="shot-sub">The recipe is a short list of steps, and each step may read only streams that
      already exist, so a recipe can never loop. Before a single byte is unpacked, the decoder checks
      every step and every size against the memory you allow. Then it just follows the recipe. It
      never learns what a WebAssembly module or a JSON file is.</p>
      <p class="shot-fine">Meta's OpenZL also sends a recipe to a general decoder. What Black Hole adds is
      the cost proven from the recipe before anything is unpacked, and a decoder small enough to send
      ahead of the page.</p>
    </div>

    <div class="shot bhr-better" data-shot data-world="better">
      <p class="shot-line big">So it gets better without touching the decoder.</p>
      <div class="better-bars" aria-hidden="true">
        <p><span>fast mode, before</span><i style="--w:100%"></i><b>155,110</b></p>
        <p class="now"><span>after a compressor-only change</span><i style="--w:97.35%"></i><b>151,001</b></p>
      </div>
      <p class="shot-sub">When the compressor learned to find better paths, comet's page (921,461
      bytes at the time) got 2.6% smaller in fast mode, and every <code>.bh</code> file written before still opened with the same decoder. The
      plan is the same for formats: a parser on the compressor side splits a file into tagged
      streams, and the decoder joins them back by their tags.</p>
      <p class="shot-fine">Built today: the container, the recipe and its check, and two steps
      (<code>stored</code> and <code>copy</code>). The joining step and the format parsers are
      designed, not built yet.</p>
    </div>

    <div class="shot bhr-trust" data-shot data-world="trust">
      <p class="shot-line big">And it never trusts itself.</p>
      <div class="bits small" aria-hidden="true">
        <p class="bits-row b-in"><span>in</span><b>01100010</b><b>01101000</b><b>01101100</b></p>
        <p class="bits-row b-out"><span>out</span><b>01100010</b><b>01101000</b><b>01101100</b></p>
      </div>
      <p class="shot-sub">Every file it writes is unpacked by the real decoder and compared, byte for
      byte, before it is kept.</p>
    </div>

    <div class="shot bhr-sizes" data-race-sizes data-shot data-world="sizes">
      <p class="shot-line big">The result, on our playground's page.</p>
      <p class="race-what"><code>playground.wasm</code>, 923,125 bytes, the compiled page comet sends. Smaller is better.</p>
      <table class="shrink">
        <caption class="vh">Size after packing, in bytes</caption>
        <tr><th scope="row">gzip -9</th><td class="sz-bar"><span style="--w:26.26%"></span></td><td class="n"><b>242,389</b></td></tr>
        <tr><th scope="row">zstd --ultra -22</th><td class="sz-bar"><span style="--w:19.19%"></span></td><td class="n"><b>177,153</b></td></tr>
        <tr><th scope="row">brotli -q 11</th><td class="sz-bar"><span style="--w:16.70%"></span></td><td class="n"><b>154,124</b></td></tr>
        <tr><th scope="row">xz -9e</th><td class="sz-bar"><span style="--w:16.47%"></span></td><td class="n"><b>152,064</b></td></tr>
        <tr class="ours"><th scope="row">Black Hole</th><td class="sz-bar"><span style="--w:15.93%"></span></td><td class="n"><b>147,070</b></td></tr>
      </table>
      <p class="race-verdict">The smallest of the five: 39% under gzip, 4.6% under brotli at its
      maximum, 3.3% under xz.</p>
      <p class="shot-sub">On plain English text, brotli's built-in dictionary keeps it ahead by under
      2%. Black Hole carries no dictionary; it learns everything from the file itself. It is smaller
      than gzip on every corpus measured, by 11 to 39%, and the page arrives 25 to 37% sooner than
      with gzip on real, throttled networks, unpacking included. Unpacking itself is slower than gzip
      or xz: fast mode opens this page in 12 ms, xz in 9.</p>
      <p class="reel-fine">Sizes measured 2026-12-29 on an Intel Core Ultra 7 155H; Black Hole dense mode,
      every result unpacked and compared. Page loads: first load in Chromium, from
      <a href="https://github.com/andrecorugda/comet-code-playground#how-the-page-loads">comet's README</a>.
      Built on known parts: LZMA's range coder and model, and a recipe idea it shares with Meta's
      OpenZL. New here: limits proven from the recipe before a byte is unpacked, and a decoder small
      enough to send ahead of the page.
      <a href="https://github.com/andrecorugda/burxt/blob/main/spec/N10-BLACKHOLE.md">The design and every measurement →</a></p>
    </div>

  </div>
</section>


<!-- ===================================================================================== REEL -->
<!-- The benchmarks, as scenes. Each race is a REPLAY: the bars fill at the measured speed of each
     program, scaled so the slower one takes about three seconds, and the counters stop on the
     measured number. Nothing runs in the browser, and the scene says so.

     The page source holds the FINISHED state: full bars, final numbers, every answer printed. A
     script arms the scenes (empties them) only when it can also play them, so a reader without
     JavaScript, or who asked for less motion, reads the result directly.

     Numbers: docs/benchmarks.md (best of 21, the machine named there). Answers: the programs on that
     page, run. The size and the parallel scene were measured for this page on the same machine. -->
<section class="reel" id="speed" aria-labelledby="reel-h">
  <div class="reel-in">

    <div class="scene scene-open">
      <p class="reel-kicker"><span>7</span> Checks that stay on</p>
      <h2 id="reel-h" class="reel-word">Checked.<br><span>Still fast.</span></h2>
      <p class="reel-lede">Every addition and multiplication is checked for overflow, every index
      against its array, every call against the end of the stack. In every build: there is no
      unchecked mode to switch on for a benchmark. A seatbelt with no release button.</p>
      <p class="reel-lede">So here is what the checks cost, raced against
      <a href="https://blood-lang.org">Blood</a> 0.0.25, a language that compiles to native code.</p>
      <p class="reel-fine">Intel Core Ultra 7 155H, 22 logical cores, Linux 6.6 under WSL2,
      2026-12-29. Best of 21 runs. Each race is replayed at the measured speed; nothing runs in your
      browser. A bar is a clock: every lane grows at the same rate and stops at its measured time,
      so the shorter bar is the faster program.</p>
    </div>

    <div class="scene race" data-race>
      <p class="race-word">churn</p>
      <p class="race-what">a billion multiply, shift and xor steps</p>
      <div class="lanes2">
        <div class="lane2" data-ms="1292" style="--w:100.0%"><span class="who">Blood 0.0.25</span><span class="track"><span class="fill"></span></span><span class="ms"><b>1292</b> ms</span><span class="said">671254</span></div>
        <div class="lane2 ours" data-ms="1109" style="--w:85.8%"><span class="who">Burxt 1.12.0</span><span class="track"><span class="fill"><img class="runner" src="{{ site.baseurl }}/assets/burxt-ember-alone.png" width="92" height="171" alt=""></span></span><span class="ms"><b>1109</b> ms</span><span class="said">671254</span></div>
      </div>
      <p class="race-verdict">Burxt 14% faster. Same answer.</p>
    </div>

    <div class="scene race" data-race>
      <p class="race-word">sieve</p>
      <p class="race-what">the primes below 50 million, in a byte array</p>
      <div class="lanes2">
        <div class="lane2" data-ms="371" style="--w:98.1%"><span class="who">Blood 0.0.25</span><span class="track"><span class="fill"></span></span><span class="ms"><b>371</b> ms</span><span class="said">3001134</span></div>
        <div class="lane2 ours" data-ms="378" style="--w:100.0%"><span class="who">Burxt 1.12.0</span><span class="track"><span class="fill"><img class="runner" src="{{ site.baseurl }}/assets/burxt-ember-alone.png" width="92" height="171" alt=""></span></span><span class="ms"><b>378</b> ms</span><span class="said">3001134</span></div>
      </div>
      <p class="race-verdict">Level: inside this machine's 10% noise.</p>
    </div>

    <div class="scene race" data-race>
      <p class="race-word">fib</p>
      <p class="race-what"><code>fib(38)</code>, 126 million recursive calls</p>
      <div class="lanes2">
        <div class="lane2 won" data-ms="123" style="--w:91.1%"><span class="who">Blood 0.0.25</span><span class="track"><span class="fill"></span></span><span class="ms"><b>123</b> ms</span><span class="said">39088169</span></div>
        <div class="lane2 ours" data-ms="135" style="--w:100.0%"><span class="who">Burxt 1.12.0</span><span class="track"><span class="fill"><img class="runner" src="{{ site.baseurl }}/assets/burxt-ember-alone.png" width="92" height="171" alt=""></span></span><span class="ms"><b>135</b> ms</span><span class="said">39088169</span></div>
      </div>
      <p class="race-verdict">Blood 8% faster. Burxt checks the stack before each deeper call, so a
      runaway recursion stops with a message instead of a crash. The check stays.</p>
    </div>

    <div class="scene race" data-race>
      <p class="race-word">collatz</p>
      <p class="race-what">the longest Collatz chain below 3 million</p>
      <div class="lanes2">
        <div class="lane2" data-ms="567" style="--w:100.0%"><span class="who">Blood 0.0.25</span><span class="track"><span class="fill"></span></span><span class="ms"><b>567</b> ms</span><span class="said">2298025559</span></div>
        <div class="lane2 ours" data-ms="530" style="--w:93.5%"><span class="who">Burxt 1.12.0</span><span class="track"><span class="fill"><img class="runner" src="{{ site.baseurl }}/assets/burxt-ember-alone.png" width="92" height="171" alt=""></span></span><span class="ms"><b>530</b> ms</span><span class="said">2298025559</span></div>
      </div>
      <p class="race-verdict">Burxt 7% faster. On a Skylake server it is 13% slower than 1.10.0 was;
      <a href="{{ site.baseurl }}/benchmarks.html#on-another-processor">the benchmarks page says why</a>.</p>
    </div>

    <div class="scene race" data-race>
      <p class="race-word">collatz, 22 cores</p>
      <p class="race-what">the same search, in 3000 chunks across every core</p>
      <div class="lanes2">
        <div class="lane2" data-ms="89" style="--w:100.0%"><span class="who">Blood 0.0.25</span><span class="track"><span class="fill"></span></span><span class="ms"><b>89</b> ms</span><span class="said">2298025559</span></div>
        <div class="lane2 ours" data-ms="75" style="--w:84.3%"><span class="who">Burxt 1.12.0</span><span class="track"><span class="fill"><img class="runner" src="{{ site.baseurl }}/assets/burxt-ember-alone.png" width="92" height="171" alt=""></span></span><span class="ms"><b>75</b> ms</span><span class="said">2298025559</span></div>
      </div>
      <p class="race-verdict">Burxt 7-16% faster, median to best.</p>
    </div>

    <!-- MORE LANGUAGES GO HERE. A race takes any number of lanes: copy a `.lane2` row into a race
         above, give it the measured best `data-ms`, set `style="--w:…%"` to its ms over the slowest
         lane's ms in that race, and print the answer the program printed. The script scales every
         lane to the slowest one, so nothing else changes. Only measured numbers, with the machine
         named in the opening scene; a second machine gets its own race, not a mixed one. -->

    <div class="scene scene-big" data-race>
      <p class="race-what">One line, <code>print("hello");</code>, built with <code>burxt build</code>:</p>
      <p class="reel-number" data-count="16072"><b>16,072</b><span>bytes</span></p>
      <p class="reel-lede">A native executable. No runtime and no virtual machine to ship beside it:
      it links the C library and nothing else.</p>
    </div>

    <div class="scene scene-par" data-race>
      <p class="race-word">every core, one answer</p>
      <p class="race-what">a pure function over 44 inputs, with <code>parallel</code></p>
      <div class="lanes2">
        <div class="lane2" data-ms="3620" style="--w:100.0%"><span class="who">1 thread</span><span class="track"><span class="fill"></span></span><span class="ms"><b>3.62</b> s</span><span class="said">3015556170</span></div>
        <div class="lane2 ours" data-ms="410" style="--w:11.3%"><span class="who">22 threads</span><span class="track"><span class="fill"><img class="runner" src="{{ site.baseurl }}/assets/burxt-ember-alone.png" width="92" height="171" alt=""></span></span><span class="ms"><b>0.41</b> s</span><span class="said">3015556170</span></div>
      </div>
      <p class="race-verdict">8.8 times faster, and the same number, bit for bit. Best of 5 runs each.</p>
      <details class="reel-src">
        <summary>The program</summary>
<pre data-file="chain.bx"><code class="language-burxt">pure function chain(salt: Int, start: Int) -&gt; Int {
    let mutable total: Int = 0;
    for k in 0..400000 {
        let mutable x: Int = start * 1000003 + k + salt;
        let mutable steps: Int = 0;
        while x != 1 {
            if remainder(x, 2) == 0 { x = divide_floor(x, 2); } else { x = 3 * x + 1; }
            steps = steps + 1;
        }
        total = total + steps;
    }
    return total;
}

let mutable starts: [Int] = [];
for i in 0..44 { push(starts, i + 1); }
let lengths: [Int] = parallel chain(7, starts);
let mutable sum: Int = 0;
for i in 0..44 { sum = sum + lengths[i]; }
print(sum);                     // 3015556170, with BURXT_THREADS=1 or without</code></pre>
      </details>
    </div>

    <p class="reel-fine reel-end"><a href="{{ site.baseurl }}/benchmarks.html">Every program, the method, and the second machine →</a></p>
  </div>
</section>

<div class="home">

<!-- ========================================================================= BUILT IN BURXT -->
<!-- The bodies of the system above, each with its own small machine. Facts from each project's
     own README; every error shown was produced by that project's own tool. -->
<!-- A strip of night above each body of the system: the same scene drawn in 3D behind it when the
     storybook space runs, and in CSS here when it does not. Decoration only: every fact is in the
     words below it. -->
<div class="sky sky-comet" data-world="comet" aria-hidden="true">
  <span class="sky-sun"></span><span class="sky-orbit"></span>
  <span class="comet2d"><i></i><b></b></span>
</div>
<section class="band thing built" id="comet" aria-labelledby="t-comet">
  <div class="band-in thing-in">
    <div class="thing-words">
      <p class="thing-no"><span class="dot comet-dot"></span> The evidence: comet</p>
      <h2 id="t-comet">Everything on this page runs here, live</h2>
      <p>comet, the playground at <a href="https://play.burxt-lang.org">play.burxt-lang.org</a>, is
      built from what this page describes. You can check every claim above in it.</p>
      <ul class="proof">
        <li><b>The server is a Burxt program.</b> There is no other server language.</li>
        <li><b>The page is one star component</b>, its markup written in BMX.</li>
        <li><b>Black Hole delivers it.</b> The page arrives packed, opened by a 57 KB decoder Burxt
        compiled to WebAssembly. On throttled real networks the first load came 25% to 37% sooner than
        the gzipped module.</li>
        <li><b>Runs are sandboxed with no network.</b> Every keystroke is checked by the real compiler,
        about 10 ms a check.</li>
        <li><b>Burxt, BMX and star all run in it</b>, each with graded samples.</li>
        <li><b>Tested on Burxt {{ site.burxt_version }}</b>, the release this page documents.</li>
      </ul>
      <p class="proof-go"><a class="btn fire big" href="https://play.burxt-lang.org">Open play.burxt-lang.org</a>
      <a href="https://github.com/andrecorugda/comet-code-playground">its source</a></p>
      <p class="fine">First-load times from comet's README: Chromium, measured 2026-12-27 on Burxt 1.10.0,
      at 20 Mbps down to 0.5 Mbps.</p>
    </div>

    <div class="machine">
      <p class="scenario">Type a two-line program. <strong>Watch the status bar.</strong></p>
      <fieldset class="seg">
        <legend class="vh">Watch the status bar</legend>
        <input type="radio" name="m-comet" id="m-comet-1" class="t1" checked><label for="m-comet-1">A typo</label>
        <input type="radio" name="m-comet" id="m-comet-2" class="t2"><label for="m-comet-2">Fixed</label>
        <input type="radio" name="m-comet" id="m-comet-3" class="t3"><label for="m-comet-3">Run</label>
      </fieldset>
      <div class="stage">
        <div class="v v1">
          <div class="ide">
            <p class="ide-bar"><i></i><i></i><i></i><span>main.bx</span></p>
            <pre class="ide-code"><span class="ln">1</span>let total: Decimal&lt;2&gt; = 19.99 * 3;
<span class="ln">2</span>print(<u>totl</u>);</pre>
            <p class="ide-status is-bad">1 problem · line 2: unknown variable: totl</p>
          </div>
        </div>
        <div class="v v2">
          <div class="ide">
            <p class="ide-bar"><i></i><i></i><i></i><span>main.bx</span></p>
            <pre class="ide-code"><span class="ln">1</span>let total: Decimal&lt;2&gt; = 19.99 * 3;
<span class="ln">2</span>print(total);</pre>
            <p class="ide-status">No problems</p>
          </div>
        </div>
        <div class="v v3">
          <div class="ide">
            <p class="ide-bar"><i></i><i></i><i></i><span>main.bx</span></p>
            <pre class="ide-code"><span class="ln">1</span>let total: Decimal&lt;2&gt; = 19.99 * 3;
<span class="ln">2</span>print(total);</pre>
            <pre class="ide-out">59.97</pre>
            <p class="ide-status">Ran in a sandbox with no network</p>
          </div>
        </div>
      </div>
      <p class="fine">The message is the compiler's own, for this program.</p>
    </div>
  </div>
</section>

</div>

<!-- ============================================================================ 0. CINEMA -->
<!-- The playground, live: a real screenshot of play.burxt-lang.org in a window drawn in CSS, turned
     toward the reader, beside the one thing to do about it. -->
<div class="sky sky-streak" data-world="streak" aria-hidden="true">
  <span class="comet2d"><i></i><b></b></span>
</div>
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

<div class="sky sky-bmx" data-world="press" aria-hidden="true">
  <span class="press2d"><span class="pp-planet"></span><span class="pp-ring"></span>
  <i class="pp-out a"></i><i class="pp-out b"></i><i class="pp-out c"></i><i class="pp-torn"></i><b class="pp-stop">✕</b></span>
</div>
<section class="band thing built" id="bmx" aria-labelledby="t-bmx">
  <div class="band-in thing-in">
    <div class="thing-words">
      <p class="thing-no"><span class="dot bmx-dot"></span> Built in Burxt: BMX</p>
      <h2 id="t-bmx">A printing press that stops on a torn page</h2>
      <p>BMX turns a document into HTML. An AI or a person writes something that reads like
      markdown, with <code>{% raw %}{{ … }}{% endraw %}</code> slots for values, and BMX makes the page.</p>
      <p>Markdown never refuses anything: a bold that is never closed prints its stars on the page.
      BMX has one reading, and a document that is not valid is <strong>an error with a code</strong>,
      never a page that looks nearly right. That matters most when the document was generated and
      cut off halfway.</p>
      <p class="thing-honest">Version 0.12, with two implementations: one in Burxt and a JavaScript
      reference. Both have one author, so it is not yet a standard, and its own README says so.</p>
      <p class="thing-more"><a href="https://bmx.burxt-lang.org/">Meet BMX →</a></p>
    </div>

    <div class="machine">
      <p class="scenario">An agent wrote a receipt. <strong>Send it to the press.</strong></p>
      <fieldset class="seg">
        <legend class="vh">Send it to the press</legend>
        <input type="radio" name="m-bmx" id="m-bmx-1" class="t1" checked><label for="m-bmx-1">A whole document</label>
        <input type="radio" name="m-bmx" id="m-bmx-2" class="t2"><label for="m-bmx-2">A slot cut off</label>
        <input type="radio" name="m-bmx" id="m-bmx-3" class="t3"><label for="m-bmx-3">A bold never closed</label>
      </fieldset>
      <div class="stage">
        <div class="v v1">
          <div class="press">
            <pre class="press-doc">{% raw %}# Receipt {{ order.reference }}

Thank you, **{{ customer.name }}**.
Your total is {{ order.total }}.{% endraw %}</pre>
            <span class="press-arrow" aria-hidden="true">→</span>
            <div class="press-page"><h4>Receipt #1042</h4><p>Thank you, <strong>Ada</strong>. Your total is £52.75.</p></div>
          </div>
          <p class="stage-note">Printed, and every value escaped on the way out.</p>
        </div>
        <div class="v v2">
          <div class="press">
            <pre class="press-doc">{% raw %}# Reminder

Dear <mark>{{ customer.name,</mark>

Your invoice is due.{% endraw %}</pre>
            <span class="press-arrow is-stop" aria-hidden="true">✕</span>
            <div class="press-page is-held"><p>Not printed.</p></div>
          </div>
          <pre class="term is-bad">BMX-E001 at 17: unterminated slot: no }} on this line, outside a quoted value</pre>
        </div>
        <div class="v v3">
          <div class="press">
            <pre class="press-doc"># Statement

Your balance is <mark>**£240.00</mark></pre>
            <span class="press-arrow is-stop" aria-hidden="true">✕</span>
            <div class="press-page is-held"><p>Not printed.</p></div>
          </div>
          <pre class="term is-bad">BMX-E002 at 29: unterminated strong</pre>
        </div>
      </div>
      <p class="fine">Both errors are real output from BMX's reference parser, for these documents.</p>
    </div>
  </div>
</section>

<div class="sky sky-star" data-world="birth" aria-hidden="true">
  <span class="birth2d"><i class="bp a"></i><i class="bp b"></i><i class="bp c"></i>
  <span class="b-star"></span>
  <span class="b-app"><b>Counter</b>The count is 1.<em>increment</em></span>
  <span class="b-speck"><i></i>cuont</span></span>
</div>
<section class="band thing built" id="star" aria-labelledby="t-star">
  <div class="band-in thing-in">
    <div class="thing-words">
      <p class="thing-no"><span class="dot star-dot"></span> Built in Burxt: star</p>
      <h2 id="t-star">A light switch drawn on paper, that works</h2>
      <p>star builds a front end from documents. A <code>.sbmx</code> file is a component: it
      renders, holds state, responds to clicks, fetches and routes, and it compiles to WebAssembly.
      The framework is written in Burxt, in the same family as Svelte and Vue.</p>
      <p>Because a component is Burxt underneath, a misspelled name is caught
      <strong>before the page exists</strong>, including inside a button's click handler.</p>
      <p class="thing-honest">Version 0.4.0.</p>
      <p class="thing-more"><a href="https://star.burxt-lang.org/">Meet star →</a></p>
    </div>

    <div class="machine">
      <p class="scenario">This document is a whole component. <strong>Use it.</strong></p>
      <fieldset class="seg">
        <legend class="vh">Use it</legend>
        <input type="radio" name="m-star" id="m-star-1" class="t1" checked><label for="m-star-1">Render</label>
        <input type="radio" name="m-star" id="m-star-2" class="t2"><label for="m-star-2">Click increment</label>
        <input type="radio" name="m-star" id="m-star-3" class="t3"><label for="m-star-3">Misspell count</label>
      </fieldset>
      <div class="stage">
        <div class="v v1">
          <div class="press">
            <pre class="press-doc">{% raw %}:props: count: Int
:!props:

&#35; Counter

The count is {{ to_string(count) }}.

:button: on:click=count + 1
increment
:!button:{% endraw %}</pre>
            <span class="press-arrow" aria-hidden="true">→</span>
            <div class="press-page app"><h4>Counter</h4><p>The count is 0.</p><span class="fake-btn">increment</span></div>
          </div>
        </div>
        <div class="v v2">
          <div class="press">
            <pre class="press-doc">{% raw %}:props: count: Int
:!props:

&#35; Counter

The count is {{ to_string(count) }}.

:button: on:click=count + 1
increment
:!button:{% endraw %}</pre>
            <span class="press-arrow" aria-hidden="true">→</span>
            <div class="press-page app"><h4>Counter</h4><p>The count is <b class="bump">1</b>.</p><span class="fake-btn is-pressed">increment</span></div>
          </div>
        </div>
        <div class="v v3">
          <div class="press">
            <pre class="press-doc">{% raw %}:props: count: Int
:!props:

&#35; Counter

The count is {{ to_string(<mark>cuont</mark>) }}.{% endraw %}</pre>
            <span class="press-arrow is-stop" aria-hidden="true">✕</span>
            <div class="press-page is-held"><p>No page is built.</p></div>
          </div>
          <pre class="term is-bad">error: unknown variable: cuont</pre>
        </div>
      </div>
      <p class="fine">The error is the one star's own site shows for this document; the counter is
      drawn here, not run.</p>
    </div>
  </div>
</section>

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

<!-- ================================================================================= 5. HONEST -->
<section class="band honest">
  <div class="band-in split">
    <div class="words">
      <p class="kicker">Where it stands</p>
      <h2>Ready for real programs, honest about the gaps</h2>
      <ul class="facts">
        <li><strong>Version 1.14.3.</strong> The compiler is written in Burxt and compiles itself to a byte-identical copy.</li>
        <li><strong>Linux, macOS and Windows.</strong> A native <code>burxt.exe</code>, one install command on each, and <code>burxt update</code> to move to a new release or stay on one.</li>
        <li><strong>Its own package manager.</strong> <code>burxt add star</code> brings star and what it needs, pinned in a lockfile; <code>burxt update star</code> moves it later.</li>
        <li><strong>Small, native binaries.</strong> About 16 KB, linking nothing but libc. No runtime, no VM, no garbage collector.</li>
        <li><strong>Checked when it runs, not proved.</strong> A broken rule stops the program at that line. Burxt does not prove code correct ahead of time.</li>
        <li><strong>Every core, the same answer.</strong> <code>parallel</code> runs a pure function on all of them, bit-identical to the plain loop.</li>
        <li><strong>Not there yet:</strong> DNS, and threads beyond <code>parallel</code>. <a href="{{ site.baseurl }}/limitations.html">Every gap is named, with its reason →</a></li>
      </ul>
      <p class="fine">Latest: <a href="https://github.com/andrecorugda/burxt/releases/tag/v1.14.3">1.14.3 release notes</a> ·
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
/* The game. No compiler runs in the page: every string it shows was captured from Burxt 1.7.0, and
   the page says so under it. */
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
  // Hand the receipt's sample to the site's editor panel (burxt-editor.js, deferred, runs after
  // this), so it gets the same title bar and colours as every other Burxt block. The page source
  // keeps a bare pre-and-code pair, which is what the test that compiles the landing page's first
  // sample looks for. The machines themselves are radio buttons and need no script.
  var sample = document.querySelector('#how pre > code');
  if (sample) { sample.className = 'language-burxt'; sample.parentElement.setAttribute('data-file', 'pay.bx'); }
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
/* The reel. The page holds each race finished; this arms a scene (empties its bars, zeroes its
   counters, hides its answers) only where it can also play it, and plays it once when half of it is
   on screen. Each bar fills over a time proportional to its measured milliseconds, the slower lane
   of a race taking about three seconds. A replay, not a run, and the scene says so. */
(function () {
  var reel = document.querySelector('.reel');
  if (!reel || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var scenes = reel.querySelectorAll('[data-race]');
  function format(el, v) {
    var final = el.getAttribute('data-final');
    var places = (final.split('.')[1] || '').length;
    var s = v.toFixed(places);
    if (el.hasAttribute('data-commas')) s = Number(s).toLocaleString('en-US');
    el.textContent = s;
  }
  scenes.forEach(function (scene) {
    scene.classList.add('armed');
    scene.querySelectorAll('.ms b, .reel-number b').forEach(function (b) {
      b.setAttribute('data-final', b.textContent.replace(/,/g, ''));
      if (/,/.test(b.textContent)) b.setAttribute('data-commas', '');
      format(b, 0);
    });
  });
  function play(scene) {
    var lanes = scene.querySelectorAll('[data-ms]');
    var slowest = 0;
    lanes.forEach(function (l) { slowest = Math.max(slowest, +l.getAttribute('data-ms')); });
    var big = scene.querySelector('.reel-number b');
    if (big) { lanes = [big.parentElement]; slowest = 1; big.parentElement.setAttribute('data-ms', '1'); }
    lanes.forEach(function (lane) {
      var dur = 3000 * (+lane.getAttribute('data-ms')) / slowest;
      var fill = lane.querySelector('.fill');
      if (fill) fill.style.transitionDuration = dur + 'ms';
      var b = lane.querySelector('b'), final = +b.getAttribute('data-final'), t0 = null;
      (function tick(now) {
        if (t0 === null) t0 = now;
        var k = Math.min(1, (now - t0) / dur);
        format(b, final * k);
        if (k < 1) requestAnimationFrame(tick); else lane.classList.add('done');
      })(performance.now());
    });
    scene.classList.add('play');
  }
  var io = new IntersectionObserver(function (seen) {
    seen.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      requestAnimationFrame(function () { play(e.target); });
    });
  }, { threshold: 0.5 });
  scenes.forEach(function (s) { io.observe(s); });
})();
/* The story and Black Hole up close. Same contract as the reel: the page holds every scene
   finished, and this cues a scene (sets its first frame) only where it can also play it, then rolls
   it once when a quarter of it is on screen. The size race counts down from the unpacked size. */
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var shots = document.querySelectorAll('[data-shot]');
  shots.forEach(function (s) { s.classList.add('cued'); });
  function countDown(scene) {
    scene.querySelectorAll('.shrink b').forEach(function (b) {
      var final = +b.textContent.replace(/,/g, ''), from = 923125, t0 = null, dur = 2600;
      (function tick(now) {
        if (t0 === null) t0 = now;
        var k = Math.min(1, (now - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        b.textContent = Math.round(from + (final - from) * e).toLocaleString('en-US');
        if (k < 1) requestAnimationFrame(tick);
      })(performance.now());
    });
  }
  var io = new IntersectionObserver(function (seen) {
    seen.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      requestAnimationFrame(function () {
        e.target.classList.add('rolling');
        if (e.target.hasAttribute('data-race-sizes')) countDown(e.target);
      });
    });
  }, { threshold: 0.25 });
  shots.forEach(function (s) { io.observe(s); });
})();
/* The storybook space. A three.js world drawn in the page's hand sits behind the night sections
   and the camera flies through it as you scroll. It is only decoration: the page is complete
   without it, and every word and link stays in the HTML. It loads only when a night section comes
   near, only with WebGL, never with motion reduced, never with Save-Data, and not on a small screen
   without WebGL2. Anything else keeps the hand-drawn CSS pictures. */
(function () {
  if (!('IntersectionObserver' in window) || !window.matchMedia) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (navigator.connection && navigator.connection.saveData) return;
  var probe = document.createElement('canvas'), gl2 = null, gl = null;
  try { gl2 = probe.getContext('webgl2'); gl = gl2 || probe.getContext('webgl'); } catch (e) { return; }
  if (!gl) return;
  if (!gl2 && matchMedia('(max-width: 700px)').matches) return;
  var lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
  var worlds = document.querySelectorAll('[data-world]');
  if (!worlds.length) return;
  var io = new IntersectionObserver(function (seen) {
    for (var i = 0; i < seen.length; i++) {
      if (!seen[i].isIntersecting) continue;
      io.disconnect();
      import('{{ site.baseurl }}/assets/storyspace.js')
        .then(function (m) { m.start('{{ site.baseurl }}'); })
        .catch(function (e) { if (window.console) console.warn('storybook space not started:', e); });
      return;
    }
  }, { rootMargin: '600px 0px' });
  worlds.forEach(function (w) { io.observe(w); });
})();
</script>
