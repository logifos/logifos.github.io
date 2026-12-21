---
layout: ../../layouts/BlogPost.astro
date: "2026-12-21"
authors:
  - Logifos Team
title: "Logifos takes the bare name on crates.io: logifos and crates.io trusted publishing"
description: "The Logifos math formula engine renames its facade crate to the bare name logifos and opens five crates for crates.io publishing through trusted publishing; the first release is pending fontisan on crates.io and the trusted-publisher registration."
---

The Rust engine now carries the bare name on crates.io. The facade crate,
until now `logifos-facade`, is renamed `logifos` (logifos-rs#232), so the
Rust crate matches the gem, the npm package and the PyPI wheel, which all
ship as `logifos`.

Five crates are crates.io crates:

- `logifos`: the JSON request boundary every runtime enters (`negotiate`,
  `parse`, `render`)
- `logifos-model`: the typed Plurimath Formula model and its wire encode
  and decode
- `logifos-layout`: Formula to box tree, with Fontisan metrics and the
  OpenType MATH table
- `logifos-svg`: byte-stable SVG emission
- `logifos-json`: bounded JSON decoding

`logifos-ffi`, `logifos-wasm` and `logifos-corpus` stay unpublished. Path
dependencies carry version 0.1.1, and the `plurimath-facade` dependency pins
version `=0.1.1` beside its git revision — the crates.io 0.1.1 release is
that revision.

The release workflow (`release.yml`, ported from parsanol-rs with
`release-plz.toml`) publishes through crates.io trusted publishing: GitHub
Actions exchanges the job's OIDC token for a short-lived crates.io token
with `id-token: write`, and no registry secret is stored.

The first release is gated on two things:

- **fontisan on crates.io** (fontist/fontisan-rs#25). `logifos-layout`
  depends on fontisan, and a crate published to crates.io can only depend
  on registry crates; fontisan has no crates.io release yet.
- **the trusted-publisher registration.** crates.io registers a trusted
  publisher only on a crate that already exists, so each crate needs one
  first `cargo publish` with an API token, then Settings → Trusted
  Publishing for repository `logifos/logifos-rs`, workflow `release.yml`.

The workflow ran on main and stopped at that gate with crates.io's "No
Trusted Publishing config found for repository `logifos/logifos-rs`". The
same naming question was filed for plurimath-rs (plurimath/plurimath-rs#77):
its Rust crate should publish under the bare name `plurimath` too.
