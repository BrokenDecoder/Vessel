"""Repeat the five public catalog searches in a new directory, leaving the recorded survey intact."""
import argparse
import json
import os
from pathlib import Path
import shutil
import subprocess

QUERIES = ("rust", "port", "windows", "parser", "cli")


def query(client):
    requests = [
        {"id": 1, "method": "initialize", "params": {"protocolVersion": "2025-03-26",
         "capabilities": {}, "clientInfo": {"name": "vessel-research", "version": "1"}}},
        {"method": "notifications/initialized"},
    ]
    for number, term in enumerate(QUERIES, 2):
        requests.append({"id": number, "method": "tools/call", "params": {
            "name": "search_projects", "arguments": {"query": term, "limit": 12}}})
    data = "".join(json.dumps({"jsonrpc": "2.0", **r}) + "\n" for r in requests)
    completed = subprocess.run([client, "mcp", "--remote"], input=data.encode("utf8"),
                               stdout=subprocess.PIPE, timeout=120, check=True)
    replies = [json.loads(line) for line in completed.stdout.splitlines() if line.strip()]
    results = {}
    for reply in replies:
        if "id" not in reply:
            continue
        key = reply["id"]
        if key in results or "error" in reply or "result" not in reply:
            raise ValueError(f"unexpected MCP reply for request {key}")
        results[key] = reply["result"]
    if set(results) != set(range(1, len(QUERIES) + 2)):
        raise ValueError("missing or unexpected MCP response")
    survey = {}
    for number, term in enumerate(QUERIES, 2):
        result = results[number]
        text = "\n".join(c["text"] for c in result.get("content", []) if c.get("type") == "text")
        if result.get("isError") or not text or text.startswith("Could not"):
            raise ValueError(f"search failed for {term}")
        survey[term] = text
    return survey


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="A new folder outside the pack")
    parser.add_argument("--client", type=Path, help="Path to the Necronomicon executable")
    args = parser.parse_args()
    output = args.output.resolve()
    if output.exists() or Path(__file__).resolve().parents[1] in output.parents:
        parser.error("use a new folder outside the pack")
    client = args.client or shutil.which("necronomicon")
    if not client and os.environ.get("LOCALAPPDATA"):
        client = Path(os.environ["LOCALAPPDATA"]) / "Programs/Necronomicon/necronomicon.exe"
    if not client or not Path(client).is_file():
        parser.error("pass the installed Necronomicon executable with --client")
    data = query(Path(client).resolve())
    output.mkdir()
    for term, text in data.items():
        (output / (term + ".txt")).write_bytes(text.encode("utf8"))
    print(f"Saved {len(data)} catalog searches in {output}")


if __name__ == "__main__":
    main()
