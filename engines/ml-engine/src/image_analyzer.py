"""
TPT AccessFix - Image Analysis for Accessibility
Uses computer vision to analyze images and generate descriptive alt text.
"""

import json
from typing import Optional

# Image classification labels (subset of ImageNet)
IMAGE_LABELS = [
    "person", "animal", "plant", "building", "vehicle", "food",
    "furniture", "electronics", "clothing", "landscape", "abstract",
    "icon", "logo", "chart", "screenshot", "photo", "illustration",
]


class ImageAnalyzer:
    """Analyzes images to generate accessible descriptions."""

    def __init__(self):
        self._model = None

    def analyze_image(self, image_path: str) -> dict:
        """
        Analyze an image and return accessibility information.
        In production, this would use a pre-trained CV model.
        """
        # Placeholder for actual ML inference
        # In production:
        # from transformers import pipeline
        # classifier = pipeline("image-classification", model="google/vit-base-patch16-224")
        # result = classifier(image_path)

        return {
            "path": image_path,
            "is_decorative": False,
            "description": "",
            "confidence": 0.0,
            "suggested_alt": "",
            "content_type": "unknown",
        }

    def generate_alt_text(self, image_context: dict) -> dict:
        """
        Generate alt text based on image context and surrounding content.
        Uses heuristics and would use ML models in production.
        """
        context = image_context.get("context", {})
        class_name = context.get("class", "").lower()
        src = context.get("src", "").lower()
        nearby_text = context.get("nearbyText", "")
        parent_text = context.get("parentText", "")

        # Determine if image is decorative
        if any(kw in class_name for kw in ["decorative", "bg", "background", "pattern"]):
            return {
                "alt": "",
                "is_decorative": True,
                "confidence": "high",
                "reasoning": "Image appears to be decorative based on class name",
            }

        # Extract meaningful info from filename
        filename = src.split("/")[-1].split("?")[0] if src else ""
        filename_clean = filename.replace("-", " ").replace("_", " ").replace(".", " ")

        # Use nearby text as primary source
        if nearby_text:
            return {
                "alt": nearby_text[:125],
                "is_decorative": False,
                "confidence": "high",
                "reasoning": "Using nearby text as alt text description",
            }

        # Use parent text as secondary source
        if parent_text:
            return {
                "alt": parent_text[:125],
                "is_decorative": False,
                "confidence": "medium",
                "reasoning": "Using parent element text as alt text",
            }

        # Use filename as last resort
        if filename_clean and len(filename_clean) > 3:
            return {
                "alt": filename_clean.title()[:125],
                "is_decorative": False,
                "confidence": "low",
                "reasoning": "Generated from filename (may need manual review)",
            }

        return {
            "alt": "",
            "is_decorative": True,
            "confidence": "medium",
            "reasoning": "No context available; marking as decorative",
        }


class ColorPaletteAnalyzer:
    """Analyzes color palettes for accessibility compliance."""

    def __init__(self):
        self.accessible_palettes = self._load_palettes()

    def _load_palettes(self) -> list[dict]:
        return [
            {
                "name": "High Contrast Light",
                "background": "#ffffff",
                "text": "#000000",
                "primary": "#0055b3",
                "ratio": 21.0,
            },
            {
                "name": "High Contrast Dark",
                "background": "#1a1a1a",
                "text": "#ffffff",
                "primary": "#4da6ff",
                "ratio": 16.75,
            },
            {
                "name": "WCAG AA Compliant Blue",
                "background": "#ffffff",
                "text": "#333333",
                "primary": "#0066cc",
                "ratio": 12.63,
            },
            {
                "name": "Accessible Teal",
                "background": "#ffffff",
                "text": "#2d2d2d",
                "primary": "#00796b",
                "ratio": 8.59,
            },
        ]

    def suggest_accessible_palette(self, current_colors: dict) -> dict:
        """Suggest an accessible color palette based on current colors."""
        fg = current_colors.get("foreground", "#000000")
        bg = current_colors.get("background", "#ffffff")

        fg_rgb = self._hex_to_rgb(fg)
        bg_rgb = self._hex_to_rgb(bg)

        if not fg_rgb or not bg_rgb:
            return {"error": "Invalid color format"}

        ratio = self._calculate_contrast_ratio(fg_rgb, bg_rgb)

        if ratio >= 4.5:
            return {
                "current_ratio": round(ratio, 2),
                "passes_aa": True,
                "passes_aaa": ratio >= 7,
                "suggestion": "Current colors meet accessibility standards",
            }

        # Find best matching accessible palette
        best_palette = min(
            self.accessible_palettes,
            key=lambda p: abs(p["ratio"] - 7),  # Target AAA
        )

        return {
            "current_ratio": round(ratio, 2),
            "passes_aa": False,
            "passes_aaa": False,
            "suggestion": f"Use '{best_palette['name']}' palette for better contrast",
            "suggested_colors": {
                "background": best_palette["background"],
                "text": best_palette["text"],
                "primary": best_palette["primary"],
            },
        }

    def _hex_to_rgb(self, hex_color: str) -> Optional[tuple[int, int, int]]:
        hex_color = hex_color.lstrip("#")
        if len(hex_color) == 3:
            hex_color = "".join(c * 2 for c in hex_color)
        try:
            return tuple(int(hex_color[i : i + 2], 16) for i in (0, 2, 4))
        except ValueError:
            return None

    def _calculate_contrast_ratio(self, rgb1: tuple, rgb2: tuple) -> float:
        l1 = self._relative_luminance(*rgb1)
        l2 = self._relative_luminance(*rgb2)
        lighter = max(l1, l2)
        darker = min(l1, l2)
        return (lighter + 0.05) / (darker + 0.05)

    def _relative_luminance(self, r: int, g: int, b: int) -> float:
        def linearize(c: int) -> float:
            s = c / 255
            return s / 12.92 if s <= 0.03928 else ((s + 0.055) / 1.055) ** 2.4

        return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b)


