---
layout: ../../layouts/BlogPost.astro
date: "2026-12-09"
authors:
  - Logifos Team
title: "Logifos: a conformance testsuite before a rendering release"
description: "Logifos is a math formula engine with a Rust core and Ruby, TypeScript, and Python runtimes, built testsuite-first: a shared corpus of 17,898 upstream cases with pinned fonts and byte-compared SVG, a public scoreboard, and deterministic rendering through one JSON facade."
---

Formula engines are commonly validated after their first demonstration,
which leaves the edge cases to be discovered by users over subsequent
years. A formula renderer that handles most documents correctly is more
dangerous than one that handles few, because the documents it mishandles
are the unusual ones — the nested radical with a querying accent, the
matrix with aligned columns, the equation whose glyph the font does not
carry — and those are precisely the formulas that appear in published
standards, papers, and specifications, where a rendering defect is
visible to every reader and cannot be recalled. The economics of the
failure are also one-sided: a rendering engine is embedded in pipelines,
and an edge-case defect in an embedded component is discovered by the
pipeline's users, diagnosed by the pipeline's maintainers, and fixed by
the engine's authors — three parties, one bug, and weeks of distance
between them.

The deeper problem is measurement itself. A formula's rendering is
deterministic only when every input to it is pinned: the formula, the
fonts, the layout algorithm, and the SVG emission. A benchmark that
compares screenshots across machines, or expectations recorded against
whatever fonts the recorder happened to have, measures an uncontrolled
experiment. Conformance for a formula engine therefore requires the
same apparatus that conformance for a canonical format requires — pinned
inputs, pinned fonts, byte-level expectations — and that apparatus had
not been built for this problem before.

Logifos reverses that order. It is a math formula engine with a Rust core
and Ruby, TypeScript, and Python runtimes, and the first artifact that
the project shipped was the conformance testsuite: a corpus of 17,898
formula cases harvested from six upstream sources, each recorded with the
exact SVG the engine must produce for it under pinned reference fonts, so
that implementations claiming identical semantics have a referee before
they have a release. The project maintains a public scoreboard against
that corpus, and the current scoreboard reads as its design intends:
12,083 cases pass, 5,815 produce typed refusals, and zero produce
failures — the engine either renders a formula to the recorded bytes or
refuses it with a named reason, and the difference between those two
outcomes is data.

## The testsuite as the first artifact

The logifos-testsuite repository holds the corpus in a form built for
verification rather than for demonstration. Each case is a YAML record
whose input and desired outcomes are inline: for each of the two grading
fonts — Cambria Math and STIX Two Math, pinned by SHA-256 digest and face
index — the case records the deterministic SVG the engine must emit
together with the laid-out metrics of the result, its width, height, and
depth. The fonts are pinned because a formula's rendering is a function
of its font, and a corpus graded against "whatever the runner has" would
measure the runner rather than the engine.

The recorded outcomes carry provenance of their own. The corpus's
provenance file names the engine version and the corpus revisions that
produced it, and the suite's verification script re-emits every case and
compares byte for byte, so a claim of conformance is re-checkable from
the repository without access to the machine that recorded it. The
current generation records 425 payload blobs, roughly 354 megabytes of
pinned expectations, and the payloads' schema is itself a contract under
the project's pinned-contracts mechanism, where unresolved schema pins
are tracked as named cards rather than left implicit.

The choice of what to pin follows from what SVG rendering consumes. Two
fonts, Cambria Math and STIX Two Math, were selected as the grading
references because they are the two math typefaces that document
pipelines actually embed, and grading against both keeps the engine
honest about font-dependent behavior — a glyph present in one and absent
in the other becomes a refusal with the font named, rather than a
rendering that works only by accident of the recorder's system.

## What a case records

