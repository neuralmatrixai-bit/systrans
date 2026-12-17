# SysTrans Fact Check

A small offline comparison tool for translated dates and currency amounts, plus a standalone MN/JA/KO/EN glossary. It does not translate documents, call an API, or send the text anywhere.

## Run

Use Node.js 18 or newer. There are no package dependencies.

```sh
node --test test.mjs
node check.mjs source.txt translation.txt
```

The output lists recognized facts missing from or added to the translation. Exit codes: 0 = recognized facts match, 1 = difference, 2 = needs human review or an input error. Repeated facts are counted; the same date or amount appearing in a different order is not in itself a difference.

Example: `２０２７年１月６日（水） 12.5万円` matches `2027 оны 1 дүгээр сарын 6-нд 125,000 иен`. A different date or a different amount is reported separately. For yen, prefer `JPY`, `円`, or `иен`; a standalone ¥ is ambiguous.

Supported dates: year-first numeric dates, Japanese Gregorian dates, and Mongolian dates with year/month markers. Supported amounts: Arabic digits with comma thousands and dot decimal separators, identified JPY, USD, MNT, EUR, and common unit scales such as 万. Recognized weekday labels immediately following a recognized date are checked for consistency. The glossary supports fixed entries independently; `check.mjs` is not a full glossary or translation engine.

Matching does not prove the translation is accurate. The tool does not establish who owes which amount, interpret exchange rates, handle every money or date format, or compare the meaning of prose. It sends unrecognized remaining digits for review; numbers spelled out in words can be missed. Use fictional examples during testing; do not commit confidential text or credentials.

## Status

Private prototype. No open-source license has been selected. The existing SysTrans glossary is carried over without app assets or third-party dependencies. Do not publish before checking ownership and selecting a license.
