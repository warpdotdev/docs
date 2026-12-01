#!/usr/bin/env python3
"""Regression cases for check_warp_agent_phrasing in style_lint.py."""
import importlib.util
import pathlib
import sys
import tempfile

HERE = pathlib.Path(__file__).parent
spec = importlib.util.spec_from_file_location("style_lint", HERE / "style_lint.py")
style_lint = importlib.util.module_from_spec(spec)
spec.loader.exec_module(style_lint)

# (lines, expected_lines, description)
# expected_lines is the list of 1-based line numbers expected to be flagged.
CASES = [
    # --- Positive cases: singular possessive references must be flagged ---
    (
        ["Ask Warp's Agent to translate your settings."],
        [1],
        "straight apostrophe 'Warp's Agent' is flagged",
    ),
    (
        ["Attach blocks so Warp\u2019s Agent can understand errors."],
        [1],
        "curly apostrophe 'Warp’s Agent' is flagged",
    ),
    (
        ["Warp's agent runs commands and edits files."],
        [1],
        "lowercase 'Warp's agent' is flagged",
    ),
    (
        ["When Warp\u2019s agent references a file, it links to the line."],
        [1],
        "curly apostrophe lowercase 'Warp’s agent' is flagged",
    ),
    (
        ["Watch how a designer uses Warp's own agent to edit UI code."],
        [1],
        "'Warp's own agent' is flagged",
    ),
    (
        ["## Use Warp's Agent to migrate your settings"],
        [1],
        "heading with 'Warp's Agent' is flagged",
    ),
    (
        ["The server-side runtime is Warp's agent harness."],
        [1],
        "'Warp's agent harness' is flagged",
    ),
    (
        ["Cloud jobs execute on Warp's agent runtime."],
        [1],
        "'Warp's agent runtime' is flagged",
    ),
    (
        ["Ask Warp's **Agent** to run tests."],
        [1],
        "bold singular agent is flagged",
    ),
    (
        ["Ask **Warp's Agent** to run tests."],
        [1],
        "bold possessive phrase is flagged",
    ),
    (
        ["Ask Warp's __Agent__ to run tests."],
        [1],
        "underscore-bold singular agent is flagged",
    ),
    (
        ["Ask Warp's *Agent* to run tests."],
        [1],
        "italic singular agent is flagged",
    ),
    (
        ["Ask Warp's _Agent_ to run tests."],
        [1],
        "underscore-italic singular agent is flagged",
    ),
    (
        ["Ask Warp's ***Agent*** to run tests."],
        [1],
        "nested bold and italic singular agent is flagged",
    ),
    (
        ["Intro line.", "Ask Warp's **own", "agent** to run tests."],
        [2],
        "wrapped emphasis preserves the reported source line",
    ),
    (
        ["Warp's agent—unlike another harness—runs commands."],
        [1],
        "sentence dash does not exempt the singular agent",
    ),
    (
        [
            "Intro line.",
            "Ask Warp's",
            "Agent to translate your settings.",
        ],
        [2],
        "wrapped Markdown prose 'Warp's\\nAgent' reports start line",
    ),
    (
        [
            "---",
            "title: Example",
            "description: >-",
            "  Watch how a designer uses Warp's own",
            "  agent to edit UI code.",
            "---",
        ],
        [4],
        "folded YAML description 'Warp's own\\n  agent' reports start line",
    ),
    # --- Negative cases: approved plurals, modifiers, boundaries, non-prose ---
    (
        ["The Warp Agent reads your codebase and runs commands."],
        [],
        "standardized 'The Warp Agent' is not flagged",
    ),
    (
        ["Choose from top LLMs for Warp's Agents."],
        [],
        "approved plural 'Warp's Agents' is not flagged",
    ),
    (
        ["Control how Warp's agents behave."],
        [],
        "approved lowercase plural 'Warp's agents' is not flagged",
    ),
    (
        ["Get oriented with Warp's agentic terminal."],
        [],
        "adjective 'Warp's agentic terminal' is not flagged",
    ),
    (
        ["Switch from Claude Code to Warp's Agent Mode."],
        [],
        "possessive feature name 'Warp's Agent Mode' is not flagged",
    ),
    (
        ["Monitor activity with Warp's Agent Management Panel."],
        [],
        "possessive feature name 'Warp's Agent Management Panel' is not flagged",
    ),
    (
        [
            "description: >-",
            "  Monitor and manage agent activity across your team with Warp's Agent",
            "  Management Panel.",
        ],
        [],
        "wrapped 'Warp's Agent\\n  Management Panel' is not flagged",
    ),
    (
        ["Warp's agent observability is run- and session-oriented."],
        [],
        "possessive noun modifier 'Warp's agent observability' is not flagged",
    ),
    (
        ["Voice and image input are built into Warp's agent interface."],
        [],
        "possessive noun modifier 'Warp's agent interface' is not flagged",
    ),
    (
        ["Voice transcription is available in Warp's agent input."],
        [],
        "possessive noun modifier 'Warp's agent input' is not flagged",
    ),
    (
        ["Use Warp's Agent **Mode** to run tests."],
        [],
        "bold feature-name suffix remains exempt",
    ),
    (
        ["Use Warp's **Agent Mode** to run tests."],
        [],
        "bold feature name remains exempt",
    ),
    (
        ["Use Warp's Agent __Mode__ to run tests."],
        [],
        "underscore-bold feature-name suffix remains exempt",
    ),
    (
        ["Use Warp's Agent *Mode* to run tests."],
        [],
        "italic feature-name suffix remains exempt",
    ),
    (
        ["Use Warp's **Agent", "Mode** to run tests."],
        [],
        "wrapped bold feature name remains exempt",
    ),
    (
        ["Use Warp's agent-based workflows."],
        [],
        "hyphenated agent-based modifier remains exempt",
    ),
    (
        ["Use Warp's **agent**-powered workflows."],
        [],
        "formatted hyphenated modifier remains exempt",
    ),
    (
        ["Use Warp's agent\u2010based workflows."],
        [],
        "Unicode hyphenated modifier remains exempt",
    ),
    (
        ["Use Warp's agent\u2011based workflows."],
        [],
        "non-breaking hyphenated modifier remains exempt",
    ),
    (
        [
            "Compare with Warp's",
            "",
            "Agent settings below.",
        ],
        [],
        "blank-line block boundary does not bridge 'Warp's' and 'Agent'",
    ),
    (
        ["```", "Ask Warp's Agent to run tests", "```"],
        [],
        "backtick fenced code block is not flagged",
    ),
    (
        ["~~~text", "Ask Warp's Agent to run tests", "~~~"],
        [],
        "tilde fenced code block is not flagged",
    ),
    (
        [
            "````markdown",
            "```text",
            "inside inner fence",
            "```",
            "Ask Warp's Agent inside outer four-backtick fence",
            "````",
        ],
        [],
        "nested shorter backtick fence does not end four-backtick block",
    ),
    (
        ["Replace `Warp's Agent` with `the Warp Agent`."],
        [],
        "inline code span is not flagged",
    ),
    (
        ["See [the guide](https://example.com/Warp's%20Agent)."],
        [],
        "Markdown link destination is not flagged",
    ),
]


