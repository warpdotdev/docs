#!/usr/bin/env python3
"""Unit and regression tests for extract_worker_surfaces.py.

Run with:
  python3 .agents/skills/sync_worker_docs/scripts/test_extract_worker_surfaces.py

Optional environment variable OZ_AGENT_WORKER_REPO (or a sibling/tmp checkout)
enables real regression tests against oz-agent-worker#194 and #190; those tests
skip cleanly when no local oz-agent-worker checkout is available.
"""

from __future__ import annotations

import importlib.util
import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

_HERE = Path(__file__).resolve().parent
_SCRIPT = _HERE / "extract_worker_surfaces.py"
_DOCS_ROOT = _HERE.parents[3]

_spec = importlib.util.spec_from_file_location("extract_worker_surfaces", _SCRIPT)
extractor = importlib.util.module_from_spec(_spec)
assert _spec.loader is not None
_spec.loader.exec_module(extractor)


def _find_worker_repo() -> Path | None:
    candidates = []
    env_path = os.environ.get("OZ_AGENT_WORKER_REPO")
    if env_path:
        candidates.append(Path(env_path))
    candidates.extend(
        [
            _DOCS_ROOT.parent / "oz-agent-worker",
            Path("/tmp/oz-agent-worker"),
        ]
    )
    for path in candidates:
        if (path / ".git").exists() and (path / "main.go").is_file():
            return path
    return None


WORKER_REPO = _find_worker_repo()

SAMPLE_MAIN_GO = """package main

var CLI struct {
	ConfigFile      string   `help:"Path to YAML config file" type:"path"`
	Backend         string   `help:"Backend type" enum:"docker,direct,kubernetes,command," default:""`
	KubernetesQPS   float32  `help:"Kubernetes API requests per second"`
	APIKey          string   `help:"API key" env:"WARP_API_KEY" required:""`
	WebSocketURL    string   `default:"wss://oz.warp.dev/ws" hidden:""`
	Volumes         []string `help:"Volume mounts" short:"v"`
	CollectTaskLogs *bool    `help:"Collect logs" env:"OZ_COLLECT_TASK_LOGS"`
}
"""

SAMPLE_CONFIG_GO = """package config

type FileConfig struct {
	WorkerID string        `yaml:"worker_id"`
	Backend  BackendConfig `yaml:"backend"`
}

type BackendConfig struct {
	Docker     *DockerConfig     `yaml:"docker"`
	Kubernetes *KubernetesConfig `yaml:"kubernetes"`
}

type DockerConfig struct {
	ImagePullPolicy string     `yaml:"image_pull_policy" validate:"omitempty,oneof=Always Never IfNotPresent"`
	Environment     []EnvEntry `yaml:"environment" validate:"dive"`
}

type KubernetesConfig struct {
	ClientConfig KubernetesClientConfig      `yaml:"clientConfig"`
	TaskVolume   *KubernetesTaskVolumeConfig `yaml:"task_volume"`
	PodTemplate  *RawYAMLNode                `yaml:"pod_template"`
}

type KubernetesClientConfig struct {
	QPS   float32 `yaml:"QPS" validate:"min=0"`
	Burst int     `yaml:"burst" validate:"min=0"`
}

type KubernetesTaskVolumeConfig struct {
	BaseSize string   `yaml:"base_size" validate:"required"`
	Paths    []string `yaml:"paths" validate:"dive,required"`
}

type RawYAMLNode struct {
	Node any
}

type EnvEntry struct {
	Name  string  `yaml:"name" validate:"required,no_whitespace"`
	Value *string `yaml:"value"`
}
"""

SAMPLE_VALUES_YAML = """image:
  repository: warpdotdev/oz-agent-worker
  tag: "" # pinned per release
worker:
  cleanup: true
  securityContext:
    capabilities:
      drop:
        - ALL
kubernetesBackend:
  clientConfig:
    QPS: 5
    burst: 10
  taskVolume:
    baseSize: ""
    paths: []
metrics:
  enabled: false
  service:
    annotations:
      prometheus.io/port: "9464"
"""


