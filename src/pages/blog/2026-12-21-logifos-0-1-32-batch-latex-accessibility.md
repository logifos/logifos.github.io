---
layout: ../../layouts/BlogPost.astro
date: "2026-12-21"
authors:
  - Logifos Team
title: "Logifos 0.1.32: batch rendering, LaTeX at the boundary, accessible SVG"
description: "The Logifos math formula engine 0.1.32 adds the batch op with per-item typed refusals, accepts LaTeX at the parse boundary, emits accessible SVG with role and aria-label plus a speech narration, and ships an auto-typeset entry with a single-file browser build; Ruby, Python and TypeScript expose parse_latex and render_latex."
---

Version 0.1.32 lands four engine changes and the runtime helpers that carry
them to every language.

- **Batch rendering** (logifos-rs#239): the new `batch` op runs many `parse`
  and `render` items in one request under one shared options block. The font
  bytes are decoded and hash-verified once and the resolved faces drive every
  render item; each item answers with its result or the typed refusal the
  single request would return, and a refused item never stops the rest. The
  response ceiling rises to 8 MiB and `batch_items` (1,024) bounds the list.
  On a loaded host the `throughput` example measures 4.95 ms per document in
  page-sized batches against 132.8 ms per document for the stateless
  single-request path, 26.8x lower.
- **LaTeX at the wire boundary** (logifos-rs#238): `parse` accepts
  `format: "latex"` and converts through plurimath's facade into the same
  Formula model the MathML parse returns.
- **Accessible SVG** (logifos-rs#240): any alternative text makes the root
  `<svg>` an accessible image — `role="img"` with the same text as
  `aria-label` beside the `<desc>` — and `design.alt_text: "speech"` narrates
  the formula from the typed model (`x squared`, `the square root of x plus 1`,
  `a matrix with 2 rows and 2 columns`).
- **Refusal coverage** (logifos-rs#241): `docs/REFUSALS.md` maps the
  remaining scoreboard refusals to their owners; the glyph audit measures that
  supplying the other grading face resolves 151 of the 673 named glyph
  refusals, while 522 need a face that carries the character.
- **Runtimes**: `parseLatex` and `renderLatex` (Ruby: `parse_latex`,
  `render_latex`; Python: `parse_latex`, `render_latex`), typed `batch` and
  `renderMany` in TypeScript, and the `logifos/auto` entry: `typeset` scans a
  page's `<math>` elements, renders them in batches through one shared runtime
  and font, replaces or annotates each element, and reports per-element
  refusals without stopping the page. A single-file ES module
  (`dist/logifos.js`) is built without a bundler for CDN drop-in use.

```ts
import { typeset } from "logifos/auto";

const report = await typeset({
  artifactUrl: "https://cdn.jsdelivr.net/npm/logifos@0.1.32/vendor/logifos-wasm/",
  font: { url: "/fonts/STIXTwoMath-Regular.ttf" },
});
```

All three runtimes are published at 0.1.32 on the engine revision `c9859815`.
