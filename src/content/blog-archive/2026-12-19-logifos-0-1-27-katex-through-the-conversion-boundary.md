---
layout: ../../layouts/BlogPost.astro
date: "2026-12-19"
authors:
  - Logifos Team
title: "Logifos 0.1.27: KaTeX through the conversion boundary"
description: "The Logifos math formula engine moves its conversion boundary to plurimath-rs 0.1.1: the LaTeX corpus converts 126 of 128 sources, renders 115 on Cambria Math and 125 on STIX Two Math, the scoreboard stands at 16,837 pass with zero failures, and the Security Audit is green — with 0.1.27 runtimes on RubyGems, npm and PyPI."
---

The conversion boundary is plurimath's, and it just moved: Logifos 0.1.27 pins
plurimath-rs 0.1.1 (revision `1b814417`) and closes its wire over the new LaTeX
vocabulary that release converts. The scoreboard moves accordingly — from
16,550 pass outcomes to 16,837, with 1,317 typed refusals and zero failures —
and the security gate is fully green for the first time.

## KaTeX through the boundary

Plurimath-rs 0.1.1 lifts the LaTeX conversion coverage from 29 to 126 of the
128 KaTeX sources. The engine's wire decode closes over every new converted
shape: the bare `\over` fraction, `\boxed` and `\cancel` (the menclose box and
updiagonalstrike notations), `\substack` as a table, the LaTeXed table
environments (`cases`, `bmatrix`, `split`, `vmatrix`) with the cases
pseudo-delimiter kept off the fence row, the `\binom` two-row table, the
`Large` and `footnotesize` size commands, `widecheck` as the check accent,
the `mathnormal`/`mathsfit` font commands, the KaTeX wrappers (`mathchoice`,
`raisebox`, `htmlId`, `htmlStyle`, `hbox`) crossing unchanged, and the colour
name spelled as a `Text` value field. The pre-converted wire export
(`katex-wire`) is re-derived at the same revision and grades the same.

The reference scoreboard now reads: 115 of 128 KaTeX documents render on
Cambria Math and 125 on STIX Two Math (from 28 each), the remaining refusals
being two source parse errors and the grading face's missing glyphs. The
MathML corpora are unchanged.

## The security stack

Plurimath-rs 0.1.1 relaxes its exact serde stack pins to compatible ranges, so
the workspace's serde_json moves to 1.0.157 (clearing the three serde_json
advisories) and serde to 1.0.230. The release also pulls moxml 0.1.9, whose
quick-xml 0.36 dependency carries two current advisories; a vendored copy of
moxml in the engine workspace moves it to quick-xml 0.41 with the one changed
call ported, applied through a cargo patch, and the WASM receipt's source
list covers the vendored tree. `cargo-audit` reports no vulnerabilities and
`cargo-deny` passes its advisories and licenses checks.

## Released

The shared conformance testsuite is refreshed at the new engine revision:
8,503 rows, 16,837 per-font outcomes, 671 payloads. The three runtimes
publish 0.1.27 in lockstep from the same engine revision — `gem install
logifos`, `npm install logifos`, `pip install logifos` — with the same
deterministic SVG and the same release checks.
