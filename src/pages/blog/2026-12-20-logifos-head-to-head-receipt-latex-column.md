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

With the font kept loaded, logifos's median is below MathJax's on
mathjax-test (0.82 of it) and above on plurimath-testsuite (1.17), lasem
(1.14) and webkit-mathml (1.09); JEuclid's single shared document sits at
2.07. The run shared a loaded host (load average about 40 to 120 on 10
cores), so the absolute numbers run above the 2026-12-07 receipt's — the
tables are on the [benchmarks page](/benchmarks.html).

The corpus that now carries a logifos column is the LaTeX one: logifos
converts the 128 KaTeX strings through plurimath's facade and renders them
through the native stages with the font loaded once, 125 of 128, at a mean
of 124 ms and median 100 ms against KaTeX's 132.7 µs and 92.0 µs on the
118-document shared set. The conversion is the cost, not the engine:
`x + 1` renders through the native stages in 64 µs but converts in 75 ms,
because latexmath-rs 0.1.1 builds a fresh `Parser` inside its big-stack
worker on every parse and re-reads its 7.7 MB grammar artifact.

The receipt, its methodology and the harness are in
[benchmarks/sota](https://github.com/logifos/logifos-rs/tree/main/benchmarks/sota);
[the receipt itself](https://github.com/logifos/logifos-rs/blob/main/benchmarks/sota/results/2026-12-20-render.md)
and [docs/BENCHMARKS.md](https://github.com/logifos/logifos-rs/blob/main/docs/BENCHMARKS.md)
carry the full tables.
