# IRS Transcript Codes

An open dataset, a Python package and a browser extension that explain **IRS transcript codes** (150, 570, 806, 846, 971…) and **IRS notices and letters** (CP2000, CP14, CP504, 5071C…) in plain English.

- **111 entries:** 36 transcript transaction codes and 75 IRS notices and letters
- For each one: what it means, typical timing, what to do next, and related codes
- Maintained by [TranscriptCodes.com](https://transcriptcodes.com), a free, independent reference. Each explanation is checked against IRS.gov.

> General information, not tax advice. Not affiliated with the IRS or any government agency.

## Contents

| Path | What it is |
|---|---|
| [`data/irs-transcript-codes.json`](data/irs-transcript-codes.json) | Full dataset (JSON) |
| [`data/irs-transcript-codes.csv`](data/irs-transcript-codes.csv) | Same data as CSV, one row per code |
| [`src/irs_transcript_codes`](src/irs_transcript_codes) | Python package: `pip install irs-transcript-codes` |
| [`extension/`](extension) | Source of the *IRS Transcript Code Lookup* browser extension (Manifest V3) |
| [`docs/`](docs) | Searchable web page, published with GitHub Pages |

## Python

```bash
pip install irs-transcript-codes
```

```python
import irs_transcript_codes as itc

itc.lookup("846")["title"]          # 'Refund issued'
itc.lookup("cp 2000")["meaning"]    # plain-English explanation

text = """150 Tax return filed 20260805 04-15-2026 $1,234.00
570 Additional account action pending 04-15-2026 $0.00
971 Notice issued 04-22-2026 $0.00"""
[c["code"] for c in itc.find_codes(text)]   # ['150', '570', '971']
```

`find_codes()` skips dollar amounts, dates and cycle codes, so you can pass in lines copied straight from an account transcript.

## Data format

```json
{
  "code": "846",
  "type": "transcript_code",
  "title": "Refund issued",
  "meaning": "The IRS has issued your refund...",
  "timing": "Direct deposits usually arrive within about 1–5 days of the date...",
  "what_to_do": ["Check your bank on or shortly after the date shown", "..."],
  "related": ["150", "571", "898"],
  "explanation_url": "https://transcriptcodes.com/codes/846"
}
```

`type` is `transcript_code` or `notice_or_letter`. `explanation_url` points to the full article for that code.

## Browser extension

*IRS Transcript Code Lookup* puts the same data in a browser popup. You can type a code, paste transcript lines, or right-click a code on any page. It has no network requests, no storage and no analytics; its only permission is the right-click menu. The source is in [`extension/`](extension).

## License

- **Code:** MIT. See [LICENSE](LICENSE).
- **Data:** [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit it as *"Data from [TranscriptCodes.com](https://transcriptcodes.com)"*. See [DATA_LICENSE.md](DATA_LICENSE.md).

## Corrections

If you spot an error or a missing code, open an issue or email hello@transcriptcodes.com. To understand a full transcript line by line, try the free [IRS transcript decoder](https://transcriptcodes.com/tools/transcript-decoder).
