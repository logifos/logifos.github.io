---
layout: ../../layouts/BlogPost.astro
date: "2026-12-19"
authors:
  - Logifos Team
title: "Logifos closes the layout census: source text, enclosures and colored rules"
description: "How the Logifos math formula engine turned its last layout refusals into typed outcomes — decoded source text, the MathML-3 menclose set, colored rules and empty constructs."
---

Two censuses rank where the Logifos math formula engine stops rendering a
converted document: the wire census counts the models `logifos-model` cannot
decode, and the layout census counts the models the layout refuses. After the
wire census reached zero refusals (8,544 of 8,544 converted MathML models
decode whole, and 70 of 70 on the KaTeX wire export), the layout side held
four refusal classes. They are now zero.

## Displaying the text plurimath encodes

Plurimath's converted model spells token text with `unicode[:name]` markers
and numeric or named HTML character references. The wire previously left them
literal, so a Greek letter or an Arabic word painted as ASCII source text. It
now resolves them to the characters they display: the inverse of plurimath's
text template tables, generated from `symbols.json` by
`scripts/generate-text-tables.py`. The wire still keeps a symbol's source
bytes exactly for the round trip.

MathML Core's token whitespace processing (variation selectors drop,
whitespace runs collapse to one space, boundary whitespace drops) and
invisible format controls — the four invisible operators, bidi marks and
controls, the word joiner, zero-width joiners, the soft hyphen, the BOM — paint
nothing at display, while an operator token folds its boundary whitespace
before the operator gate. That alone closed the `NOT_IMPLEMENTED:
unsupported_operator` refusals on `mfenced` delimiters and the `MISSING_GLYPH`
refusals on control characters.

The change is honest about what it reveals: the grading faces are subsets
(Cambria Math's pinned face has 4,338 code points), and 509 outcomes that
previously passed by painting literal `unicode[:…]`/`&#x…;` source text now
refuse `MISSING_GLYPH`. `INVALID_REQUEST` fell 230 → 0, `INVALID_GEOMETRY`
62 → 0, `NOT_IMPLEMENTED` 142 → 0 and `RESOURCE_LIMIT` 48 → 0 in the same
round, and the scoreboard stands at 16,546 pass / 1,608 refusals / 0 failures
(down from 16,573 pass) with no failure.

## The MathML-3 menclose set

The layout completes the MathML-3 enclosure notations: `longdiv` draws a top
line and a left half ellipse; `madruwb` the bottom and right sides; `radical`
uses the msqrt layout; `updiagonalarrow`/`northeastarrow` draw the rising
strike with an arrowhead (a new `AntiDiagonalArrow` box). The cancellation
strikes and `roundedbox` draw as rules and arcs; corner radii clamp to the
enclosure so empty content cannot compute a negative extent; and an unknown
notation spelling is ignored, as MathML 3 allows.

## Colored rules and empty roots

An inherited `mathcolor` now paints the fraction bar and the radical vinculum
— a `ColoredRule` box — instead of refusing `NOT_IMPLEMENTED`; the layout
refusal gate around colored rules is gone. An empty `mroot` lays out with its
surd: the overbar wrapper's baseline clamps inside its stack (a floating-point
association had put it one ulp above), and a negative index shift clamps at
the top instead of passing a negative extent.

The layout census now reads 16,411 ok and 677 font-coverage refusals across
the 8,544 decoded models under both grading faces — no other layout outcome.
