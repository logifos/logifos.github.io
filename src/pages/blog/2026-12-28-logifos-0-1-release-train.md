---
layout: ../../layouts/BlogPost.astro
date: "2026-12-28"
authors:
  - Logifos Team
title: "Logifos 0.1.25–0.1.41: batch rendering, typed results, and Ruby 4.1 in every platform gem"
description: "The Logifos math formula engine 0.1.25 to 0.1.41 release train in one post: the ISO 80000 profile and the KaTeX LaTeX corpus through the conversion boundary, typed results and batch rendering in Ruby, Python and TypeScript, compiler-free installs on every platform, and the released Ruby 4.1.0 in the Linux and macOS platform gems."
---

Between 2026-12-19 and 2026-12-26 the Logifos 0.1 line cut a release
train from 0.1.25 to 0.1.41, announced in nine per-version posts:
RubyGems moved from 0.1.25 to 0.1.41, and npm and PyPI from 0.1.25 to
0.1.35. Read together they are one story, not nine: the rendering
surface closed the ISO 80000 profile and took the KaTeX LaTeX corpus
through the conversion boundary, and the three runtimes converged on
one engine with the same typed, batch-capable API, an install that
needs no compiler on any platform, and the released Ruby 4.1.0 in the
Linux and macOS platform gems the week it shipped.

This digest puts the train in one place: the through-line, the evidence
as the posts recorded it, what you should adopt, and a per-version record with
an anchor for every folded post. Per-version detail lives in the
changelogs and compare views linked at the end.

## The rendering surface: the ISO 80000 profile and the LaTeX corpus

0.1.25 made the ISO 80000 presentation profile a first-class rendering
target in five pieces, each closed with fixtures and evidence. The
MathML Core §3.2.1 identifier defaults render: a bare `<mi>x</mi>` and
a bare single Greek letter take the plane-1 Mathematical Alphanumeric
italic glyph, while multi-character identifiers (`sin`, `log`), a
single-character `mtext`, `mn` digits and string literals stay upright.
Explicit `mathvariant` values are honoured through `msub`, `msup`,
`msubsup`, `munder`, `mover`, `munderover`, `mfrac` and table cells,
and inherited from an enclosing `mstyle`. U+2009 THIN SPACE (3/18 em),
U+200A HAIR SPACE (1.5/18 em) and U+00A0 NO-BREAK SPACE (4/18 em)
became layout advances in eighteenths of an em rather than glyph
lookups, so the profile's thin-space tokens render on a face with no
U+2009 glyph. The design document gained the named preset
`spacing.profile: "iso-80000"`, which makes the dictionary's binary and
default/relational classes thin while an authored `lspace`/`rspace`,
an explicit class width or the scale still wins; the design document
itself is described in [the configuration-surface
post](/blog/2026-12-19-logifos-configuration-surface). The finite-part
integral U+2A0D `⨍` decodes as an operator token and takes the prefix
large-operator class H with its 3/18 em symmetric spacing like the
other integral signs. The scoreboard moved from 16,546 to 16,550 pass
outcomes, with 1,604 typed refusals and zero failures, and the
contract checker stood at 91 cases.

0.1.27 moved the conversion boundary: the engine pins plurimath-rs
0.1.1 (revision `1b814417`), and its wire decode closes over the LaTeX
vocabulary that release converts. Conversion coverage lifts from 29 to
126 of the 128 KaTeX sources — the bare `\over` fraction, `\boxed` and
`\cancel`, `\substack`, the LaTeXed table environments, `\binom`,
`Large` and `footnotesize`, `widecheck`, the `mathnormal`/`mathsfit`
font commands and the KaTeX wrappers crossing unchanged; the boundary
itself is told in [the one-conversion-boundary
post](/blog/2026-12-19-logifos-one-conversion-boundary). The reference
scoreboard reads 16,837 pass outcomes with 1,317 typed refusals and
zero failures: the KaTeX corpus renders 115 of 128 documents on Cambria
Math and 125 on STIX Two Math, from 28 each, and the MathML corpora are
unchanged. The security gate went green with it: serde_json moved to
1.0.157 and serde to 1.0.230, a vendored copy of moxml moves to
quick-xml 0.41 through a cargo patch, and `cargo-audit` and
`cargo-deny` pass.

## One typed, batch-capable API across three runtimes

