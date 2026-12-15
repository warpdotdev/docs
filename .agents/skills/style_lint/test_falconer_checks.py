#!/usr/bin/env python3
"""Unit tests for deterministic structural checks in style_lint.py:
- admonition-malformed
- platform-tab-shortcut-mismatch
- shell-config-directory-target
"""
import importlib.util
import pathlib
import unittest

HERE = pathlib.Path(__file__).parent
_spec = importlib.util.spec_from_file_location("style_lint", HERE / "style_lint.py")
style_lint = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(style_lint)


class TestAdmonitionMalformed(unittest.TestCase):
    def test_flags_mismatched_body_and_close_indent(self):
        lines = [
            "1. Install the app.",
            "",
            "   :::note",
            "Body line at column 0.",
            "   * Indented bullet",
            ":::",
        ]
        issues = style_lint.check_admonition_malformed(lines, "test.mdx")
        self.assertEqual(len(issues), 2)
        self.assertEqual([i.line for i in issues], [4, 6])
        self.assertTrue(all(i.check == "admonition-malformed" for i in issues))
        self.assertTrue(all(not i.fixable for i in issues))

    def test_accepts_properly_indented_list_admonition(self):
        lines = [
            "1. Install the app.",
            "",
            "   :::note",
            "   Body line aligned with opening fence.",
            "   * Indented bullet",
            "   :::",
        ]
        issues = style_lint.check_admonition_malformed(lines, "test.mdx")
        self.assertEqual(issues, [])

    def test_flags_unclosed_admonition(self):
        lines = [
            ":::caution",
            "Forgot to close this callout.",
        ]
        issues = style_lint.check_admonition_malformed(lines, "test.mdx")
        self.assertEqual(len(issues), 1)
        self.assertEqual(issues[0].line, 1)
        self.assertEqual(issues[0].check, "admonition-malformed")

    def test_ignores_admonition_syntax_inside_code_block(self):
        lines = [
            "```markdown",
            "   :::note",
            "Unindented inside code sample",
            ":::",
            "```",
        ]
        issues = style_lint.check_admonition_malformed(lines, "test.mdx")
        self.assertEqual(issues, [])


class TestPlatformTabShortcutMismatch(unittest.TestCase):
    def test_flags_mac_symbol_in_windows_and_linux_tabs(self):
        lines = [
            "<Tabs>",
            '  <TabItem label="macOS">',
            "    | `Ctrl+⌘+K` | Open Keybindings Editor |",
            "  </TabItem>",
            '  <TabItem label="Windows">',
            "    | `Ctrl+⌘+K` | Open Keybindings Editor |",
            "  </TabItem>",
            '  <TabItem label="Linux">',
            "    | `Option+D` | Split |",
            "  </TabItem>",
            "</Tabs>",
        ]
        issues = style_lint.check_platform_tab_shortcut_mismatch(lines, "test.mdx")
        self.assertEqual(len(issues), 2)
        self.assertEqual([i.line for i in issues], [6, 9])
        self.assertTrue(all(i.check == "platform-tab-shortcut-mismatch" for i in issues))

    def test_allows_explicit_platform_contrast_prose(self):
        lines = [
            '<TabItem label="Windows">',
            "  Use `Ctrl+K` instead of `⌘+K` on macOS.",
            "  Choose an option from the dropdown.",
            "</TabItem>",
        ]
        issues = style_lint.check_platform_tab_shortcut_mismatch(lines, "test.mdx")
        self.assertEqual(issues, [])


class TestShellConfigDirectoryTarget(unittest.TestCase):
    def test_flags_inline_and_fenced_fish_directory_commands(self):
        lines = [
            "Edit `~/.config/fish/config.fish` using `nano ~/.config/fish`.",
            "Reload with `source ~/.config/fish`.",
            "```bash",
            "vim ~/.config/fish/",
            "```",
        ]
        issues = style_lint.check_shell_config_directory_target(lines, "test.mdx")
        self.assertEqual(len(issues), 3)
        self.assertEqual([i.line for i in issues], [1, 2, 4])
        self.assertTrue(all(i.check == "shell-config-directory-target" for i in issues))

    def test_accepts_config_fish_file_target(self):
        lines = [
            "Edit `~/.config/fish/config.fish` using `nano ~/.config/fish/config.fish`.",
            "Reload with `source ~/.config/fish/config.fish`.",
            "```bash",
            "cat ~/.config/fish/config.fish",
            "```",
        ]
        issues = style_lint.check_shell_config_directory_target(lines, "test.mdx")
        self.assertEqual(issues, [])


if __name__ == "__main__":
    unittest.main()
