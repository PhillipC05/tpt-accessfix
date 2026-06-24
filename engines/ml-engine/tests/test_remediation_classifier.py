"""
Tests for TPT AccessFix ML Engine - Remediation Classifier
Evaluates model accuracy and performance metrics.
"""

import json
import pytest
from remediation_classifier import AccessibilityPatternClassifier, process_batch


class TestAccessibilityPatternClassifier:
    """Test suite for the AccessibilityPatternClassifier."""

    def setup_method(self):
        """Set up test fixtures."""
        self.classifier = AccessibilityPatternClassifier()
        self.classifier.load_model()

    def test_alt_text_logo(self):
        """Test alt text suggestion for logo images."""
        result = self.classifier.suggest_alt_text({
            "class": "company-logo",
            "nearbyText": "Acme Corp"
        })
        assert result["image_type"] == "logo"
        assert "acme" in result["alt_text"].lower() or "corp" in result["alt_text"].lower()
        assert result["confidence"] in ["high", "medium", "low"]

    def test_alt_text_avatar(self):
        """Test alt text suggestion for avatar images."""
        result = self.classifier.suggest_alt_text({
            "class": "user-avatar",
            "nearbyText": "John Doe"
        })
        assert result["image_type"] == "avatar"
        assert "john" in result["alt_text"].lower() or "doe" in result["alt_text"].lower()

    def test_alt_text_icon(self):
        """Test alt text suggestion for icon images."""
        result = self.classifier.suggest_alt_text({
            "class": "nav-icon",
            "nearbyText": "Home"
        })
        assert result["image_type"] == "icon"
        assert "home" in result["alt_text"].lower()

    def test_alt_text_decorative(self):
        """Test alt text suggestion for decorative images."""
        result = self.classifier.suggest_alt_text({
            "class": "background-decoration"
        })
        assert result["image_type"] == "decorative"
        assert result["alt_text"] == ""

    def test_alt_text_screenshot(self):
        """Test alt text suggestion for screenshot images."""
        result = self.classifier.suggest_alt_text({
            "class": "app-screenshot",
            "nearbyText": "Dashboard"
        })
        assert result["image_type"] == "screenshot"
        assert "dashboard" in result["alt_text"].lower()

    def test_alt_text_chart(self):
        """Test alt text suggestion for chart images."""
        result = self.classifier.suggest_alt_text({
            "class": "data-chart",
            "nearbyText": "Sales by quarter"
        })
        assert result["image_type"] == "chart"
        assert "chart" in result["alt_text"].lower()

    def test_aria_role_button(self):
        """Test ARIA role suggestion for clickable divs."""
        result = self.classifier.suggest_aria_role({
            "tag": "div",
            "class": "clickable",
            "text": "Submit",
            "onclick": True
        })
        assert result is not None
        assert result["suggested_role"] == "button"
        assert result["confidence"] == "medium"

    def test_aria_role_navigation(self):
        """Test ARIA role suggestion for navigation elements."""
        result = self.classifier.suggest_aria_role({
            "tag": "div",
            "class": "main-nav",
            "text": ""
        })
        assert result is not None
        assert result["suggested_role"] == "navigation"
        assert result["confidence"] == "high"

    def test_aria_role_search(self):
        """Test ARIA role suggestion for search components."""
        result = self.classifier.suggest_aria_role({
            "tag": "div",
            "class": "search-container",
            "text": ""
        })
        assert result is not None
        assert result["suggested_role"] == "search"
        assert result["confidence"] == "high"

    def test_aria_role_dialog(self):
        """Test ARIA role suggestion for modal/dialog elements."""
        result = self.classifier.suggest_aria_role({
            "tag": "div",
            "class": "modal-overlay",
            "text": ""
        })
        assert result is not None
        assert result["suggested_role"] == "dialog"
        assert result["confidence"] == "medium"

    def test_aria_role_none(self):
        """Test ARIA role suggestion returns None for non-matching elements."""
        result = self.classifier.suggest_aria_role({
            "tag": "p",
            "class": "text-content",
            "text": "Hello world"
        })
        assert result is None

    def test_colors_high_contrast(self):
        """Test color suggestion for high contrast pairs."""
        result = self.classifier.suggest_colors("#000000", "#ffffff")
        assert result is not None
        assert result["passes"] is True
        assert result["ratio"] >= 4.5

    def test_colors_low_contrast(self):
        """Test color suggestion for low contrast pairs."""
        result = self.classifier.suggest_colors("#999999", "#ffffff")
        assert result is not None
        assert result["passes"] is False
        assert result["suggested_foreground"] is not None

    def test_colors_invalid_hex(self):
        """Test color suggestion with invalid hex values."""
        result = self.classifier.suggest_colors("invalid", "#ffffff")
        assert result is None

    def test_batch_processing(self):
        """Test batch processing of multiple elements."""
        elements = [
            {"id": "logo", "alt_suggestion": {"class": "logo", "nearbyText": "Acme"}},
            {"id": "nav", "role_suggestion": {"tag": "div", "class": "main-nav"}},
            {"id": "button", "role_suggestion": {"tag": "div", "class": "btn", "onclick": True}},
        ]
        results = process_batch(elements)
        assert len(results) == 3
        assert all("suggestions" in r for r in results)

    def test_confidence_levels(self):
        """Test that confidence levels are valid."""
        result = self.classifier.suggest_alt_text({
            "class": "logo",
            "nearbyText": "Company"
        })
        assert result["confidence"] in ["high", "medium", "low"]


class TestModelPerformance:
    """Performance and accuracy metrics for the ML model."""

    def setup_method(self):
        """Set up test fixtures."""
        self.classifier = AccessibilityPatternClassifier()
        self.classifier.load_model()

    def test_response_time(self):
        """Test that classification completes within acceptable time."""
        import time
        start = time.time()
        for _ in range(100):
            self.classifier.suggest_alt_text({"class": "logo", "nearbyText": "Test"})
        elapsed = time.time() - start
        assert elapsed < 1.0, f"100 classifications took {elapsed:.2f}s"

    def test_consistency(self):
        """Test that same input produces consistent output."""
        input_data = {"class": "company-logo", "nearbyText": "Acme Corp"}
        results = [self.classifier.suggest_alt_text(input_data) for _ in range(10)]
        assert all(r["alt_text"] == results[0]["alt_text"] for r in results)

    def test_coverage(self):
        """Test that all image types are covered."""
        test_cases = [
            {"class": "logo", "expected_type": "logo"},
            {"class": "avatar", "expected_type": "avatar"},
            {"class": "icon", "expected_type": "icon"},
            {"class": "screenshot", "expected_type": "screenshot"},
            {"class": "chart", "expected_type": "chart"},
            {"class": "product", "expected_type": "product"},
            {"class": "random-class", "expected_type": "decorative"},
        ]
        for case in test_cases:
            result = self.classifier.suggest_alt_text(case)
            assert result["image_type"] == case["expected_type"]


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
