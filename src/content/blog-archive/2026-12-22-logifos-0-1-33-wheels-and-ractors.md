---
layout: ../../layouts/BlogPost.astro
date: "2026-12-22"
authors:
  - Logifos Team
title: "Logifos 0.1.33: fourteen PyPI wheel platforms and Ractor-safe Ruby"
description: "The Logifos math formula engine 0.1.33 ships Python wheels for fourteen platforms (macOS universal2, manylinux2014 on six architectures, musllinux_1_2 on four, win32, win_amd64 and win_arm64) and makes the Ruby runtime work inside Ruby Ractors on both tiers."
---

Version 0.1.33 is a runtime release: the Python wheel matrix widens to the
fourteen platforms semalume-py supports, and the Ruby runtime becomes
Ractor-safe.

- **Fourteen PyPI wheels** (logifos-py#44). `macosx_10_12_universal2`;
  manylinux2014 `x86_64`, `aarch64`, `armv7l`, `i686`, `ppc64le`, `s390x`;
  musllinux_1_2 `x86_64`, `aarch64`, `armv7l`, `i686`; `win32`,
  `win_amd64`, `win_arm64`. Every Linux leg builds through maturin-action's
  manylinux and musllinux containers; the desktop runners replay the test
  suite through the installed wheel with the ctypes tier included, and the
  musllinux x86_64 and aarch64 wheels install and run inside Alpine. The
  publish workflow asserts all fourteen are staged before the upload; the
  i686 manylinux wheel is pinned to the manylinux2014 policy so it carries
  the `manylinux2014_i686` tag.
- **Ractor-safe Ruby** (logifos-ruby#91). Each Ractor builds its own
  `Logifos::NativeRuntime`; the ffi cdylib tier binds through
  `FFI::DynamicLibrary` and `FFI::Function` instead of an `FFI::Library`
  module (whose module instance variables a Ractor may not set), the lazy
  extension load fills its state cache on the main Ractor only and, on Ruby
  3.2 and 3.3 where `require` is refused in a non-main Ractor, falls back to
  the original require so the extension loads on first use inside a Ractor
  too. New Ractor specs cover both tiers, parallel Ractors and the
  first-use load.
- **Rust crates on crates.io** at 0.1.1: `logifos`, `logifos-model`,
  `logifos-layout`, `logifos-svg` and `logifos-json`, with crates.io
  trusted publishing configured, at engine revision `c9859815`.

All three runtimes are published at 0.1.33 on the engine revision `c9859815`.
