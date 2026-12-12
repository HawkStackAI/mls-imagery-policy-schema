# How to automate MLS photo disclosure checks in a staging app

Keep the clean edit and original in your application. Choose the destination MLS before adding text. The [Q4 export study](https://hawkstackai.github.io/relto/research/2026-q4/) has 16 reproducible cases. None of the four fixed presets reached listing review for all four boards.

## Check the export before delivery

From a checkout with Node 20+, request the board by its exact key. Only the board name goes to the lookup endpoint.

```js
import { checklist } from './connect/kit.mjs'
const result = await checklist('bright-mls', {onImage:true, original:true})
console.log(result.route, result.reasons, result.steps, result.snapshot)
```

The Bright MLS example flags text on the image. For automation, stop on fix or review. Check listing still requires source, date, placement and image review. For Houston virtual staging, snapshot c58654440e6449a8 has a known error. Hold it for review and check [Rule 1.25.1](https://content.harstatic.com/mls/pdf/MLSRules.pdf#page=9). Ordinary staging goes in the photo description. Altering real property characteristics is a separate case.

## Monitor five policy records

```sh
curl -fsS https://hawkstackai.github.io/relto/feed/records.json -o baseline.json
node connect/watch.mjs baseline.json > current.json
```

Inspect exit code 2 and the alerts before updating your baseline. [Atom](https://hawkstackai.github.io/relto/feed/atom.xml) marks record revisions separately from initial enrollment. A revision can correct the data without any change to the underlying rule.

## Vendor integrations

See [Virtual Staging AI](https://hawkstackai.github.io/relto/guides/virtual-staging-ai/), [Apply Design](https://hawkstackai.github.io/relto/guides/apply-design/), [Styldod](https://hawkstackai.github.io/relto/guides/styldod/) and [Aryeo](https://hawkstackai.github.io/relto/guides/aryeo/). These are independent examples. An event that fires after delivery can support an audit only.
