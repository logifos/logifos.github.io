---
layout: ../../layouts/BlogPost.astro
date: "2026-12-09"
authors:
  - Logifos Team


title: "Logifos: a conformance testsuite before a rendering release"
description: "A math formula engine with a Rust core and Ruby, TypeScript, and Python runtimes, built testsuite-first and developed in the open."
---

Formula engines are commonly validated after their first demonstration, which
leaves the edge cases to be discovered by users over subsequent years. Logifos
reverses that order. It is a math formula engine with a Rust core and Ruby,
TypeScript, and Python runtimes, and the first artifact that the project
shipped was the conformance testsuite, so that four implementations claiming
identical semantics have a referee before they have a release.

The project is
in scaffold stage, and the site states this directly: the architecture, the
runtimes, and the testsuite exist, while the first rendering release does not.
The site publishes a scoreboard that tracks each runtime as it reaches
conformance against the shared testsuite.

Logifos is developed in the open
under the logifos organization, and the status page records what currently
passes.
