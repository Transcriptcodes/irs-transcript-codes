import irs_transcript_codes as itc


def test_lookup_variants():
    assert itc.lookup("846")["title"] == "Refund issued"
    assert itc.lookup("cp 2000")["code"] == "CP2000"
    assert itc.lookup("5071c")["code"] == "5071C"
    assert itc.lookup("not-a-code") is None


def test_find_codes_skips_amounts_and_dates():
    text = (
        "150 Tax return filed 20260805 04-15-2026 $1,234.00\n"
        "806 W-2 or 1099 withholding 04-15-2026 -$2,000.00\n"
        "846 Refund issued 04-22-2026 $766.00\n"
    )
    assert [c["code"] for c in itc.find_codes(text)] == ["150", "806", "846"]


def test_search_and_metadata():
    assert any(c["code"] == "846" for c in itc.search("refund issued"))
    meta = itc.metadata()
    assert meta["count"] == len(itc.all_codes())
    assert "transcriptcodes.com" in meta["source"]