A case in the suite is a YAML record whose input and desired outcomes are
inline. The SVG is one outcome, not the only one: per grading font, the
case records the deterministic SVG and the laid-out metrics — width,
height and depth in CSS pixels — so a change that keeps the bytes but
moves the box is still a diff. The payload schema is versioned
(`logifos-testsuite/render/2`), and a case lists an outcome for every
grading font that renders it, because fonts cover different glyph sets and
the coverage gap is itself recorded rather than smoothed over.

Verification is one command. `scripts/verify.sh` exits 0 when the freshly
emitted tree matches the pinned YAML outcomes byte for byte — SVG and
metrics per font — and every emitted render is represented in the stage
definitions. A diff means the engine's rendering changed; the stage is then
updated deliberately, with the engine change that justifies the diff, in a
reviewed pull request. Conformance is therefore not a claim you have to
take on trust: it is a script you can run against a checkout.

## Corpora from upstream, never redistributed

The 17,898 cases are not the project's invention; they are harvested
from the sources that already exercise formula rendering in production,
and the suite fetches them from pinned upstream repositories rather than
redistributing them. The primary source is the Plurimath testsuite, the
corpus of the Ruby formula engine that standards publishing already
relies on; the others are Lasem, KaTeX, MathJax's test corpus, JEuclid,
and the WebKit MathML tests. A seventh source, katex-wire, is derived
rather than harvested: KaTeX's LaTeX sources pass through Plurimath's
conversion boundary, so the corpus tests LaTeX inputs at the same
boundary the pipeline uses. Pinning the upstream revisions in the
suite's provenance keeps the harvest reproducible in both directions: a
corpus regeneration names the upstream revision it drew from, and an
upstream revision names the corpus generation that recorded it.

The choice of sources is the choice of what the engine must eventually
be able to do. A corpus built only from an engine's own documents
demonstrates an engine; a corpus built from five independent projects'
test suites confronts it with the constructs that other renderers
considered worth testing, including the ones Logifos has not implemented
yet — and the scoreboard's typed refusals are how the engine says so.

## Architecture

The Rust core is organized as ten crates along the rendering pipeline:
syntax models parse the input language, a transform stage normalizes it
into the central Formula model, a layout stage computes the box tree, and
the SVG stage emits the deterministic output. Raster output is
deliberately out of the core: PNG rendering belongs to the calling
runtime's side of the boundary, performed by its own SVG-to-PNG utility,
because rasterization depends on the host's graphics stack while the
engine's contract is the SVG itself. The central Formula model
is not a new invention — it is the Plurimath Formula model, the same
common model that plurimath-rs carries, which places Logifos's rendering
directly in the lineage of the Ruby formula stack rather than beside it,
and means a formula that already exists as a Plurimath object needs no
re-parsing to be rendered: you render the object you already have.

All runtimes enter through one boundary: a JSON facade with typed
refusals and contained panics, so that the Ruby, TypeScript, and Python
wrappers are calling conventions over a single engine and contain no
second layout engine of their own. The facade reports what it cannot do
as data — a refusal names its kind, such as an unsupported attribute or a
missing glyph — rather than producing a wrong rendering, and panics are
contained at the boundary rather than crossing it into the host language.
The typed-refusal discipline is what makes the scoreboard's zero-failure
line meaningful: a case that cannot be rendered is never silently
mis-rendered to keep a number up, because the harness counts refusals
separately and the engine has no output path that produces an unrecorded
result.

Fonts are a boundary of their own. The engine never bundles fonts: the
caller supplies them per call, in a fallback order it controls, and the
engine renders against what it is given. The property this preserves is
reproducibility — a document pipeline pins its fonts, and the rendering
follows the pins, on every machine.

The project states its lineage honestly: the implementation is
clean-room, with no Lasem relation and no Lasem code, and the existing
formula renderers — JEuclid, Lasem, WebKit's MathML, MathJAX, KaTeX — are
study references whose test corpora, not whose code, inform the engine.
Operationally, Logifos follows the parsanol family pattern: one Rust
core, per-language runtime repositories, shared corpora, and lockstep
release trains, the same structure the Etassia and Ceradoc projects use.

## The scoreboard