class TestSurfaceExtractors(unittest.TestCase):
    def test_extract_cli_flags(self) -> None:
        flags = extractor.extract_cli_flags(SAMPLE_MAIN_GO)
        self.assertIn("--config-file", flags)
        self.assertIn("--kubernetes-qps", flags)
        self.assertEqual(flags["--api-key"]["env"], "WARP_API_KEY")
        self.assertTrue(flags["--api-key"]["required"])
        self.assertTrue(flags["--web-socket-url"]["hidden"])
        self.assertEqual(flags["--backend"]["enum"], "docker,direct,kubernetes,command,")
        self.assertEqual(flags["--volumes"]["short"], "v")
        self.assertEqual(flags["--collect-task-logs"]["env"], "OZ_COLLECT_TASK_LOGS")

    def test_extract_yaml_keys_nested(self) -> None:
        keys = extractor.extract_yaml_keys(SAMPLE_CONFIG_GO)
        self.assertIn("worker_id", keys)
        self.assertEqual(keys["backend.kubernetes.clientConfig.QPS"]["validate"], "min=0")
        self.assertEqual(keys["backend.kubernetes.clientConfig.burst"]["type"], "int")
        self.assertEqual(keys["backend.kubernetes.task_volume.paths"]["type"], "[]string")
        self.assertIn("backend.kubernetes.pod_template", keys)
        self.assertIn("backend.docker.environment", keys)
        self.assertEqual(
            keys["backend.docker.environment[].name"]["validate"],
            "required,no_whitespace",
        )

    def test_extract_env_vars_ignores_comments(self) -> None:
        flags = extractor.extract_cli_flags(SAMPLE_MAIN_GO)
        go_files = {
            "internal/metrics/metrics.go": (
                '// os.Getenv("IGNORED_COMMENT_VAR")\n'
                '/* os.LookupEnv("IGNORED_BLOCK_VAR") */\n'
                'if os.Getenv("OTEL_METRICS_EXPORTER") != "none" {}\n'
                'if _, ok := os.LookupEnv("OTEL_TRACES_EXPORTER"); ok {}\n'
            )
        }
        env_vars = extractor.extract_env_vars(flags, go_files)
        self.assertIn("WARP_API_KEY", env_vars)
        self.assertIn("OZ_COLLECT_TASK_LOGS", env_vars)
        self.assertIn("OTEL_METRICS_EXPORTER", env_vars)
        self.assertIn("OTEL_TRACES_EXPORTER", env_vars)
        self.assertNotIn("IGNORED_COMMENT_VAR", env_vars)
        self.assertNotIn("IGNORED_BLOCK_VAR", env_vars)

    def test_extract_helm_values(self) -> None:
        values = extractor.extract_helm_values(SAMPLE_VALUES_YAML)
        self.assertEqual(values["image.repository"]["default"], "warpdotdev/oz-agent-worker")
        self.assertEqual(values["image.tag"]["default"], '""')
        self.assertEqual(values["worker.securityContext.capabilities.drop"]["default"], ["ALL"])
        self.assertEqual(values["kubernetesBackend.clientConfig.QPS"]["default"], "5")
        self.assertEqual(values["kubernetesBackend.taskVolume.paths"]["default"], "[]")
        self.assertEqual(values["metrics.service.annotations.prometheus.io/port"]["default"], '"9464"')

    def test_diff_and_sanity_guard_exit_code_2(self) -> None:
        base = {
            "cli_flags": {"--a": {"type": "string"}},
            "yaml_keys": {"worker_id": {"type": "string"}},
            "env_vars": {"WARP_API_KEY": {"sources": ["main.go"]}},
            "helm_values": {"worker.cleanup": {"default": "true"}},
        }
        head = {
            "cli_flags": {"--a": {"type": "int"}, "--b": {"type": "bool"}},
            "yaml_keys": {},
            "env_vars": {"WARP_API_KEY": {"sources": ["main.go"]}},
            "helm_values": {"worker.cleanup": {"default": "true"}},
        }
        diff = extractor.diff_surface_inventories(base, head)
        self.assertIn("--b", diff["cli_flags"]["added"])
        self.assertIn("--a", diff["cli_flags"]["changed"])
        self.assertIn("worker_id", diff["yaml_keys"]["removed"])

        with tempfile.TemporaryDirectory() as tmpdir:
            repo = Path(tmpdir)
            (repo / "main.go").write_text("package main\n", encoding="utf-8")
            (repo / "internal" / "config").mkdir(parents=True)
            (repo / "internal" / "config" / "config.go").write_text(
                "package config\n", encoding="utf-8"
            )
            (repo / "charts" / "oz-agent-worker").mkdir(parents=True)
            (repo / "charts" / "oz-agent-worker" / "values.yaml").write_text(
                "worker:\n  cleanup: true\n", encoding="utf-8"
            )
            proc = subprocess.run(
                [sys.executable, str(_SCRIPT), "extract", "--repo", str(repo)],
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertEqual(proc.returncode, 2, f"expected exit code 2, stderr={proc.stderr}")
            self.assertIn("Sanity guard failed", proc.stderr)


@unittest.skipUnless(WORKER_REPO is not None, "local oz-agent-worker checkout not found")
class TestWorkerRepoRegression(unittest.TestCase):
    def _run_diff(self, base_ref: str, head_ref: str) -> dict:
        proc = subprocess.run(
            [
                sys.executable,
                str(_SCRIPT),
                "diff",
                "--repo",
                str(WORKER_REPO),
                "--base",
                base_ref,
                "--head",
                head_ref,
            ],
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(proc.returncode, 0, f"diff failed: {proc.stderr}")
        return json.loads(proc.stdout)

    def test_pr_194_detects_kubernetes_rate_limit_surfaces(self) -> None:
        sha = "8ec9a77fddf59eba069af0f0e91e4c76f63685f2"
        report = self._run_diff(f"{sha}~1", sha)
        self.assertTrue(report["has_changes"])
        self.assertIn("--kubernetes-qps", report["surfaces"]["cli_flags"]["added"])
        self.assertIn("--kubernetes-burst", report["surfaces"]["cli_flags"]["added"])
        self.assertIn(
            "backend.kubernetes.clientConfig.QPS",
            report["surfaces"]["yaml_keys"]["added"],
        )
        self.assertIn(
            "backend.kubernetes.clientConfig.burst",
            report["surfaces"]["yaml_keys"]["added"],
        )
        self.assertIn(
            "kubernetesBackend.clientConfig.QPS",
            report["surfaces"]["helm_values"]["added"],
        )
        self.assertIn(
            "kubernetesBackend.clientConfig.burst",
            report["surfaces"]["helm_values"]["added"],
        )
        self.assertIn("main.go", report["changed_doc_relevant_files"])
        self.assertIn("internal/config/config.go", report["changed_doc_relevant_files"])
        self.assertIn("charts/oz-agent-worker/values.yaml", report["changed_doc_relevant_files"])

    def test_pr_190_detects_task_volume_surfaces(self) -> None:
        sha = "315546a12479b184c048135593d518dc785f1826"
        report = self._run_diff(f"{sha}~1", sha)
        self.assertTrue(report["has_changes"])
        self.assertIn(
            "backend.kubernetes.task_volume.paths",
            report["surfaces"]["yaml_keys"]["added"],
        )
        self.assertIn(
            "backend.kubernetes.task_volume.base_size",
            report["surfaces"]["yaml_keys"]["added"],
        )
        self.assertIn(
            "kubernetesBackend.taskVolume.paths",
            report["surfaces"]["helm_values"]["added"],
        )
        self.assertIn("README.md", report["changed_doc_relevant_files"])


if __name__ == "__main__":
    unittest.main()
