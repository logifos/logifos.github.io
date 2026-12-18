---
layout: ../../layouts/BlogPost.astro
date: "2026-12-19"
authors:
  - Logifos Team
title: "Logifos retires its syntax crates: one conversion boundary"
description: "Why the Logifos math formula engine stopped handling math syntax: parsing and writing belong to plurimath, and the engine consumes the shared Formula model at one wire boundary."
---

For a rendering engine, the most consequential design question is where
math syntax ends and the model begins. Logifos answered it by removing its own
answer: the two syntax crates (`logifos-syntax-mathml` and
`logifos-syntax-latex` — parsers, transformers and writers) are deleted, and
the conversion is plurimath's.

## The boundary

The plurimath Formula model — `{class, fields}` nodes mirroring the Ruby
`Plurimath::Math::Formula` hierarchy — is the contract. `logifos-facade`
`parse` delegates MathML to `plurimath-facade`'s parser and the alternative
text writers to plurimath's writer; `logifos-model` decodes the converted
model into a typed Rust tree at one boundary, refusing any shape it cannot
represent with a typed wire error (code and JSON pointer). The layout and
SVG stages consume only that typed tree.

This is an OCP boundary. Adding a notation is a plurimath change, and the
engine's stages stay the same. The dependency graph follows suit: the engine's
workspace pins `serde` and `serde_json` down to the versions plurimath's
facade exact-pins, and the corpus pipeline keeps only the engine's own stages
(parse → transform → layout → emit).

## What it took to make the wire complete

The wire decode grew to cover the whole converted vocabulary: `Fenced`
delimiters and separators, the accent classes (`Hat`, `Bar`, `Tilde`, `Ddot`,
`Dot`, `Vec`, `Ubrace`, `Obrace`, `Ul`) over their operators, the under/over
attribute options, null parameter slots as empty rows, `Frac` line thickness
(zero selects the barless fraction), line breaks, symbol lspace/rspace options,
table fences and labelled rows, the unary function classes, the elementary
stack shapes, `Menclose`, `Semantics`, the CSS color names, absolute CSS units,
the LaTeX conversion vocabulary — and, in the most recent round, the source
text encodings (`unicode[:name]` markers and HTML character references), Core's
token whitespace processing, the dictionary's large-operator category, and the
MathML Core 3.2.1 identifier defaults.

The two censuses measure the result: 8,544 of 8,544 converted reference models
decode whole (403 are plurimath's own conversion refusals), and the katex-wire
export decodes 70 of 70 (58 conversion refusals).

## What it means for the corpus pipeline

The reference scoreboard grades the engine's stages after the conversion
boundary (wire decode → layout → emit) under two pinned grading faces, and the
conformance testsuite pins each document's exact SVG and laid-out metrics per
face. The engine never handles math syntax; it renders what the shared model
says, or refuses it with a named reason.
