"""
TPT AccessFix - Model Manager
Handles model loading, saving, versioning, and the Python ↔ TypeScript bridge.
"""

import json
import os
import hashlib
from datetime import datetime
from typing import Optional, Any
from pathlib import Path


class ModelVersion:
    """Represents a model version with metadata."""

    def __init__(self, version: str, created_at: str = None, description: str = ""):
        self.version = version
        self.created_at = created_at or datetime.now().isoformat()
        self.description = description
        self.checksum = ""

    def to_dict(self) -> dict:
        return {
            "version": self.version,
            "created_at": self.created_at,
            "description": self.description,
            "checksum": self.checksum,
        }

    @classmethod
    def from_dict(cls, data: dict) -> "ModelVersion":
        return cls(
            version=data.get("version", "0.0.0"),
            created_at=data.get("created_at"),
            description=data.get("description", ""),
            checksum=data.get("checksum", ""),
        )


class ModelManager:
    """Manages ML model lifecycle: loading, saving, versioning."""

    def __init__(self, model_dir: str = "~/.tpt-accessfix/models"):
        self.model_dir = Path(os.path.expanduser(model_dir))
        self.model_dir.mkdir(parents=True, exist_ok=True)
        self.current_version: Optional[ModelVersion] = None
        self._models: dict[str, Any] = {}

    def save_model(self, model_name: str, model_data: Any, version: str = None) -> ModelVersion:
        """Save a model to disk with versioning."""
        if version is None:
            version = self._next_version(model_name)

        model_version = ModelVersion(version, description=f"Auto-saved {model_name}")

        model_path = self.model_dir / model_name / f"v{version}"
        model_path.mkdir(parents=True, exist_ok=True)

        # Save model data
        model_file = model_path / "model.json"
        with open(model_file, "w") as f:
            json.dump(model_data, f, indent=2, default=str)

        # Calculate checksum
        with open(model_file, "rb") as f:
            model_version.checksum = hashlib.md5(f.read()).hexdigest()

        # Save version metadata
        meta_file = model_path / "version.json"
        with open(meta_file, "w") as f:
            json.dump(model_version.to_dict(), f, indent=2)

        # Update latest pointer
        latest_file = self.model_dir / model_name / "latest.json"
        with open(latest_file, "w") as f:
            json.dump(model_version.to_dict(), f, indent=2)

        self.current_version = model_version
        return model_version

    def load_model(self, model_name: str, version: str = None) -> Optional[Any]:
        """Load a model from disk."""
        if version is None:
            version = self._get_latest_version(model_name)
            if version is None:
                return None

        model_path = self.model_dir / model_name / f"v{version}" / "model.json"
        if not model_path.exists():
            return None

        with open(model_path, "r") as f:
            model_data = json.load(f)

        self._models[f"{model_name}:{version}"] = model_data
        return model_data

    def list_versions(self, model_name: str) -> list[ModelVersion]:
        """List all versions of a model."""
        model_dir = self.model_dir / model_name
        if not model_dir.exists():
            return []

        versions = []
        for version_dir in sorted(model_dir.iterdir()):
            if version_dir.is_dir() and version_dir.name.startswith("v"):
                meta_file = version_dir / "version.json"
                if meta_file.exists():
                    with open(meta_file, "r") as f:
                        versions.append(ModelVersion.from_dict(json.load(f)))

        return versions

    def delete_version(self, model_name: str, version: str) -> bool:
        """Delete a specific model version."""
        model_path = self.model_dir / model_name / f"v{version}"
        if model_path.exists():
            import shutil
            shutil.rmtree(model_path)
            return True
        return False

    def _next_version(self, model_name: str) -> str:
        """Get the next version number."""
        versions = self.list_versions(model_name)
        if not versions:
            return "1.0.0"

        latest = versions[-1].version
        parts = latest.split(".")
        parts[-1] = str(int(parts[-1]) + 1)
        return ".".join(parts)

    def _get_latest_version(self, model_name: str) -> Optional[str]:
        """Get the latest version number."""
        latest_file = self.model_dir / model_name / "latest.json"
        if latest_file.exists():
            with open(latest_file, "r") as f:
                data = json.load(f)
                return data.get("version")
        return None


