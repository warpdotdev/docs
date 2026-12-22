#!/usr/bin/env python3
"""Protect approved feature names without capitalizing generic resources."""
import importlib.util
import pathlib
import sys

HERE = pathlib.Path(__file__).parent
spec = importlib.util.spec_from_file_location("style_lint", HERE / "style_lint.py")
lint = importlib.util.module_from_spec(spec)
spec.loader.exec_module(lint)


def main():
    names = [
        "Factory Blueprints", "Factory Workers", "Factory Skills",
        "Factory Automations", "Factory Components", "Factory MCP", "Skills", "Benchmarks",
        "Scorer", "Scorers", "Self-improvement", "Metrics", "Artifacts",
    ]
    checks = 0
    for name in names:
        heading = f"Configure {name} for your workflow"
        assert lint._to_sentence_case(heading) == heading, name
        assert not lint.check_header_case([f"## {heading}"], "test.mdx"), name
        assert not lint.check_factory_proper_noun([f"Use {name}."], "test.mdx"), name
        checks += 3
    for prose in [
        "Add a skill and edit your factory's automations.",
        "Factory Components give you reusable blueprints and workers.",
        "Use Factory Components and customize individual components.",
        "Compare benchmark suites and collect artifacts.",
        "Create a Scorer; list two scorers in the example tree.",
        "Review the factory dashboard, then open **Metrics**.",
        'Enter a value in the "Factory name" field.',
        "Factory workers use the default runner.",
        "Use `Factory Skills` and `/factory/Dashboard` as literal examples.",
        "[API](https://example.com/Factory/automations) names an identifier.",
        "```yaml\nname: Factory automations\n```",
    ]:
        lines = prose.splitlines()
        assert not lint.check_factory_proper_noun(lines, "test.mdx"), prose
        assert not lint.check_product_casing(lines, "test.mdx"), prose
        checks += 2
    for prose in ["Use Factory workers.", "Review Factory metrics."]:
        assert lint.check_factory_proper_noun([prose], "test.mdx"), prose
        checks += 1
    assert lint._to_sentence_case("Configure skills and automations") == "Configure skills and automations"
    print(f"Factory capitalization: {checks + 1} checks passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