class HeadingAnalyzer:
    """Analyzes heading structure for accessibility."""

    def analyze_headings(self, headings: list[dict]) -> list[dict]:
        """
        Analyze heading hierarchy and return violations.
        Each heading should have: { level: int, text: str, line: int }
        """
        violations = []
        prev_level = 0

        for i, heading in enumerate(headings):
            level = heading.get("level", 0)

            # Check for skipped levels
            if prev_level > 0 and level > prev_level + 1:
                violations.append({
                    "type": "skipped_level",
                    "severity": "warning",
                    "message": f"Heading level skipped from h{prev_level} to h{level}",
                    "heading": heading.get("text", ""),
                    "line": heading.get("line", 0),
                    "suggestion": f"Use h{prev_level + 1} instead",
                })

            # Check for multiple h1s
            if level == 1 and i > 0:
                prev_h1 = next((h for h in headings[:i] if h.get("level") == 1), None)
                if prev_h1:
                    violations.append({
                        "type": "multiple_h1",
                        "severity": "warning",
                        "message": "Multiple h1 elements found",
                        "heading": heading.get("text", ""),
                        "line": heading.get("line", 0),
                        "suggestion": "Use only one h1 per page",
                    })

            prev_level = level

        return violations


class FormAnalyzer:
    """Analyzes form elements for accessibility."""

    def analyze_form(self, form_elements: list[dict]) -> list[dict]:
        """
        Analyze form elements and return violations.
        Each element should have: { type: str, id: str, name: str, label: str, line: int }
        """
        violations = []
        skip_types = {"hidden", "submit", "button", "reset", "image"}

        for element in form_elements:
            if element.get("type") in skip_types:
                continue

            has_label = bool(element.get("label"))
            has_aria_label = bool(element.get("ariaLabel"))
            has_aria_labelledby = bool(element.get("ariaLabelledby"))
            has_title = bool(element.get("title"))

            if not (has_label or has_aria_label or has_aria_labelledby or has_title):
                field_name = element.get("name") or element.get("id") or element.get("type", "input")
                violations.append({
                    "type": "missing_label",
                    "severity": "error",
                    "message": f"Form element '{field_name}' has no associated label",
                    "element": element,
                    "line": element.get("line", 0),
                    "suggestion": f"Add a <label for=\"{element.get('id', '')}\"> element",
                })

            # Check for placeholder-only labels
            if not has_label and element.get("placeholder"):
                violations.append({
                    "type": "placeholder_only",
                    "severity": "warning",
                    "message": f"Form element uses placeholder as label",
                    "element": element,
                    "line": element.get("line", 0),
                    "suggestion": "Add a visible label in addition to placeholder",
                })

        return violations


if __name__ == "__main__":
    # Test the analyzers
    palette_analyzer = ColorPaletteAnalyzer()
    result = palette_analyzer.suggest_accessible_palette({
        "foreground": "#999999",
        "background": "#ffffff",
    })
    print(json.dumps(result, indent=2))

    heading_analyzer = HeadingAnalyzer()
    result = heading_analyzer.analyze_headings([
        {"level": 1, "text": "Title", "line": 1},
        {"level": 3, "text": "Subtitle", "line": 5},
    ])
    print(json.dumps(result, indent=2))
