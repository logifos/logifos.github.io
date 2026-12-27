---
layout: ../../layouts/BlogPost.astro
date: "2026-12-19"
authors:
  - Logifos Team
title: "Logifos 0.1.25: the ISO 80000 profile renders end to end"
description: "The Logifos math formula engine ships the ISO 80000 profile surface — MathML Core identifier defaults, mathvariant handling, thin-space tokens, the thin spacing option and the finite-part integral — with 0.1.25 runtimes on RubyGems, npm and PyPI."
---

The ISO 80000 presentation profile is now a first-class rendering target for
the Logifos math formula engine. The release surface is five pieces, each
closed with fixtures and evidence: the MathML Core identifier defaults, explicit
`mathvariant` handling, the thin space as a layout advance rather than a font
glyph, a named spacing profile, and the finite-part integral's exact code point.

## Identifier defaults and mathvariant

MathML Core §3.2.1 makes a single-character identifier italic unless a
`mathvariant` attribute says otherwise. The engine now renders that default:
a bare `<mi>x</mi>` and a bare single Greek letter (which plurimath's
conversion encodes as a symbol class) resolve through the plane-1
Mathematical Alphanumeric character the variant map names, while
multi-character identifiers (`sin`, `log`), single-character `mtext`, `mn`
digits and string literals stay upright. Four bare uppercase-Greek identifiers
type in the grading corpora now resolve to the plane-1 italic glyph the
grading faces carry, which moves the scoreboard from 16,546 to 16,550 pass
outcomes.

Explicit `mathvariant` values are honoured through every token context —
`msub`, `msup`, `msubsup`, `munder`, `mover`, `munderover`, `mfrac` and table
cells — and inherited from an enclosing `mstyle`. `mathvariant="normal"` keeps
the BMP character for π, ∀, ∃, e and i; the variant map reaches the
operator-encoded Greek classes as well as plain symbols; an explicit attribute
on the `mi` wins over the inherited variant, which the flattened `Styled` hint
merge now expresses by letting the inner wrapper's hint win; and an operator's
own character is never remapped (no italic plus sign exists to map it to).

## The thin space is an advance, not a glyph

The ISO profile writes its function-argument spacing as a literal U+2009 THIN
SPACE inside a zero-spacing `<mo>`, and a number's digit grouping keeps one
inside the digits of `<mn>`. A font without a U+2009 glyph used to refuse
`MISSING_GLYPH`. The layout now treats U+2009 THIN SPACE (3/18 em), U+200A HAIR
SPACE (1.5/18 em) and U+00A0 NO-BREAK SPACE (4/18 em) as blanks: they advance
the row in eighteenths of an em without a glyph lookup and without ink.

## `spacing.profile: "iso-80000"`

ISO 80000-1 §7.1.3/§7.2.1 asks for thin spaces around binary and relational
operators where the MathML Core dictionary gives binary operators medium
(4/18 em) spacing. The design document now carries a named preset,
`spacing.profile: "iso-80000"`, which makes the binary (4-unit) and
default/relational (5-unit, e.g. `=`) classes thin (3/18 em). The unary prefix
class stays attached to its operand, an authored `lspace`/`rspace` still wins,
and an explicit class width or the scale still overrides the preset. The
contract schema, its checker (91 cases) and the configuration reference
document the field.

## The finite-part integral and the exact code point

ISO 80000-2 review comments asked for exact Unicode code points: the
finite-part integral is U+2A0D `⨍`, a single character. Plurimath carries it as
a generic symbol with no class of its own; the wire now decodes the
generic-symbol spelling of a Core dictionary large operator as an operator
token, so `⨍` takes the dictionary's prefix large-operator class H and its
3/18 em symmetric spacing like the other integral signs. The operator tests
pin it beside U+222B and U+2A0F, and the glyph audit checks the ISO 80000-2
symbol set — the integral signs and the double-struck number sets — against
every grading face.

## Released

The three runtimes publish 0.1.25 in lockstep from the same engine revision:
`gem install logifos`, `npm install logifos` and `pip install logifos`. The
reference scoreboard at the pinned engine reads 16,550 pass, 1,604 typed
refusals and zero failures across the two grading faces.
