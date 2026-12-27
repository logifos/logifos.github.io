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

Publishing under the bare name is a statement about what the engine is. The
crate a caller installs is the boundary — one envelope in, one envelope out,
with typed refusals — and not a layout library or an SVG writer callers are
meant to assemble for themselves. `logifos-model`, `logifos-layout`,
`logifos-svg` and `logifos-json` are published because the boundary's
dependency graph requires them on the registry; they are not an invitation to
build a second engine out of the parts.

## Why the bare name

The gem, the npm package and the PyPI wheel all ship as `logifos`. A Rust
caller reaching for the same engine had to know that the crate behind that
name was `logifos-facade` — a name describing the crate's position in the
workspace rather than the thing a caller installs. Renaming it puts the same
word on all four registries, and makes the crate's entry point the single one
every runtime already reaches.

## What trusted publishing replaces

The usual way to publish from CI is a registry token stored as a secret: a
long-lived credential that grants publish rights to every workflow run that
can read it, and that has to be rotated when it leaks. crates.io trusted
publishing removes the credential. The workflow runs with `id-token: write`,
and cargo — 1.89 or later — exchanges the job's OIDC token for a short-lived
crates.io token. crates.io issues that token only because the crate's own
settings page names the repository and the workflow that may publish it.
Nothing is stored, so there is nothing to leak.

## The five crates

Five crates are crates.io crates:

- `logifos`: the JSON request boundary every runtime enters (`negotiate`,
  `parse`, `render`)
- `logifos-model`: the typed Plurimath Formula model and its wire encode
  and decode
- `logifos-layout`: Formula to box tree, with Fontisan metrics and the
  OpenType MATH table
- `logifos-svg`: byte-stable SVG emission
- `logifos-json`: bounded JSON decoding

`logifos-ffi`, `logifos-wasm` and `logifos-corpus` stay unpublished: the C
ABI the magnus and pyo3 bindings build against, the browser artifact the
TypeScript package carries, and the replay harness that grades the reference
corpora are not things a caller installs from a registry, and publishing them
would advertise surfaces the engine does not support as public. Path
dependencies carry version 0.1.1, and the `plurimath-facade` dependency pins
version `=0.1.1` beside its git revision — the crates.io 0.1.1 release is
that revision — so the published manifest depends on the registry crate
rather than on a git reference.

## The release train

The release workflow (`release.yml`, ported from parsanol-rs with
`release-plz.toml`) publishes through crates.io trusted publishing: GitHub
Actions exchanges the job's OIDC token for a short-lived crates.io token
with `id-token: write`, and no registry secret is stored. Releases are
created directly when changes are pushed to `main`; the workflow does not
open release PRs. Two overlapping release-plz invocations would read the
pre-merge snapshot and could open duplicate releases, so the runs serialize
under one concurrency group — queued rather than cancelled — and always start
from the post-merge state. CI's publish check dry-runs the smallest crate, so
a broken publish configuration fails before a release instead of during one.

The mechanics are small and deliberate: the five crates lose `publish = false`
and carry crates.io metadata — a description each, and path dependency
versions at 0.1.1.

## What a caller sees

`cargo add logifos` is the whole install, and the crate is the one boundary
the runtimes reach. A `parse` request carries an envelope — `abi_version`,
`schema_version`, `op`, `format`, `source` — and the reply carries the Formula
wire model together with the `formula_contract` it was encoded against. A
`render` request carries the model, that contract, and the caller's fonts as
base64 resources with their SHA-256 and a `fallback_order`; it answers the SVG
document and a receipt naming `svg_sha256`, the engine version, the fonts and
the contract. The receipt says what produced the document, which is what makes
a published rendering checkable rather than asserted.

The rename changes no behavior. The crate's modules, its request envelope and
its refusal vocabulary are the ones the workspace already had; what changed is
the name a caller writes in `Cargo.toml`, and the fact that it is now the same
name on all four registries.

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

**Update (2026-12-22):** both gates closed. fontisan is on crates.io
(fontist/fontisan-rs#25), and the five crates are published at 0.1.1
(`cargo add logifos`), each carrying a crates.io Trusted Publishing
configuration for repository `logifos/logifos-rs`, workflow `release.yml` —
pushes to main now release through release-plz.
