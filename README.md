# Miscift Calculate

[Open Miscift Calculate](https://calc.miscift.com/) · [All tools](https://calc.miscift.com/tools) · [Guides](https://calc.miscift.com/guides) · [Benchmarks](https://calc.miscift.com/benchmarks) · [Public source](https://github.com/micianaron/calc-miscift-public) · [Release downloads](https://github.com/micianaron/calc-miscift-public/releases)

![Miscift Calculate](site/assets/banner.jpg)

Calculate percentages, ratios, fractions, print dimensions and descriptive statistics with 13 browser calculators.

Try 12.5% of 64. The answer is 8. For a different question, enter 9 and 24 in the “What percent is it” calculator to find that 9 is 37.5% of 24.

## 13 tools

- [Percentage calculator](https://calc.miscift.com/percentage-calculator)
- [What percent is it](https://calc.miscift.com/what-percent-is-it)
- [Percentage change](https://calc.miscift.com/percentage-change)
- [Percentage increase](https://calc.miscift.com/percentage-increase)
- [Percentage decrease](https://calc.miscift.com/percentage-decrease)
- [Reverse an increase](https://calc.miscift.com/reverse-an-increase)
- [Reverse a decrease](https://calc.miscift.com/reverse-a-decrease)
- [Percentage difference](https://calc.miscift.com/percentage-difference)
- [Ratio calculator](https://calc.miscift.com/ratio-calculator)
- [Fraction calculator](https://calc.miscift.com/fraction-calculator)
- [Print size and crop](https://calc.miscift.com/print-size-and-crop)
- [Compare values](https://calc.miscift.com/compare-values)
- [Mean and median](https://calc.miscift.com/mean-and-median)

Use the reverse calculator when you know the final value after a percentage change. Decimal calculations use browser floating point.

## Run locally

From the repository root, run `python3 -m http.server 8423 --bind 127.0.0.1 --directory site` and open http://127.0.0.1:8423/. No build step or API key is required.

The public source uses noindex for previews. The release ZIP is a snapshot of v1.0.0. The main branch includes later fixes.

## Verify a change

Keep the local server running. The [browser tests](tests/run.mjs) expect Chromium at `/usr/bin/chromium`. With Node.js 22 or later, run the following in a second terminal.

```sh
npm install --no-save --package-lock=false playwright-core@1.66.1
node tests/run.mjs
node tests/cases.mjs
```

Compare the [recorded examples](benchmarks/examples.json) with the [test notes](benchmarks/README.md). Check the menu on narrow screens, switch languages and repeat the affected task in both themes.

## Code and feedback

- [Tool logic](site/app.js), [navigation](site/navigation.js), [languages](site/language.js) and [styles](site/css/product.css)
- [Team](https://calc.miscift.com/about), [privacy](https://calc.miscift.com/privacy) and [media library](https://calc.miscift.com/media-library)
- [Report a bug](https://github.com/micianaron/calc-miscift-public/issues) with the tool URL, browser, steps, expected outcome and actual result. Use fictional data.
- [Review Miscift Calculate on Trustpilot](https://www.trustpilot.com/review/calc.miscift.com) · [More Miscift projects](https://miscift.com/)

Application code uses the [GNU GPL version 3](LICENSE). See the [project notices](NOTICE.md) and [third-party credits](site/credits.txt) for separate asset and library terms.