0.1.31 turned results into typed objects in every runtime: in Ruby
(logifos-ruby#86) `Logifos::Capabilities`, `Logifos::ContractIdentity`,
`Logifos::Limits`, `Logifos::ParsedFormula` and `Logifos::SvgResult`,
with a new `NativeRuntime#parse`; in Python (logifos-python#42) frozen
dataclasses, the `py.typed` marker and annotated public functions, where
the same change fixed `render()` — it had validated an old result shape
the engine never returns, so every successful render raised
`ProtocolError`; and in TypeScript (logifos-ts#44)
`Runtime#renderMathml`. A result that does not match the wire shape
raises `ProtocolError` in Ruby.

0.1.32 (engine revision `c9859815`) added the `batch` op: many `parse`
and `render` items in one request under one shared options block, the
font bytes decoded and hash-verified once, each item answering with its
result or the typed refusal a single request would return for the same
fields, and a refused item never stopping the rest. `batch_items`
bounds the list at 1,024 and the response ceiling rose to 8 MiB. The
`throughput` example measured 4.95 ms per document in page-sized
batches against 132.8 ms per document for the stateless
single-request path — 26.8x lower, on a loaded host (load average about
82) that inflated both columns roughly tenfold. `parse` accepts
`format: "latex"` and converts through plurimath's facade into the
same Formula model the MathML parse returns. Any alternative text makes
the root `<svg>` an accessible image — `role="img"` with the same text
as `aria-label` beside the `<desc>` — and `design.alt_text: "speech"`
narrates the formula from the typed model. The runtimes gained
`parse_latex` and `render_latex` in Ruby and Python (`parseLatex`,
`renderLatex` in TypeScript), typed `batch` and `renderMany` in
TypeScript, the `logifos/auto` entry (`typeset` scans a page's `<math>`
elements, renders them in batches through one shared runtime and font,
replaces or annotates each element, and reports per-element refusals
without stopping the page), and a single-file `dist/logifos.js` ES
module built without a bundler. The train also published
`docs/REFUSALS.md`, mapping the remaining scoreboard refusals to their
owners: the glyph audit showed that supplying the other grading face
resolves 151 of the 673 named glyph refusals, while 522 need a face
that carries the character.

The 0.1.34 post named for the runtime work records the rest of the
parity in one place (its body covers 0.1.35 through 0.1.41). Python
got `logifos.batch` and `logifos.render_many` (logifos-py#53) —
`render_many` parses and renders in chunks of 64 in source order,
retrying a chunk refused a resource limit per source — and the same
helpers merged into logifos-ruby (logifos-ruby#97) and ship in its
0.1.35 gem. The contract documents match the wire: `docs/CONTRACT.md`,
the request and response schemas, `contracts/pins.json` and the checker
now describe the capabilities, parse, svg and batch result shapes, the
error codes and stages the engine emits, the 32-level JSON depth and
65,536-byte source ceilings, and the pinned Formula contract.
`logifos::api` wraps the JSON boundary for Rust callers — `negotiate`,
`parse`, `render`, `render_mathml`, `render_latex` and `batch` answer
typed results or an `ApiError` carrying the typed `Failure`. Ruby's
Ractor context architecture (logifos-ruby#98), `Logifos::Context`
(logifos-ruby#102, in 0.1.36), the Ractor audit (logifos-ruby#109–#114,
in 0.1.39) and libc-explicit GNU Linux gem names — `x86_64-linux-gnu`,
`aarch64-linux-gnu` and `arm-linux-gnu` beside the `-linux-musl` gems,
so Alpine resolves its musl build (logifos-ruby#106, in 0.1.37) —
completed the Ruby runtime. Engine 0.1.2 (release commit `7494e263`)
became the pin under every runtime (ts#57, py#57, ruby#108): npm
0.1.35, PyPI 0.1.35, gem 0.1.38. `UNSUPPORTED_ALT_TEXT` maps to a typed
error in the TypeScript (ts#52) and Python (py#52) runtimes, and the
`logifos` crate dropped the C-ABI leftovers it never compiled.

## Installing without a compiler, on every platform

0.1.30 took the Rust toolchain out of the TypeScript install. The npm
package ships the verified WASM transport artifact at
`vendor/logifos-wasm/` — `receipt.json` and the `nodejs/` and `web/`
targets, the exact output of the engine's WASM workflow at core
revision `d8a7f7c1`. The package gate rebuilds the artifact from the
pinned revision, requires its receipt to match the `receiptSha256`
trust anchor byte for byte, packs it into the tarball, installs the
tarball into a consumer and runs the real transport in Node and
headless Chrome; the runtime verifies the receipt and every target
file's SHA-256 before it executes glue or instantiates WASM. In Node,
`initialize()` now defaults to the bundled artifact; an explicit
`artifactDirectory` still loads another verified copy, and the browser
entry keeps taking an `artifactUrl`. The Ruby gem and the Python wheel
already shipped their precompiled engines, so with the npm package
carrying its artifact all three installs run without a compiler.

0.1.33 widened the Python wheel matrix to the fourteen platforms
semalume-py supports: `macosx_10_12_universal2`; manylinux2014 on
`x86_64`, `aarch64`, `armv7l`, `i686`, `ppc64le` and `s390x`;
musllinux_1_2 on `x86_64`, `aarch64`, `armv7l` and `i686`; and `win32`,
`win_amd64` and `win_arm64`. Every Linux leg builds through
maturin-action's manylinux and musllinux containers, the desktop
runners replay the test suite through the installed wheel with the
ctypes tier included, the musllinux x86_64 and aarch64 wheels install
and run inside Alpine, and the publish workflow asserts all fourteen
are staged before the upload. The same release made the Ruby runtime
Ractor-safe on both
tiers (logifos-ruby#91): each Ractor builds its own
`Logifos::NativeRuntime`, the ffi cdylib tier binds through
`FFI::DynamicLibrary` and `FFI::Function`, and the lazy extension load
fills its state cache on the main Ractor only. The five Rust crates
went to crates.io at 0.1.1 with trusted publishing configured, told in
[the crates.io post](/blog/2026-12-21-logifos-crates-io-bare-name-trusted-publishing).

## Ruby 4.1, twice: preview binaries withdrawn, then the released interpreter

0.1.34 added Ruby 4.1 (logifos-ruby#93): four new CI lanes (Linux
x86_64, Linux ARM64, macOS Intel, macOS Apple Silicon), Ruby 4.1
cross-compiled into every platform gem beside the 3.2 to 4.0 builds,
and an rb-sys pin (`abec4877`) that builds the extension on 4.1. The
update note on that post and the 0.1.41 post record what happened
next: the 4.1 binaries of 0.1.34 through 0.1.36 were built against
4.1.0-preview1 and withdrawn in 0.1.37 — the final's ABI differs, and a
released Ruby compiles no ABI gate, so a preview binary would have
loaded silently and misbehaved. Through 0.1.40 the platform gems keep
the gemspec's `>= 3.2.0` floor so a newer Ruby runs the ffi cdylib tier
(logifos-ruby#115).

0.1.41 answered Ruby 4.1.0 — released on 2026-12-25 — the same week:
every Linux and macOS platform gem carries `lib/logifos/4.1/logifos_native`
beside the 3.2 through 4.0 builds (logifos-ruby#116 and #119). No
published `rbsys/*:docker-rake-compiler-dock-1.13` image carries 4.1.0
final, so the cross-gem trains cross-build the released Ruby inside the
dock image before the gem build: the official tarball verified against
its pinned sha256, rake-compiler-dock's own cross-ruby step run with
the image's flags per platform family, and a patch adding
`<linux/types.h>` for the statx file-id block that 4.1.0 final's
`file.c` is new since preview2 and musl's headers do not type. The
darwin 4.1 extension compiles rb-sys's two stable-API shims itself — in
the cross build the shim object came from the host compiler and ld64
ignored it, so the bundle loaded and died on its first request until
the macOS Ruby 4.1 smoke caught it — and four `smoke-ruby-41` jobs load
the binary on the released interpreter before publishing. Windows
waits: magnus 0.9.4 does not compile against Ruby 4.1's `rb_len_t`
signatures on LLP64, and RubyInstaller ships no 4.1 to smoke on
(logifos-ruby#117), so a Ruby 4.1 on Windows installs the platform gem
and runs the ffi cdylib tier. The update in the 0.1.41 post records
that 0.1.42 drops the stopgap: the vendored cross-build patches are
rake-compiler-dock's own 4.1.0 set, and the smokes take the released
interpreter from ruby/setup-ruby v1.350.0+.

*Update, 2026-12-28:* 0.1.45 ships the Windows Ruby 4.1 binaries
(logifos-ruby#117). magnus 0.9.4 is vendored with the upstream fix
(matsadler/magnus b3a19f5d, "use rb_len_t for windows compatibility on
Ruby 4.1"): the Ruby C API's length and index arguments are typed
`rb_len_t`, `c_long` below 4.1. The cross-gem trains build 4.1.0 for the
mingw hosts too, two `smoke-ruby-41-windows` jobs load the binary on
RubyInstaller 4.1.0, and the CI matrix gains the windows-2025 Ruby 4.1
leg. Ruby 4.1 on Windows runs the MRI extension like every other platform.

## What to adopt

Install the current release of each runtime — the versions are listed
on the [install page](/install) and the [status page](/status) — and then
check the items below against what you run:

- **Ruby on 4.1:** if you run Ruby 4.1, upgrade to 0.1.41 or later. The
  0.1.34 through 0.1.36 platform gems carry the 4.1.0-preview1 ABI and were
  withdrawn; on 4.1 before 0.1.41 the gem falls back to the ffi cdylib tier.
  On Alpine, the `-linux-musl` gems resolve correctly from 0.1.37.
- **TypeScript:** `initialize()` with no argument uses the bundled,
  receipt-verified WASM artifact; when you serve the browser entry, serve
  `vendor/logifos-wasm/` and pass `artifactUrl`.
- **Batch work:** if you render many formulas, use `batch` (Ruby, Python,
  TypeScript) and `render_many` (Python, Ruby) — the measured 26.8x in
  0.1.32 was against the stateless single-request path, on a loaded host.
- **LaTeX:** `parse_latex` and `render_latex` (Ruby, Python),
  `parseLatex` and `renderLatex` (TypeScript), or `format: "latex"` on
  `parse`. The conversion is the cost: [the head-to-head
  receipt](/blog/2026-12-20-logifos-head-to-head-receipt-latex-column)
  records the LaTeX conversion beside KaTeX.
- **ISO 80000 documents:** if you publish ISO 80000 documents, set
  `spacing.profile: "iso-80000"`; the
  configuration reference is in [the configuration-surface
  post](/blog/2026-12-19-logifos-configuration-surface).
- **Accessible output:** if you need accessible output, any alternative text
  makes the SVG an accessible image; `design.alt_text: "speech"` adds the
  narration.
- **Batch outcomes:** each item carries its own typed refusal, so one bad
  formula never fails the rest of your page.

## The per-version record

Each folded post, in order, with an anchor. Its old URL now redirects
to that anchor in this post; the per-version detail is in the
changelogs and compare views that follow.

<ul>
  <li id="v0-1-25"><strong>0.1.25</strong> — 2026-12-19 — the ISO 80000 profile renders end to end: MathML Core identifier defaults, <code>mathvariant</code>, thin-space tokens, <code>spacing.profile: "iso-80000"</code> and the U+2A0D finite-part integral; scoreboard 16,550 pass.</li>
  <li id="v0-1-27"><strong>0.1.27</strong> — 2026-12-19 — the conversion boundary moves to plurimath-rs 0.1.1: the KaTeX corpus converts 126 of 128 sources and renders 115 on Cambria Math and 125 on STIX Two Math, the scoreboard stands at 16,837 pass, and the Security Audit is green.</li>
  <li id="v0-1-30"><strong>0.1.30</strong> — 2026-12-20 — the npm package ships its precompiled, receipt-pinned WASM artifact at <code>vendor/logifos-wasm/</code>; all three installs run without a compiler.</li>
  <li id="v0-1-31"><strong>0.1.31</strong> — 2026-12-20 — typed result objects in Ruby, Python and TypeScript, the <code>parse</code> and <code>render_mathml</code> helpers, and the Python <code>render()</code> result fix.</li>
  <li id="v0-1-32"><strong>0.1.32</strong> — 2026-12-21 — the <code>batch</code> op, LaTeX at the wire boundary, accessible SVG with a speech narration, the <code>logifos/auto</code> entry and the single-file browser build.</li>
  <li id="v0-1-33"><strong>0.1.33</strong> — 2026-12-22 — fourteen PyPI wheel platforms, Ractor-safe Ruby on both tiers, the five crates on crates.io at 0.1.1.</li>
  <li id="v0-1-34-ruby-4-1"><strong>0.1.34 (Ruby 4.1)</strong> — 2026-12-23 — Ruby 4.1 CI lanes and 4.1 platform gems; the preview1 4.1 binaries were withdrawn in 0.1.37.</li>
  <li id="v0-1-34-typed-api"><strong>0.1.34 to 0.1.41 (runtimes)</strong> — 2026-12-23 — <code>batch</code> and <code>render_many</code> in Python and Ruby, the aligned wire contract, the typed Rust API, the Ractor context architecture, libc-named Linux gems, engine 0.1.2 under every runtime, and the released Ruby 4.1.0 in the platform gems.</li>
  <li id="v0-1-41"><strong>0.1.41</strong> — 2026-12-26 — the released Ruby 4.1.0 in every Linux and macOS platform gem.</li>
</ul>

When you need everything between two versions, read the repository rather
than this post: [the engine changelog](https://github.com/logifos/logifos-rs/blob/main/CHANGELOG.md)
and [the Ruby runtime history](https://github.com/logifos/logifos-ruby/blob/main/HISTORY.txt)
carry each entry in full; the compare views
[v0.1.24...v0.1.41](https://github.com/logifos/logifos-ruby/compare/v0.1.24...v0.1.41)
and
[v0.1.24...v0.1.35](https://github.com/logifos/logifos-py/compare/v0.1.24...v0.1.35)
span the train in Ruby and Python, [the Python releases](https://github.com/logifos/logifos-py/releases)
list each wheel release, and [the engine releases](https://github.com/logifos/logifos-rs/releases)
with [the logifos-v0.1.2...main compare view](https://github.com/logifos/logifos-rs/compare/logifos-v0.1.2...main)
cover the crates. The TypeScript runtime publishes no changelog file;
its history is in [the logifos-ts repository](https://github.com/logifos/logifos-ts)
and the npm package's version history.
