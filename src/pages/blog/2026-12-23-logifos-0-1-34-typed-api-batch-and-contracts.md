---
layout: ../../layouts/BlogPost.astro
date: "2026-12-23"
authors:
  - Logifos Team
title: "Logifos 0.1.34: batch and render_many in Python, the aligned wire contract, and the typed Rust API"
description: "The Logifos math formula engine 0.1.34 reaches npm and PyPI on engine main 26817cd2: batch and render_many in the Python runtime, the contract documents aligned with the wire, and a typed logifos::api Rust entry."
---

Logifos 0.1.35 reaches npm and PyPI on the released engine `7494e263`
(crates 0.1.2), and RubyGems publishes 0.1.41 on the same revision with the
Ruby `batch` and `render_many` helpers, the Ractor context architecture, the
`Logifos::Context` enclosure, the libc-explicit GNU Linux platform names, the
Ractor audit, and the released Ruby 4.1.0 in the Linux and macOS platform gems.

- **`batch` and `render_many` in Python** (logifos-py#53). `logifos.batch`
  runs `parse` and `render` items under one options block and returns a
  typed `BatchResult` (one `BatchOutcome` per item, each a `ParsedFormula`,
  an `SvgResult` or an `ErrorDetails`); `logifos.render_many` parses and
  renders many sources in chunks of 64 in source order, retrying a chunk
  refused a resource limit per source. The same helpers merged into
  logifos-ruby (ruby#97) and ship in its 0.1.35 gem.
- **The contract documents match the wire** (logifos-rs#256).
  `docs/CONTRACT.md`, the request and response schemas, `contracts/pins.json`
  and the checker now describe the engine as implemented: the capabilities,
  parse, svg and batch result shapes; the error codes and stages the engine
  emits; the 32-level JSON depth and 65,536-byte source ceilings; and the
  pinned Formula contract. The site's contract links point at this revision.
- **A typed Rust API** (logifos-rs#258). `logifos::api` wraps the JSON
  boundary for Rust callers: `negotiate`, `parse`, `render`, `render_mathml`,
  `render_latex` and `batch` answer typed results or an `ApiError` carrying
  the typed `Failure` (`ErrorCode`, `Stage`, message, path).
- **The Ractor context architecture in Ruby** (logifos-ruby#98).
  `Logifos::RactorSupport` keeps context state in a per-Ractor store, and the
  loaded extension is global read-only state resolved on the main Ractor at
  require time.
- **`Logifos::Context` in Ruby** (logifos-ruby#102, in 0.1.36).
  `Logifos::Context` owns the operating state of a runtime — the engine handle
  and the options it was built with — frozen and complete on its own, so it
  can be created inside any Ractor. `Logifos.context` keeps one default per
  Ractor, the module-level API delegates to it and accepts an explicit
  `context:`, and nothing crosses a Ractor boundary.
- **GNU Linux gems named for their libc** (logifos-ruby#106, in 0.1.37).
  RubyGems matched an unversioned `x86_64-linux` platform against musl too and
  picked it over `-linux-musl` on Alpine (parsanol-ruby#710). The GNU Linux
  platform gems now ship as `x86_64-linux-gnu`, `aarch64-linux-gnu` and
  `arm-linux-gnu` beside the `-linux-musl` gems, so Alpine resolves its musl
  build and glibc resolves the GNU one.
- **Engine 0.1.2 under every runtime** (ts#57, py#57, ruby#108). The crates.io
  0.1.2 release commit `7494e263` is the engine all three runtimes pin (npm
  0.1.35, PyPI 0.1.35, gem 0.1.38); the receipt-pinned WASM artifact's
  receipt is `ac0ebde8…`.
- **The Ractor audit in Ruby** (logifos-ruby#109–#114, in 0.1.39). The default
  `Logifos::Context` is per Ractor — kept in Ractor-local storage and shared by
  the Ractor's threads and fibers — and the typed results, a `Logifos::Config`
  and the font payloads are deep-frozen, Ractor-shareable read-only values;
  worker Ractors render, batch and load YAML configurations.
- **The release train rides parsanol-ruby's** (logifos-ruby#115, in 0.1.40).
  The GNU Linux platform gems are built under their `-linux-gnu` names by the
  cross-gem matrix itself (as parsanol-ruby#710 does), the Ruby 4.1 binary was
  withheld through 0.1.40 (the published images carry the superseded
  4.1.0-preview1 ABI) while the platform gems keep the gemspec's `>= 3.2.0`
  floor so a newer Ruby runs the ffi cdylib tier, and every library file now
  loads on its own.
- **The released Ruby 4.1.0 in the platform gems** (logifos-ruby#116 and
  #119, in 0.1.41). The trains cross-build the released 4.1.0 inside the dock
  image before the gem build, the darwin 4.1 extension compiles rb-sys's
  stable-API shims itself, and four Ruby 4.1 smokes load the binary on the
  released interpreter; see [the 0.1.41 post](/blog/2026-12-26-logifos-0-1-41-ruby-4-1-0).
- **Refusals reach every runtime.** `UNSUPPORTED_ALT_TEXT` maps to a typed
  error in the TypeScript (ts#52) and Python (py#52) runtimes.

The logifos crate also drops the C-ABI leftovers it never compiled
(logifos-rs#257); the real C ABI is `logifos-ffi`. The testsuite repository
gained an on-demand verify workflow (logifos-testsuite#25) that fetches the
corpora and grading fonts, exports the derived corpus and compares the
pinned stage against a fresh emission.
