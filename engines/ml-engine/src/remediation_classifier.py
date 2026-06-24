"""
TPT AccessFix - ML Engine for remediation pattern classification.
Uses computer vision and NLP to suggest accessible alternatives for UI components.

This module provides:
1. Image context analysis for alt text generation
2. ARIA role suggestion based on component visual patterns
3. Accessible color palette suggestion
"""

import json
import re
from typing import Any


class AccessibilityPatternClassifier:
    """Classifies UI patterns and suggests accessible alternatives."""

    def __init__(self):
        self.role_patterns = self._load_role_patterns()
        self.alt_text_templates = self._load_alt_text_templates()
        self._model_loaded = False

    def _load_role_patterns(self) -> dict:
        return {
            "button": {"keywords": ["click", "submit", "cancel", "save", "delete", "add", "btn", "button"]},
            "link": {"keywords": ["link", "href", "url", "goto", "navigate", "more", "read"]},
            "navigation": {"keywords": ["nav", "menu", "navbar", "sidebar", "tabs", "breadcrumb"]},
            "search": {"keywords": ["search", "find", "lookup", "query"]},
            "dialog": {"keywords": ["modal", "dialog", "popup", "overlay", "alert"]},
            "banner": {"keywords": ["header", "banner", "hero", "topbar"]},
            "contentinfo": {"keywords": ["footer", "bottom", "copyright"]},
            "main": {"keywords": ["main", "content", "primary", "article"]},
            "complementary": {"keywords": ["aside", "sidebar", "related", "extra"]},
            "form": {"keywords": ["form", "input", "field", "login", "signup", "register"]},
            "tablist": {"keywords": ["tab", "tabs", "tabpanel"]},
            "listbox": {"keywords": ["list", "dropdown", "select", "options"]},
            "progressbar": {"keywords": ["progress", "loading", "spinner", "loader"]},
            "tooltip": {"keywords": ["tooltip", "hint", "help", "info"]},
        }

    def _load_alt_text_templates(self) -> dict:
        return {
            "decorative": {"confidence": "high", "alt": ""},
            "icon": {"confidence": "high", "template": "{label} icon"},
            "logo": {"confidence": "medium", "template": "{company} logo"},
            "photo": {"confidence": "low", "template": "Photo of {subject}"},
            "illustration": {"confidence": "medium", "template": "Illustration of {subject}"},
            "screenshot": {"confidence": "low", "template": "Screenshot of {app}"},
            "avatar": {"confidence": "high", "template": "{name}'s avatar"},
            "chart": {"confidence": "low", "template": "Chart showing {data}"},
            "product": {"confidence": "high", "template": "{product} - {description}"},
        }

    def load_model(self):
        """Load the ML model (placeholder - would load PyTorch/transformers model)."""
        self._model_loaded = True

    def suggest_alt_text(self, element_context: dict) -> dict:
        """
        Suggest alt text based on element context.
        Uses heuristic matching (in production, would use CV model).
        """
        class_name = (element_context.get("class", "") or "").lower()
        nearby_text = (element_context.get("nearbyText", "") or "").lower()
        src = (element_context.get("src", "") or "").lower()

        # Determine image type
        if any(word in class_name for word in ["logo", "brand"]):
            img_type = "logo"
            subject = element_context.get("companyName", nearby_text or "company")
        elif any(word in class_name for word in ["avatar", "profile", "user"]):
            img_type = "avatar"
            subject = element_context.get("userName", nearby_text or "user")
        elif any(word in class_name for word in ["icon", "svg"]):
            img_type = "icon"
            subject = nearby_text or element_context.get("label", "decorative")
        elif any(word in class_name for word in ["screenshot", "screen"]):
            img_type = "screenshot"
            subject = nearby_text or "application"
        elif any(word in class_name for word in ["chart", "graph", "plot"]):
            img_type = "chart"
            subject = nearby_text or "data"
        elif any(word in class_name for word in ["product", "card"]):
            img_type = "product"
            subject = nearby_text or "item"
        else:
            img_type = "decorative"
            subject = ""

        template = self.alt_text_templates.get(img_type, self.alt_text_templates["decorative"])
        alt_text = template.get("template", "").replace("{", "").replace("}", "")

        if img_type != "decorative":
            if "{label}" in template.get("template", ""):
                alt_text = template["template"].format(label=subject.title())
            elif "{subject}" in template.get("template", ""):
                alt_text = template["template"].format(subject=subject.title())
            else:
                alt_text = template["template"].format(
                    company=subject,
                    name=subject,
                    app=subject,
                    data=subject,
                    product=subject,
                    description=subject,
                )

        return {
            "alt_text": alt_text,
            "confidence": template["confidence"],
            "image_type": img_type,
        }

    def suggest_aria_role(self, element: dict) -> dict:
        """
        Suggest an ARIA role based on element properties.
        Uses keyword matching against known UI patterns.
        """
        class_name = (element.get("class", "") or "").lower()
        tag = (element.get("tag", "") or "").lower()
        text = (element.get("text", "") or "").lower()
        onclick = element.get("onclick", False)

        # Check for interactive elements missing roles
        if onclick and tag in ["div", "span", "p", "a"]:
            return {
                "suggested_role": "button",
                "confidence": "medium",
                "reasoning": "Element has click handler but is not a native button",
                "required_attributes": [
                    {"name": "role", "value": "button"},
                    {"name": "tabindex", "value": "0"},
                    {"name": "aria-label", "value": element.get("text", "button")},
                ],
            }

        # Check for navigation patterns
        if any(kw in class_name for kw in self.role_patterns["navigation"]["keywords"]):
            return {
                "suggested_role": "navigation",
                "confidence": "high",
                "reasoning": f"Class '{class_name}' suggests navigation element",
                "required_attributes": [{"name": "aria-label", "value": "Main navigation"}],
            }

        # Check for search
        if any(kw in class_name for kw in self.role_patterns["search"]["keywords"]):
            return {
                "suggested_role": "search",
                "confidence": "high",
                "reasoning": "Element appears to be a search component",
                "required_attributes": [{"name": "role", "value": "search"}],
            }

        # Check for dialog/modal
        if any(kw in class_name for kw in self.role_patterns["dialog"]["keywords"]):
            return {
                "suggested_role": "dialog",
                "confidence": "medium",
                "reasoning": "Element appears to be a modal or dialog",
                "required_attributes": [
                    {"name": "role", "value": "dialog"},
                    {"name": "aria-modal", "value": "true"},
                ],
            }

        return None

    def suggest_colors(self, foreground: str, background: str) -> dict:
        """
        Suggest color improvements for better contrast.
        Uses WCAG contrast ratio calculations.
        """
        fg_rgb = self._hex_to_rgb(foreground)
        bg_rgb = self._hex_to_rgb(background)

        if not fg_rgb or not bg_rgb:
            return None

        fg_luminance = self._relative_luminance(*fg_rgb)
        bg_luminance = self._relative_luminance(*bg_rgb)

        lighter = max(fg_luminance, bg_luminance)
        darker = min(fg_luminance, bg_luminance)
        ratio = (lighter + 0.05) / (darker + 0.05)

        if ratio >= 4.5:
            return {
                "ratio": round(ratio, 2),
                "passes": True,
                "suggestion": "Current colors meet WCAG AA standards",
            }

        # Find accessible alternative by darkening/lightening
        if fg_luminance > bg_luminance:
            suggested_fg = self._darken_color(*fg_rgb, 0.8)
            suggested_bg = bg_rgb
        else:
            suggested_fg = fg_rgb
            suggested_bg = self._lighten_color(*bg_rgb, 0.8)

        return {
            "ratio": round(ratio, 2),
            "passes": False,
            "suggestion": "Increase contrast between foreground and background",
            "suggested_foreground": self._rgb_to_hex(*suggested_fg),
            "suggested_background": self._rgb_to_hex(*suggested_bg),
        }

    def _hex_to_rgb(self, hex_color: str) -> tuple | None:
        match = re.match(r"^#?([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$", hex_color.strip())
        if not match:
            return None
        hex_str = match.group(1)
        if len(hex_str) == 3:
            hex_str = "".join(c * 2 for c in hex_str)
        return tuple(int(hex_str[i : i + 2], 16) for i in (0, 2, 4))

    def _relative_luminance(self, r: int, g: int, b: int) -> float:
        def linearize(c: int) -> float:
            s = c / 255
            return s / 12.92 if s <= 0.03928 else ((s + 0.055) / 1.055) ** 2.4
        return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b)

    def _darken_color(self, r: int, g: int, b: int, factor: float) -> tuple:
        return tuple(int(c * factor) for c in (r, g, b))

    def _lighten_color(self, r: int, g: int, b: int, factor: float) -> tuple:
        return tuple(min(255, int(255 - (255 - c) * factor)) for c in (r, g, b))

    def _rgb_to_hex(self, r: int, g: int, b: int) -> str:
        return f"#{r:02x}{g:02x}{b:02x}"


def process_batch(elements: list[dict]) -> list[dict]:
    """Process a batch of elements through the ML pipeline."""
    classifier = AccessibilityPatternClassifier()
    results = []

    for element in elements:
        result = {"element": element.get("id", "unknown"), "suggestions": []}

        if "alt_suggestion" in element:
            result["suggestions"].append(classifier.suggest_alt_text(element))

        if "role_suggestion" in element:
            role = classifier.suggest_aria_role(element)
            if role:
                result["suggestions"].append(role)

        if "color_check" in element:
            colors = classifier.suggest_colors(
                element.get("foreground", "#000000"),
                element.get("background", "#ffffff"),
            )
            if colors:
                result["suggestions"].append(colors)

        results.append(result)

    return results


if __name__ == "__main__":
    # CLI entry point
    import sys

    if len(sys.argv) > 1 and sys.argv[1] == "test":
        classifier = AccessibilityPatternClassifier()
        result = classifier.suggest_alt_text({"class": "logo", "nearbyText": "Acme Corp"})
        print(json.dumps(result, indent=2))