def test_run_all_checks_fences() -> int:
    """Verify tilde and nested-backtick fences through the integrated run_all_checks."""
    doc = (
        "---\n"
        "title: Fence test\n"
        "description: Verify fenced code examples are ignored by warp-agent-phrasing.\n"
        "---\n\n"
        "~~~text\n"
        "Ask Warp's Agent to run tests.\n"
        "~~~\n\n"
        "````markdown\n"
        "```bash\n"
        "echo hello\n"
        "```\n"
        "Ask Warp's Agent inside outer fence.\n"
        "````\n\n"
        "Ask Warp's\n"
        "Agent outside the fences.\n"
    )
    with tempfile.TemporaryDirectory() as tmpdir:
        path = pathlib.Path(tmpdir) / "fence-test.mdx"
        path.write_text(doc, encoding="utf-8")
        issues = [
            issue
            for issue in style_lint.run_all_checks(path)
            if issue.check == "warp-agent-phrasing"
        ]
    got_lines = [issue.line for issue in issues]
    ok = got_lines == [17]
    print(
        f"  [{'PASS' if ok else 'FAIL'}] "
        f"{'run_all_checks ignores tilde/nested fences and flags wrapped prose':<68} "
        f"lines={got_lines}"
    )
    return 0 if ok else 1


def main() -> int:
    failures = 0
    for lines, expected_lines, description in CASES:
        issues = style_lint.check_warp_agent_phrasing(lines, "test.mdx")
        got_lines = [issue.line for issue in issues]
        ok = got_lines == expected_lines
        if not ok:
            failures += 1
        print(f"  [{'PASS' if ok else 'FAIL'}] {description:<68} lines={got_lines}")

    failures += test_run_all_checks_fences()

    print()
    total = len(CASES) + 1
    if failures:
        print(f"{failures} of {total} cases failed.")
        return 1
    print(f"All {total} cases behave correctly.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
