"""Post a plain-Korean summary of a push to main to Slack.

Run by .github/workflows/slack-summary.yml. Reads the push event, fetches the diff from the
GitHub compare API, asks Claude to explain it for teammates who don't read code, and posts
the result to a Slack incoming webhook. If the summary fails, it posts the commit titles as-is
so the team still hears about the push.
"""

import json
import os
import urllib.request

import anthropic
from pydantic import BaseModel

MODEL = "claude-haiku-5-5"
# Patch text sent to Claude, in characters. Files past this are listed by name and line counts only;
# index.html diffs alone can run to 700K characters, and the commit messages carry the intent.
DIFF_BUDGET = 40_000

SYSTEM = """You write Slack updates for the Fechner team.

Fechner is an early-stage startup building an app for the time between psychiatric or counseling visits: \
it gathers everyday signals (sleep, movement, mood, routines) so patients and clinicians can see how the \
weeks between appointments went. The team is three co-founders. One writes the code; the other two run \
operations and research and do not read code.

You receive the commits and diff of one push to one repository. Explain what changed so the two \
non-developers understand it in ten seconds.

Rules:
- Write in Korean, friendly 해요체.
- 1 to 4 bullets. Each bullet is one or two short sentences: what changed, then what a teammate would \
notice or why it matters (for a demo, a pilot, a clinician, a patient).
- No file names, code, CSS, function names, or developer jargon. Say "화면", "버튼", "문구", "색" instead.
- Group related commits into one bullet. Skip trivial changes unless they are all there is.
- If nothing visible changed (settings, tooling, automation), say so plainly in one bullet.
- Never invent changes. If the diff is omitted, rely on the commit messages."""


class Summary(BaseModel):
    bullets: list[str]


def github_get(path: str) -> dict:
    request = urllib.request.Request(
        f"https://api.github.com{path}",
        headers={
            "Authorization": f"Bearer {os.environ['GITHUB_TOKEN']}",
            "Accept": "application/vnd.github+json",
        },
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.load(response)


def post_slack(text: str) -> None:
    request = urllib.request.Request(
        os.environ["SLACK_WEBHOOK_URL"],
        data=json.dumps({"text": text}).encode(),
        headers={"Content-Type": "application/json"},
    )
    urllib.request.urlopen(request, timeout=30).close()


def build_prompt(label: str, commits: list[dict], files: list[dict]) -> str:
    lines = [f"Repository: {label}", "", "Commits:"]
    lines += [f"- {c['message'].strip()} ({c['author']['name']})" for c in commits]
    lines += ["", "Changed files:"]
    budget = DIFF_BUDGET
    for f in files:
        lines.append(
            f"{f['status']} {f['filename']} (+{f['additions']} -{f['deletions']})"
        )
        patch = f.get("patch")
        if patch and len(patch) <= budget:
            lines.append(patch)
            budget -= len(patch)
        else:
            lines.append("(diff omitted: too large)")
    return "\n".join(lines)


def summarize(prompt: str) -> list[str]:
    response = anthropic.Anthropic().messages.parse(
        model=MODEL,
        max_tokens=4000,
        output_config={"effort": "low"},
        system=SYSTEM,
        messages=[{"role": "user", "content": prompt}],
        output_format=Summary,
    )
    if response.stop_reason == "refusal" or response.parsed_output is None:
        raise RuntimeError(f"no summary (stop_reason={response.stop_reason})")
    return response.parsed_output.bullets


def main() -> None:
    with open(os.environ["GITHUB_EVENT_PATH"]) as fh:
        event = json.load(fh)
    commits = event.get("commits") or []
    if not commits:
        return

    label = os.environ.get("REPO_LABEL") or event["repository"]["name"]
    repo = event["repository"]["full_name"]
    before, after = event["before"], event["after"]
    files = []
    if set(before) != {"0"}:
        files = github_get(f"/repos/{repo}/compare/{before}...{after}").get("files", [])

    authors = ", ".join(dict.fromkeys(c["author"]["name"] for c in commits))
    header = f"*📦 {label} 업데이트* · 커밋 {len(commits)}개 · {authors}"
    link = f"<{event['compare']}|바뀐 내용 자세히 보기>"

    try:
        bullets = summarize(build_prompt(label, commits, files))
        body = "\n".join(f"• {b}" for b in bullets)
    except Exception as error:  # still tell the team about the push
        print(f"summary failed: {error!r}")
        titles = "\n".join(f"• {c['message'].splitlines()[0]}" for c in commits)
        body = f"_(자동 요약에 실패해서 커밋 제목을 그대로 올려요)_\n{titles}"

    post_slack(f"{header}\n{body}\n{link}")


if __name__ == "__main__":
    main()
