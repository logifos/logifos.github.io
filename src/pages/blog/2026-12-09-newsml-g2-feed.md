---
layout: ../../layouts/BlogPost.astro
title: "Logifos adds a NewsML-G2 spoke feed"
date: "2026-12-09"
description: "Logifos now publishes dated news posts and emits a static NewsML-G2 feed at /news-data/newsml.xml for the Ribose network hub."
authors:
  - Logifos Team
---

Logifos now includes a dated blog section at `/blog` and emits a machine-readable NewsML-G2 feed at `/news-data/newsml.xml`.

Each site build generates the top-level feed alongside per-article packages under `/news-data/articles/`. The Ribose network hub ingests this feed at build time and links canonical references back to the corresponding pages on `https://logifos.github.io`.

This post establishes the initial dated entry for the site's news section.