class TypeScriptBridge:
    """Bridge for Python ↔ TypeScript communication via HTTP or stdio."""

    def __init__(self, port: int = 8765):
        self.port = port
        self.classifier = None
        self.model_manager = ModelManager()

    def start_http_server(self):
        """Start an HTTP server for TypeScript to communicate with."""
        from http.server import HTTPServer, BaseHTTPRequestHandler
        import threading

        bridge = self

        class Handler(BaseHTTPRequestHandler):
            def do_POST(self):
                content_length = int(self.headers.get("Content-Length", 0))
                body = self.rfile.read(content_length)
                request = json.loads(body)

                response = bridge.handle_request(request)

                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps(response).encode())

            def log_message(self, format, *args):
                pass  # Suppress logging

        server = HTTPServer(("localhost", self.port), Handler)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        print(f"TPT AccessFix ML server running on http://localhost:{self.port}")
        return server

    def handle_request(self, request: dict) -> dict:
        """Handle a request from TypeScript."""
        action = request.get("action")

        if action == "suggest_alt_text":
            from remediation_classifier import AccessibilityPatternClassifier
            classifier = AccessibilityPatternClassifier()
            return classifier.suggest_alt_text(request.get("context", {}))

        elif action == "suggest_aria_role":
            from remediation_classifier import AccessibilityPatternClassifier
            classifier = AccessibilityPatternClassifier()
            return classifier.suggest_aria_role(request.get("element", {})) or {}

        elif action == "suggest_colors":
            from remediation_classifier import AccessibilityPatternClassifier
            classifier = AccessibilityPatternClassifier()
            fg = request.get("foreground", "#000000")
            bg = request.get("background", "#ffffff")
            return classifier.suggest_colors(fg, bg) or {}

        elif action == "analyze_image":
            from image_analyzer import ImageAnalyzer
            analyzer = ImageAnalyzer()
            return analyzer.analyze_image(request.get("path", ""))

        elif action == "suggest_palette":
            from image_analyzer import ColorPaletteAnalyzer
            analyzer = ColorPaletteAnalyzer()
            return analyzer.suggest_accessible_palette(request.get("colors", {}))

        elif action == "save_model":
            model_name = request.get("model_name")
            model_data = request.get("model_data")
            version = request.get("version")
            mv = self.model_manager.save_model(model_name, model_data, version)
            return mv.to_dict()

        elif action == "load_model":
            model_name = request.get("model_name")
            version = request.get("version")
            data = self.model_manager.load_model(model_name, version)
            return {"data": data}

        elif action == "list_models":
            model_name = request.get("model_name")
            versions = self.model_manager.list_versions(model_name)
            return {"versions": [v.to_dict() for v in versions]}

        elif action == "health":
            return {"status": "ok", "version": "0.1.0"}

        return {"error": f"Unknown action: {action}"}


def start_stdio_bridge():
    """Start a stdio-based bridge for communication with TypeScript."""
    bridge = TypeScriptBridge()

    for line in iter(input, ""):
        try:
            request = json.loads(line)
            response = bridge.handle_request(request)
            print(json.dumps(response))
        except json.JSONDecodeError:
            print(json.dumps({"error": "Invalid JSON"}))
        except Exception as e:
            print(json.dumps({"error": str(e)}))


if __name__ == "__main__":
    import sys

    if len(sys.argv) > 1 and sys.argv[1] == "server":
        bridge = TypeScriptBridge()
        server = bridge.start_http_server()
        try:
            import time
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            server.shutdown()
    elif len(sys.argv) > 1 and sys.argv[1] == "stdio":
        start_stdio_bridge()
    else:
        print("Usage: python model_manager.py [server|stdio]")
        print("  server - Start HTTP server on port 8765")
        print("  stdio  - Start stdio bridge for process communication")
