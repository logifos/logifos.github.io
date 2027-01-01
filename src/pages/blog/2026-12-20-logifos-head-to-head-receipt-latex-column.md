---
layout: ../../layouts/BlogPost.astro
date: "2026-12-20"
authors:
  - Logifos Team
title: "The 2026-12-20 head-to-head receipt: logifos beside MathJax and KaTeX"
description: "The Logifos math formula engine records a 2026-12-20 head-to-head receipt: logifos beside MathJax on the MathML corpora and beside KaTeX on the LaTeX corpus, where the LaTeX conversion is the cost."
---

The 2026-12-20 head-to-head receipt measures the engine after the conversion
boundary and the face cache. The shared sets grow from 4,647 to 6,977
documents, logifos refusals fall from 3,044 to 582, and the native stages
refuse no case after the boundary rendered it (from 111).

## How the receipt is measured

Every engine renders byte-identical documents: the reference corpora's MathML
cases, each file's hash checked against its manifest. The runners are native —
logifos through the Rust facade, MathJax 4.1.3 and KaTeX 0.19.1 in Node. A
document is timed only after one full render succeeded, so a refusal is
counted and never dropped from the denominator; the timing is min-of-N per
document, N = 15 for the native and MathJax timings and N = 3 for the facade
timings, because each facade request pays the font.

logifos is measured twice, and the two numbers answer different questions. The
**facade** leg is a `parse` request plus a `render` request — the shape a
runtime pays, which decodes and hashes the font on every request. The
**native** leg is the same render through the native stages with the font
loaded once beforehand, which is what the engine itself costs. MathJax loads
its fonts at startup, so the native leg is the fair comparison and the facade
leg is the honest one.

Receipts are dated and immutable: new hardware or new engine versions produce
new receipts, and old ones are never overwritten. This one ran on a loaded
host — load average about 40 to 120 on 10 cores — so every engine's absolute
times run above the 2026-12-07 receipt's. When you read the tables, read the
ratios, not the absolutes.

## The MathML columns

With the font kept loaded, logifos's median is below MathJax's on
mathjax-test (0.82 of it) and above on plurimath-testsuite (1.17), lasem
(1.14) and webkit-mathml (1.09); JEuclid's single shared document sits at
2.07. Its mean is above MathJax's on every corpus, 1.10 to 1.54 and 2.07 on
JEuclid, and the tail is where the native render's cost lives: logifos's
slowest shared documents are slower — a 19.2 ms maximum against 9.3 ms on
lasem, and 17.7 ms against 9.3 ms on mathjax-test. You can read the full
tables on the [benchmarks page](/benchmarks.html).

Refusals are published beside the timings, per corpus, because a fast row that
rendered nothing would not be a fast row. Of each corpus's documents, logifos
refused 21 of 422 on lasem, 96 of 2,254 on mathjax-test, 114 of 2,112 on
plurimath-testsuite, 348 of 4,029 on webkit-mathml and 3 of JEuclid's 4;
MathJax refused 38, 154, 322, 1,099 and 3 on the same documents.

Two notes for when you read the columns. The shared sets are larger than the
2026-12-07 receipt's because the conversion boundary renders documents logifos
refused at that receipt — and the newly shared documents are the heavier ones,
which is part of why the ratios moved along with the loaded host. And JEuclid's
row is one document: a single measurement, not a distribution, published
anyway because a table that only shows victories is marketing, not measurement.

## The LaTeX column

The corpus that now carries a logifos column is the LaTeX one: logifos
converts the 128 KaTeX strings through plurimath's facade and renders them
through the native stages with the font loaded once, 125 of 128, at a mean
of 124 ms and median 100 ms against KaTeX's 132.7 µs and 92.0 µs on the
118-document shared set. KaTeX typesets 121 of its own corpus's 128 strings;
logifos's three refusals are two source parse errors and one missing glyph.

The conversion is the cost, not the engine:
`x + 1` renders through the native stages in 64 µs but converts in 75 ms,
because latexmath-rs 0.1.1 builds a fresh `Parser` inside its big-stack
worker on every parse and re-reads its 7.7 MB grammar artifact
(`artifacts/latex.json`), verifying its checksum each call, instead of
reusing the loaded grammar. The same corpus with the conversion removed says
so: over the pre-converted wire export (`katex-wire`, re-derived at
plurimath-rs 0.1.1 — 126 converted, 2 refused at conversion) the engine
renders 115 on Cambria Math and 125 on STIX Two Math.

You can check the numbers yourself: the receipt, its methodology and the
harness are in
[benchmarks/published](https://github.com/logifos/logifos-rs/tree/main/benchmarks/published);
[the receipt itself](https://github.com/logifos/logifos-rs/blob/main/benchmarks/published/results/2026-12-20-render.md)
and [docs/BENCHMARKS.md](https://github.com/logifos/logifos-rs/blob/main/docs/BENCHMARKS.md)
carry the full tables.

## The facade's per-request font cost

The facade leg is worth reading on its own. Through the facade, every formula
costs about 26 ms whatever the corpus — against a native render of 41 to
421 µs — because the facade builds a font provider from the request's bytes on
every render: the base64 decode of about 1.1 MB of text for STIX Two Math,
the SHA-256 over the 838 KB, then the face's table parse. The render is not
what is paid.

The lever taken since is a content-addressed face cache inside the facade,
keyed by the `(sha256, face_index)` the request already proves against its own
bytes: the face parse happens once per content, and the boundary render falls
from 26.2–27.1 ms to 11.6–12.2 ms, the remainder being the per-request decode
and hash the wire's shape requires. This receipt measures the cached facade —
13.1 to 18.8 ms per document for the parse and render requests together, on
the loaded host.
