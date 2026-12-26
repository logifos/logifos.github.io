# Logifos project site

Logifos is a Rust math formula engine with Ruby, TypeScript and Python
runtimes. The runtimes are released in lockstep (0.1.x) and ship the engine
through their own native or WASM transports. This Astro site documents the
released runtimes, the wire contract, the architecture, the configuration
surface and the reference scoreboard, and publishes the project blog as a
NewsML-G2 feed.

## Local build and checks

From this development checkout, use Node.js 22.23.4 or later and npm 9.6.5 or
later. CI uses Node.js 24. Python 3.9 or later runs the offline contract-link
check using only the standard library.

```sh
npm ci
npm run build
npm run check:site
npm run check:contracts
npm run test:contracts
npm run check:conformance
npm test
npm run preview -- --host 127.0.0.1
```

Open the preview URL printed by Astro. The navigation links to status,
scoreboard, benchmarks, conformance, playground, architecture, API,
configuration, install and migration pages.
Stop the server with Ctrl-C. The committed `package-lock.json` fixes the
dependency tree; `dist/`, `node_modules/` and `.astro/` are generated and
ignored by Git.

The built-site check reads all thirteen HTML pages and verifies the released
status notice, the runtime components on the home and status pages,
navigation, local files and fragments, the MIT notice, and the registry
install commands. External links are checked for HTTPS syntax; no check makes
network calls.

## Contract references

The wire contract belongs to `logifos-rs`, not this site. The metadata in
`src/data/contract.json` records the pinned engine revision, wire versions
and reference paths. It is not a release ledger or a schema copy. The API and
status pages generate their contract links from that metadata.

`npm run check:contracts` checks built links, version labels and the target
negotiation example for consistency. It rejects mutable revisions and schema
copies under source/public/contract paths. To inspect the actual pinned files
in an existing core checkout, run:

```sh
npm run check:contracts -- --core-checkout /path/to/logifos-rs
```

`npm run test:contracts` exercises rejection of mutable revisions and links,
unqualified release labels, missing references, stale versions/examples and
absent build output. `npm test` builds the site and checks the NewsML-G2 feed
emission for every dated post in `src/pages/blog`.

## Contents

- `src/pages/`: home, status, scoreboard, benchmarks, conformance, playground, architecture, API, configuration, install, migration and the blog.
- `src/pages/blog/`: dated posts, emitted to the NewsML-G2 feed.
- `src/data/`: contract metadata, runtime matrix, the reference scoreboard and the visual conformance receipt (`conformance.json`, a copy of the logifos-rs receipt under `benchmarks/sota/results/`).
- `src/components/`, `src/layouts/`, `src/styles/`: shared chrome and styles.
- `tools/`, `scripts/`, `tests/`: the offline build, contract and conformance checks.

## License

MIT, copyright 2026 Ribose Inc.; see [LICENSE.txt](LICENSE.txt).
