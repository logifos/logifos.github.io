---
layout: ../../layouts/BlogPost.astro
date: "2026-12-20"
authors:
  - Logifos Team
title: "Logifos 0.1.31: typed results across every runtime"
description: "The Logifos math formula engine returns typed result objects in Ruby, Python and TypeScript, adds parse and render_mathml helpers, and fixes the Python render result check; 0.1.31 ships on RubyGems, npm and PyPI."
---

Every runtime now returns typed result objects from its operations, so callers
read named attributes instead of reaching into wire dictionaries.

- **Ruby** (logifos-ruby#86): `Logifos::Capabilities`, `Logifos::ContractIdentity`,
  `Logifos::Limits`, `Logifos::ParsedFormula` and `Logifos::SvgResult`.
  `NativeRuntime#negotiate` returns a `Capabilities`, `NativeRuntime#parse(mathml)`
  is new and returns a `ParsedFormula`, and `render`, `render_mathml` and
  `Logifos.render` return an `SvgResult` whose `svg` is the document. A result
  that does not match the wire shape raises `ProtocolError`.
- **Python** (logifos-python#42): frozen dataclasses `Capabilities`,
  `ContractIdentity`, `Limits`, `ParsedFormula` and `SvgResult`; `logifos.parse`
  and `NativeContext.parse`; `render_mathml`; the `py.typed` marker and
  annotated public functions. The same change fixes `render()`: it had
  validated an old result shape the engine never returns, so every successful
  render raised `ProtocolError`.
- **TypeScript** (logifos-ts#44): `Runtime#renderMathml(source, options)` parses
  a MathML document and renders it under the contract the parse returned, in
  one call.

```python
import logifos

result = logifos.render_mathml("<math><mi>x</mi></math>", fonts=[font])
print(result.svg)
```

```ruby
result = Logifos::NativeRuntime.new.render_mathml("<math><mi>x</mi></math>", fonts: fonts)
puts result.svg
```

```ts
const { svg } = await runtime.renderMathml("<math><mi>x</mi></math>", { fonts: [font] });
```

All three runtimes are published at 0.1.31 on the engine revision `d8a7f7c1`.
