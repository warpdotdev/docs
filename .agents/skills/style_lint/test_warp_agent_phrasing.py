#!/usr/bin/env python3
"""Regression cases for check_warp_agent_phrasing in style_lint.py."""
import importlib.util
import pathlib
import sys

HERE = pathlib.Path(__file__).parent
spec = importlib.util.spec_from_file_location("style_lint", HERE / "style_lint.py")
style_lint = importlib.util.module_from_spec(spec)
spec.loader.exec_module(style_lint)

# (lines, should_flag, description)
CASES = [
    # --- Positive cases: singular possessive references must be flagged ---
    (
        ["Ask Warp's Agent to translate your settings."],
        True,
        "straight apostrophe 'Warp's Agent' is flagged",
    ),
    (
        ["Attach blocks so Warp\u2019s Agent can understand errors."],
        True,
        "curly apostrophe 'Warp’s Agent' is flagged",
    ),
    (
        ["Warp's agent runs commands and edits files."],
        True,
        "lowercase 'Warp's agent' is flagged",
    ),
    (
        ["When Warp\u2019s agent references a file, it links to the line."],
        True,
        "curly apostrophe lowercase 'Warp’s agent' is flagged",
    ),
    (
        ["Watch how a designer uses Warp's own agent to edit UI code."],
        True,
        "'Warp's own agent' is flagged",
    ),
    (
        ["## Use Warp's Agent to migrate your settings"],
        True,
        "heading with 'Warp's Agent' is flagged",
    ),
    # --- Negative cases: approved plurals, modifiers, and non-prose ---
    (
        ["The Warp Agent reads your codebase and runs commands."],
        False,
        "standardized 'The Warp Agent' is not flagged",
    ),
    (
        ["Choose from top LLMs for Warp's Agents."],
        False,
        "approved plural 'Warp's Agents' is not flagged",
    ),
    (
        ["Control how Warp's agents behave."],
        False,
        "approved lowercase plural 'Warp's agents' is not flagged",
    ),
    (
        ["Get oriented with Warp's agentic terminal."],
        False,
        "adjective 'Warp's agentic terminal' is not flagged",
    ),
    (
        ["Switch from Claude Code to Warp's Agent Mode."],
        False,
        "possessive feature name 'Warp's Agent Mode' is not flagged",
    ),
    (
        ["Monitor activity with Warp's Agent Management Panel."],
        False,
        "possessive feature name 'Warp's Agent Management Panel' is not flagged",
    ),
    (
        [
            "description: >-",
            "  Monitor and manage agent activity across your team with Warp's Agent",
            "  Management Panel.",
        ],
        False,
        "wrapped 'Warp's Agent\\n  Management Panel' is not flagged",
    ),
    (
        ["Warp's agent observability is run- and session-oriented."],
        False,
        "possessive noun modifier 'Warp's agent observability' is not flagged",
    ),
    (
        ["Voice and image input are built into Warp's agent interface."],
        False,
        "possessive noun modifier 'Warp's agent interface' is not flagged",
    ),
    (
        ["Voice transcription is available in Warp's agent input."],
        False,
        "possessive noun modifier 'Warp's agent input' is not flagged",
    ),
    (
        ["```", "Ask Warp's Agent to run tests", "```"],
        False,
        "fenced code block is not flagged",
    ),
    (
        ["Replace `Warp's Agent` with `the Warp Agent`."],
        False,
        "inline code span is not flagged",
    ),
    (
        ["See [the guide](https://example.com/Warp's%20Agent)."],
        False,
        "Markdown link destination is not flagged",
    ),
]


def main() -> int:
    failures = 0
    for lines, should_flag, description in CASES:
        issues = style_lint.check_warp_agent_phrasing(lines, "test.mdx")
        flagged = bool(issues)
        ok = flagged == should_flag
        if not ok:
            failures += 1
        print(f"  [{'PASS' if ok else 'FAIL'}] {description:<68} flagged={flagged}")

    print()
    total = len(CASES)
    if failures:
        print(f"{failures} of {total} cases failed.")
        return 1
    print(f"All {total} cases behave correctly.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
