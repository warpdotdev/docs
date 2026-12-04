#!/usr/bin/env python3
"""Unit tests for style_lint.py false-positive exemptions and true positives."""
import importlib.util
import pathlib
import unittest

HERE = pathlib.Path(__file__).parent
_spec = importlib.util.spec_from_file_location("style_lint", HERE / "style_lint.py")
style_lint = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(style_lint)


class FactoryProperNounTests(unittest.TestCase):
    def test_sanctioned_ui_labels_are_exempt(self):
        cases = [
            "Give teammates **Factory user** access to run work.",
            "Select **Factory Editor** or **Factory User** for the access.",
            'Under "Default Factory role", click the dropdown.',
            "Click **Build your first Factory** to start factory setup.",
            "See [Factory Workers](/factories/factory-agents/) for the default roles.",
            "| Plan | Additional team admins | Factory access for non-admin members |",
        ]
        for line in cases:
            with self.subTest(line=line):
                self.assertEqual(
                    style_lint.check_factory_proper_noun([line], "test.mdx"),
                    [],
                )

    def test_true_positives_still_flag(self):
        teams_line = (
            '* **Warp says, "This Microsoft Teams channel isn\'t connected to a '
            'Warp Factory. Connect this team to a Factory, then mention this bot again."**'
        )
        issues = style_lint.check_factory_proper_noun([teams_line], "teams.mdx")
        self.assertEqual(len(issues), 2)
        self.assertIn("Warp Factory", issues[0].message)
        self.assertIn('Bare "Factory"', issues[1].message)

        bare = style_lint.check_factory_proper_noun(
            ["Runs started by the Factory are tracked."], "test.mdx"
        )
        self.assertEqual(len(bare), 1)


class UiBacktickTests(unittest.TestCase):
    def test_keys_files_and_api_fields_are_exempt(self):
        cases = [
            "4. Choose `Enter` (existing pane) or `⌘↩` / `Ctrl+Shift+Enter` (new pane).",
            "* **macOS** - Open the `.dmg` and drag Warp to Applications.",
            "Check the `status_message` field in the response for details.",
            "1. Check the `detail` field for the specific validation issue.",
            "Warp can open `.command` and Unix Executable files from Finder directly.",
            "There are several ways to open `settings.toml`:",
        ]
        for line in cases:
            with self.subTest(line=line):
                self.assertEqual(
                    style_lint.check_ui_element_backticks([line], "test.mdx"),
                    [],
                )

    def test_real_ui_button_in_backticks_still_flags(self):
        issues = style_lint.check_ui_element_backticks(
            ["Click `Create API Key` to generate a key."], "test.mdx"
        )
        self.assertEqual(len(issues), 1)
        self.assertEqual(issues[0].check, "ui-backtick")


class HeaderCaseTests(unittest.TestCase):
    def test_third_party_proper_nouns_and_warp_compounds_are_exempt(self):
        headers = [
            "## Enabling Gemini Enterprise",
            "## Set up Google Cloud Private Service Connect",
            "## Set up Azure Private Link",
            "### MCP (Model Context Protocol)",
            "## Set up Microsoft Teams",
            "## Delegate work from Slack or Linear",
            "### Can I access a shell inside a cloud agent environment? Are there limitations (Docker, Playwright, etc.)?",
            "### Can I authenticate cloud agents with my own ChatGPT or Claude Pro / Max plan?",
            "### Step 2: Store the token as a Warp-managed secret",
            "## Opening a Markdown file from Finder",
        ]
        for header in headers:
            with self.subTest(header=header):
                self.assertEqual(
                    style_lint.check_header_case([header], "test.mdx"),
                    [],
                )

    def test_open_source_licenses_is_excluded(self):
        lines = [
            "## Full License Text",
            "### 4. No Warranty; Limitation of Liability",
        ]
        self.assertEqual(
            style_lint.check_header_case(
                lines,
                "src/content/docs/support-and-community/community/open-source-licenses.mdx",
            ),
            [],
        )

    def test_generic_title_case_still_flags(self):
        issues = style_lint.check_header_case(
            ["## Configuring Your Custom Setup Options"], "test.mdx"
        )
        self.assertEqual(len(issues), 1)
        self.assertEqual(issues[0].check, "header-case")


class UnrecognizedTermTests(unittest.TestCase):
    def setUp(self):
        self.glossary = style_lint.load_glossary_terms()

    def test_glossary_loads_slash_separated_variants(self):
        for term in ("Workflows", "Notebooks", "Prompts", "Environment Variables", "Skills", "Scorers"):
            with self.subTest(term=term):
                self.assertIn(term, self.glossary)

    def test_ui_paths_tables_lists_and_options_are_exempt(self):
        cases = [
            "Go to **Settings** > **Appearance** > **Themes**.",
            "| **Option** | **Behavior** |",
            "* **Workflows** - Saved commands.",
            "3. Select **Agent Decides**, **Always Ask**, **Always Allow**, or **Respect User Setting**.",
            "**Terminal Tip**\\",
            "Click the **New Chat** button in the sidebar.",
        ]
        for line in cases:
            with self.subTest(line=line):
                self.assertEqual(
                    style_lint.check_unrecognized_terms([line], "test.mdx", self.glossary),
                    [],
                )

    def test_bold_prose_error_still_flags(self):
        issues = style_lint.check_unrecognized_terms(
            ["Paste the value into the **Role ARN** field."],
            "test.mdx",
            self.glossary,
        )
        self.assertEqual(len(issues), 1)
        self.assertEqual(issues[0].check, "unrecognized-term")

    def test_suffix_collisions_do_not_bypass_check(self):
        for line in (
            "The integration **Mystery Feature** helps.",
            "This extension **Mystery Feature** works locally.",
        ):
            with self.subTest(line=line):
                issues = style_lint.check_unrecognized_terms([line], "test.mdx", self.glossary)
                self.assertEqual(len(issues), 1)
                self.assertIn("Mystery Feature", issues[0].message)

    def test_list_lead_exemption_still_checks_rest_of_line(self):
        line = "* **Known feature** - Try **Mystery Feature** today."
        issues = style_lint.check_unrecognized_terms([line], "test.mdx", self.glossary)
        self.assertEqual(len(issues), 1)
        self.assertIn("Mystery Feature", issues[0].message)


if __name__ == "__main__":
    unittest.main()
