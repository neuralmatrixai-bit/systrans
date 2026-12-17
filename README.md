# SysTrans Fact Check

A small offline comparison tool for translated dates and currency amounts, plus a standalone MN/JA/KO/EN glossary. It does not translate documents, call an API, or send text anywhere.

## Run

Use Node.js 18 or newer. No package dependencies.

```sh
node --test test.mjs
node check.mjs example-source.txt example-draft.txt
```

Provide your own UTF-8 source and translation files in that order. Exit codes: 0 = recognized facts match, 1 = difference, 2 = needs human review or an input error. Repeated facts are counted.

Example: `２０２７年１月６日（水） 12.5万円` matches `2027 оны 1 дүгээр сарын 6-нд 125,000 иен`. A different date or amount is reported separately. For yen, use `JPY`, `円`, or `иен`; a standalone ¥ is ambiguous.

## Scope

Supports year-first numeric dates, Japanese Gregorian dates, and Mongolian dates with year/month markers. Recognizes specified JPY, USD, MNT, and EUR amounts with Arabic digits and a limited set of unit scales such as 万. A recognized weekday label immediately after a date is checked for consistency. The glossary handles fixed entries independently.

This is an early prototype. A match is not proof of translation accuracy. The checker does not establish who owes which amount, handle all date or money formats, interpret exchange rates, or compare the meaning of prose. Unsupported remaining digits trigger human review; spelled-out numbers can be missed. Use fictional examples in issues; never post confidential text or credentials.

## License

[MIT](LICENSE). This repository contains only the standalone checker, glossary, tests, and examples, not the full SysTrans extension.
