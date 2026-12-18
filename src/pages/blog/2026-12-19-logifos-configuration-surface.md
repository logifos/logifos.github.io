---
layout: ../../layouts/BlogPost.astro
date: "2026-12-19"
authors:
  - Logifos Team
title: "Logifos's configuration surface: one design document beside the formula"
description: "The Logifos math formula engine turns editor-only typesetting knobs into a versioned, headless design document that travels with the render request — constants, spacing, structure behavior, canvas and alternative text."
---

A rendering engine usually hides its typesetting behavior inside code. The
Logifos math formula engine makes it a document: a versioned `design` block
beside the formula in the render request, accepted by every runtime as a
YAML file, a JSON file or a native mapping. Every field is optional, and a
field the document does not name keeps the font's own value.

## What the document carries

- **The 51 OpenType MATH constants**, named by the same snake_case names the
  specification records, in em at the call's size (`fraction_rule_thickness`,
  `axis_height`, `radical_vertical_gap` and the rest). Values are finite and
  within ±8 em.
- **Operator spacing**: a `scale`, class widths in mu (`thin_mu`,
  `medium_mu`, `thick_mu`), and a named preset — `spacing.profile: "iso-80000"`
  — that makes the binary and default/relational classes thin (3/18 em) while
  letting authored `lspace`/`rspace` and explicit class widths win.
- **Structure behavior**, the per-structure toggles the reference product
  exposes in its editor dialogs: `big_operator` (inline limits, growth),
  `fraction` (bar, numerator/denominator alignment), `scripts` (italic
  kerning, outward alignment), `bracket` (symmetric extent, center on axis),
  `matrix` (equal row heights/column widths, outer gaps, cell alignment, row
  and column gaps), `stack` (tight layout) and `group` (whole-render nudge).
- **Canvas**: per-call padding and a background paint; **alternative text**:
  a MathML or TeX `<desc>` channel.

## Precedence and determinism

The formula wins. An authored statement on the formula — a `movablelimits`
attribute, a barless fraction, an explicit `lspace` — keeps its own say; the
design replaces only implicit defaults. The same formula, fonts and
configuration produce byte-identical SVG, and a malformed configuration is a
typed refusal with a JSON-pointer path, never a silent adjustment.

The contract's request schema and its standalone checker (91 cases) mirror the
engine's own validation, and the reference documents are in `docs/CONFIG.adoc`
and the configuration page of this site. The three runtimes accept the design
from their own configuration entrances: a Hash or YAML path in Ruby, a mapping
or file path in Python, and the typed `Design` object or a JSON file in
TypeScript.