The scoreboard on this site is generated from the scoreboard data and
reports the corpus by source and by font. The WebKit MathML corpus, the
largest, contributes 4,029 cases across the two fonts, with 2,840 and
2,893 passing; the MathJax corpus contributes 2,254 with 1,087 and 1,134
passing; the Plurimath testsuite, the primary source, contributes 2,112
with 1,862 and 1,869 passing, which is the number that matters most for
the standards pipeline the engine serves. Lasem's corpus passes at 198
and 200 of 422, and KaTeX's 128 cases refuse with a single named reason —
the LaTeX path is not yet wired for rendering — while the tiny JEuclid
set is recorded honestly as almost entirely unimplemented.

The refusal ledger is as informative as the pass ledger. The most common
refusal, at 854 cases in the MathJax corpus, is an unsupported attribute
in the transform stage; missing glyphs and not-yet-implemented constructs
follow. Each refusal is a work item with a count attached, and the
scoreboard's development is visible in the project's changelog, where
passing counts have moved from twelve thousand to nearly fourteen thousand
within a single release cycle as the transform stage absorbs the named
gaps. The trajectory is the point of publishing the scoreboard at all:
conformance is not a launch-day claim but a curve, and the curve is
public from the project's first day.

## The runtimes

The three runtime packages carry the same engine to the languages that
publish formulas. The Ruby gem embeds the core through a native extension
with a portable dynamic library fallback, and it is the runtime through
which the Plurimath pipeline renders; the TypeScript package compiles the
core to WebAssembly with separate entries for Node and the browser; and
the Python package ships a PyO3 extension with a ctypes tier beneath it.
The first runtimes were published in December 2026 — you can install them
with `gem install logifos`, `npm install logifos`, and `pip install
logifos` — while the Rust core itself is carried inside them pending its
own release train.
The two-tier pattern in each runtime — a native extension where the host
supports building one, and a portable library beneath it — follows the
family's established release shape, and keeps installation working on
platforms where compiled extensions are inconvenient.

The runtime wrappers earn their thinness from the facade: a wrapper adds
a calling convention, and the calling convention is verified against the
same corpus the core passes, so a wrapper release inherits the engine's
conformance rather than asserting its own. The scoreboard is therefore a
statement about every runtime at once, which is the property the
testsuite-first design was chosen to produce.

## The language roadmap

Today the facade parses MathML, which is the interchange form the
standards pipeline produces and consumes. A LaTeX syntax crate has landed
in the core's unreleased line, and AsciiMath is planned to follow last,
completing the three notations that technical publishing actually mixes.
The order is deliberate: MathML is the format the corpus is richest in
and the pipeline is built on, LaTeX extends the corpus's KaTeX coverage
through the existing conversion boundary, and AsciiMath rides the same
syntax-model layer both established. The corpus anticipates each stage:
the KaTeX cases that refuse today with a single named reason are recorded
in their LaTeX source form already, so wiring the LaTeX syntax model
through turns recorded refusals into graded renderings without new
harvesting.

The project's roadmap stages run from bootstrap through parse,
transform, layout, SVG, and the per-runtime releases, and its retirement
criterion for the predecessor is stated in the same measurable terms as
everything else: Lasem is retired when logifos-ruby passes the same
corpus that Lasem served. Until that line is crossed, the scoreboard
records the distance to it.

## Availability

Logifos is developed in the open under the logifos organization. The Ruby
runtime installs with `gem install logifos`, the TypeScript package with
`npm install logifos`, and the Python package with `pip install
logifos`, all under the MIT license; the testsuite, the scoreboard data,
and the Rust core are in the organization's repositories, and this site
publishes the scoreboard, the status, and the architecture as pages
generated from the same data the CI produces. A formula engine that
refuses what it cannot render and byte-compares what it can is the
foundation the standards pipeline needs, and the scoreboard shows you
exactly how far along that foundation is — in public, per corpus, per
font, with every refusal carrying its own named reason.
