"""IRS transcript codes and IRS notice numbers, explained in plain English.

Data: TranscriptCodes.com (https://transcriptcodes.com), licensed CC BY 4.0.
General information, not tax advice. Not affiliated with the IRS.

    >>> import irs_transcript_codes as itc
    >>> itc.lookup("846")["title"]
    'Refund issued'
    >>> [c["code"] for c in itc.find_codes("150 Tax return filed ... 846 Refund issued 04-22-2026 $766.00")]
    ['150', '846']
"""
from __future__ import annotations

import json
import re
from functools import lru_cache
from importlib import resources
from typing import Dict, List, Optional

__all__ = ["lookup", "find_codes", "search", "all_codes", "metadata"]
__version__ = "1.0.0"

# A code is a bare 1-4 digit number (optionally with one letter, e.g. 5071C),
# or a CP/LT notice number. Dollar amounts, dates and cycle codes are skipped.
_TOKEN_RE = re.compile(
    r"(?<!\w)(?:CP|LT)\s?-?\d{1,4}[A-Z]{0,2}(?!\w)"
    r"|(?<![$\w.,\-/])\d{1,4}[A-Z]?(?!\w|[.,\-/]\d)",
    re.IGNORECASE,
)


@lru_cache(maxsize=1)
def _load() -> Dict:
    text = resources.files(__package__).joinpath("data.json").read_text(encoding="utf-8")
    return json.loads(text)


@lru_cache(maxsize=1)
def _index() -> Dict[str, Dict]:
    return {c["code"].upper(): c for c in _load()["codes"]}


def _norm(token: str) -> str:
    return re.sub(r"[\s-]", "", token).upper()


def metadata() -> Dict:
    """Dataset name, version, source, license and disclaimer."""
    return dict(_load()["meta"])


def all_codes() -> List[Dict]:
    """Every code and notice in the dataset."""
    return list(_load()["codes"])


def lookup(code: str) -> Optional[Dict]:
    """Return the entry for one code ("846", "CP2000", "cp 14", "5071c"), or None."""
    return _index().get(_norm(code))


def find_codes(text: str) -> List[Dict]:
    """Find every known code in free text, such as lines pasted from a transcript.

    Codes are returned once each, in the order they first appear.
    """
    seen, out = set(), []
    for m in _TOKEN_RE.finditer(text or ""):
        key = _norm(m.group(0))
        entry = _index().get(key)
        if entry and key not in seen:
            seen.add(key)
            out.append(entry)
    return out


def search(words: str) -> List[Dict]:
    """Entries whose code, title or meaning contain every word given."""
    terms = [w for w in (words or "").lower().split() if len(w) > 1]
    if not terms:
        return []
    return [
        c for c in _load()["codes"]
        if all(t in f'{c["code"]} {c["title"]} {c["meaning"]}'.lower() for t in terms)
    ]
