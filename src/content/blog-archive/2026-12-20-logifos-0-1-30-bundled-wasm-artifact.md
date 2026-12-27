---
layout: ../../layouts/BlogPost.astro
date: "2026-12-20"
authors:
  - Logifos Team
title: "Logifos 0.1.30: the TypeScript package ships its precompiled WASM artifact"
description: "The Logifos math formula engine ships the verified, receipt-pinned WASM transport artifact in its npm package: npm install logifos runs without a Rust toolchain, initialize() defaults to the bundled artifact, and 0.1.30 ships on RubyGems, npm and PyPI."
---

The TypeScript runtime no longer asks its consumers to build the WASM
transport. Logifos 0.1.30's npm package ships the verified artifact at
`vendor/logifos-wasm/` — `receipt.json` and the `nodejs/` and `web/` targets,
the exact output of the engine's WASM workflow at the pinned core revision
`d8a7f7c1`.

The package gate rebuilds that artifact from the pinned revision, requires
its receipt to match the `receiptSha256` trust anchor byte for byte, packs it
into the tarball, then installs the tarball into a consumer and runs the real
transport in Node and headless Chrome. The runtime verifies the receipt and
every target file's SHA-256 before it executes glue or instantiates WASM.

In Node, `initialize()` now defaults to the bundled artifact:

```ts
import { initialize } from "logifos";

const runtime = await initialize();
const { model, formula_contract } = await runtime.parse("<math><mi>α</mi></math>");
```

An explicit `artifactDirectory` still loads another copy of the verified
artifact; the browser entry keeps taking an `artifactUrl`, and the shipped
`vendor/logifos-wasm/` directory is the one to serve.

The Ruby gem and the Python wheel already ship their precompiled engines. With
the TypeScript package carrying its artifact, `npm install logifos`,
`gem install logifos` and `pip install logifos` all run without a compiler.
All three runtimes are published at 0.1.30 on the engine revision `d8a7f7c1`.
