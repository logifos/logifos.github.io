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

## Why the crates went

The engine used to carry its own MathML and LaTeX parsers, transformers and
writers, and the law that held them together was the round trip: parse,
transform, write, transform again, and the Formula must come back identical.
That law is a property of a conversion library, not of a renderer, and it
meant every notation the engine could render was also a notation the engine
had to parse and write — maintained twice, against a project that already
maintains it.

Deleting the crates moved the law to where it belongs. `plurimath-facade`
converts a source into the Formula model, `logifos-model` decodes that model
into a typed Rust tree, and the layout and SVG stages consume only the tree.
The corpus pipeline keeps the engine's own stages — parse, transform, layout,
emit — and drops the write leg: the write → round-trip law belonged to the
deleted syntax crates, and plurimath's writer fidelity is not a Logifos
contract.

The dependency graph follows the boundary. The engine's workspace pins `serde`
and `serde_json` down to the exact versions plurimath's facade pins, so the
two crates cannot disagree about what the wire model means, and the corpus's
parser-dependent outcomes — categories, snapshots, the scoreboard — are
re-derived against plurimath's parser rather than the engine's deleted one.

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

## What the boundary refuses

The boundary is typed and closed. A shape in the converted model the typed
tree cannot represent refuses with a wire error carrying a code and a JSON
pointer — never a dropped node, never a best-effort guess. The engine declares
no syntax contract at all: `syntax_contract` is null on the wire, and the
`transform` operation refuses `UNPINNED_CONTRACT` in both directions, because
a transform needs a syntax contract to transform against and the engine has
none to pin.

On the request side, `parse`'s `format` names the notation plurimath's facade
converts — `mathml` or `latex`; any other value refuses `INVALID_REQUEST` at
`/format`, and a source the conversion refuses is `INVALID_SOURCE` at
`/source`. A `render` naming any `formula_contract` other than the pinned
identity refuses `UNSUPPORTED_CONTRACT`, and a `formula` that does not decode
as the wire vocabulary refuses `INVALID_FORMULA` at `/formula`. Every refusal
names a code, a JSON path and a stage.

`negotiate` states the shape before anything is sent: it returns the ABI and
schema version lists, the implemented operations and outputs, the pinned
`formula_contract` identity, `syntax_contract` as null, and the effective hard
limits. You can therefore discover that the engine has no syntax contract
without guessing at it.

The boundary also settles a question the engine used to answer twice. With
parsers of its own, the engine's reading of a construct and plurimath's
reading could drift, and the corpus graded whichever one the engine had
reached. Now there is one reading — the converted model's — and the engine's
opinion is expressed where it belongs: in the layout, over a model it did not
produce.

## What it means for a notation

Adding a notation is now a plurimath change, and the engine's stages stay the
same. The wire decode grows only where the converted vocabulary grows, and the
LaTeX corpus is the worked example: the 128 KaTeX strings convert through the
same boundary the corpus grades, and you can render them through the native
stages with no LaTeX parser of your own.

## What it means for the corpus pipeline

The reference scoreboard grades the engine's stages after the conversion
boundary (wire decode → layout → emit) under two pinned grading faces, and the
conformance testsuite pins each document's exact SVG and laid-out metrics per
face, so you can check any build against the recorded bytes. The engine never
handles math syntax; it renders what the shared model says, or refuses it
with a named reason.
