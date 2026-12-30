"""Checks the raw output of test/workflow.json run by a real n8n."""
import json
import sys

text = open(sys.argv[1], encoding="utf8").read()
start = 0 if text.startswith("{") else text.index("\n{") + 1
runs = json.JSONDecoder().raw_decode(text[start:])[0]["data"]["resultData"]["runData"]


def items(node):
    return [i["json"] for i in runs[node][0]["data"]["main"][0]]


route, get, replacements, voices = (items(n) for n in ["Route", "Get", "All", "Voices"])
query = route[0]["query"]
assert (query["use_case"], query["tier"], query["platform"], query["language"], query["max_wpm"]) == ("support", "1x", "vapi", "en", 230), query
assert len(route[0]["primary"]["voice_id"]) == 20
assert [g["old_voice_id"] for g in get] == ["nPczCjzI2devNBz1zQrb"]
assert len(get[0]["official_infinity_replacement"]["voice_id"]) == 20
assert len(replacements) == 19
assert len(voices) >= 10
print("ok: pick, get one, get many, voices")
