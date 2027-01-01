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
field you do not name keeps the font's own value.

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

The named preset is the ISO 80000-1 formula spacing: the binary and
default/relational operator classes take the thin 3/18 em space, a unary
prefix sign stays attached to its operand, and an authored `lspace`/`rspace`
still wins over the preset.

Alternative text has its own rule. The formula's MathML or TeX spelling is
written into the SVG `<desc>` as escaped character data, and the root
`<svg>` becomes an accessible image — `role="img"` with the same text as
`aria-label`. A formula the chosen writer refuses fails the whole render as
`UNSUPPORTED_ALT_TEXT`; alternative text is never silently dropped.

## Units, and the one required field

Two units carry the numbers, and both are typesetting conventions rather
than engine inventions. One **em** is the call's `font_size_px`, and every
`math_constants` value is in em. One **mu** is 1/18 em, the math unit LaTeX
and the reference product share, and the operator class widths are in mu.

The document also carries `version: 1`, and that is its only required
field: a configuration without it, or with another value, refuses
`INVALID_REQUEST` at `/options/design/version`, because a document that does
not say which surface it addresses cannot be validated against one.

## What the design refuses rather than ignores

The surface is closed. An unknown constant name refuses `INVALID_REQUEST` at
`/options/design/math_constants/<name>`, a non-boolean where a boolean belongs
refuses at its own path, and each value is checked where it is used: a
`math_constants` value must be a finite number within ±8 em, a spacing class
width within ±18 mu, `canvas.padding_px` within [0, 4096]. Two spellings of
one setting refuse as a conflict rather than silently overriding —
`typography.axis_height_em` is the friendly alias of
`math_constants.axis_height`, and naming both is an error.

Reserved fields refuse `NOT_IMPLEMENTED` at their own paths instead of being
accepted and ignored: `typography.capital_height_em` and
`typography.italic_slant_deg` have no layout semantics yet, and
`structures.group.adjustment_scale` needs a model-level carrier. A field that
does nothing is worse than a field that refuses.

## Precedence and determinism

The formula wins. An authored statement on the formula — a `movablelimits`
attribute, a barless fraction, an explicit `lspace` — keeps its own say; the
design replaces only implicit defaults. You can rely on the same formula,
fonts and configuration producing byte-identical SVG, and a malformed
configuration is a typed refusal with a JSON-pointer path, never a silent
adjustment.

The contract's request schema and its standalone checker (91 cases) mirror the
engine's own validation, and the reference documents are in `docs/CONFIG.adoc`
and the configuration page of this site. The three runtimes accept the design
from their own configuration entrances: a Hash or YAML path in Ruby, a mapping
or file path in Python, and the typed `Design` object or a JSON file in
TypeScript.

## The entrances, in each idiom

The difference between the three entrances is the host language's idiom, not a
second surface. In Ruby you pass a `Logifos::Config`, a Hash or a YAML path,
read with the standard library's Psych and raising `Logifos::ConfigError` on an
unknown field. In Python you pass a mapping or a configuration file path, read
with the standard library's JSON and raising `logifos.ConfigError`. In
TypeScript you pass the typed `Design` object or a JSON file — and because the
`Design` type names all 51 constants, a misspelling is a compile error for you
rather than a runtime refusal.

## Where the surface came from

The design surface is the program deliverable of a parity program against a
reference product whose typesetting knobs exist only inside a Windows editor:
what that product exposes through dialogs, Logifos exposes as a file that
travels with the request and renders headless. Every family of that program is
shipped — typography and the script percents, the per-class spacing grid, the
fraction defaults, the script toggles, the bracket extents, the matrix
defaults, the stack and group carriers, the LaTeX alternative text and the
growable-operator default.

Deliberately out of scope, and recorded as such: the reference product's
editor-only features — embedded equation data for round-trip editing, and the
rectangle pixel-snap workaround — and per-document line spacing, because a
single-formula renderer has no lines to space. Per-group carriers, the
reference's per-editor-group scale and nudge, stay deferred until they have
wire slots and a model-vocabulary decision.
