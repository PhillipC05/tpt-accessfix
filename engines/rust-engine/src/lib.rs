use rayon::prelude::*;
use regex::Regex;
use serde::{Deserialize, Serialize};

#[cfg(feature = "napi")]
mod napi;

#[derive(Debug, Serialize, Deserialize)]
pub struct Violation {
    pub rule_id: String,
    pub description: String,
    pub severity: String,
    pub file: String,
    pub line: usize,
    pub column: usize,
    pub snippet: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct AuditResult {
    pub violations: Vec<Violation>,
    pub file_count: usize,
    pub total_lines: usize,
    pub duration_ms: u64,
}

/// Fast accessibility audit engine implemented in Rust.
/// Handles parallel file scanning and regex-heavy rule evaluation.
pub struct RustEngine {
    rules: Vec<Box<dyn Rule + Send + Sync>>,
}

pub trait Rule: Send + Sync {
    fn id(&self) -> &str;
    fn check(&self, content: &str, file: &str) -> Vec<Violation>;
}

impl RustEngine {
    pub fn new() -> Self {
        let rules: Vec<Box<dyn Rule + Send + Sync>> = vec![
            Box::new(AltTextRule),
            Box::new(FormLabelRule),
            Box::new(LangAttributeRule),
            Box::new(HeadingHierarchyRule),
            Box::new(AriaRoleRule),
            Box::new(KeyboardSupportRule),
            Box::new(ColorContrastRule),
            Box::new(SkipNavigationRule),
            Box::new(SemanticHtmlRule),
            Box::new(FocusIndicatorRule),
        ];
        RustEngine { rules }
    }

    pub fn audit_files(&self, files: &[String]) -> AuditResult {
        let start = std::time::Instant::now();

        let results: Vec<(Vec<Violation>, usize)> = files
            .par_iter()
            .map(|file| {
                let content = std::fs::read_to_string(file).unwrap_or_default();
                let line_count = content.lines().count();
                let violations: Vec<Violation> = self.rules
                    .par_iter()
                    .flat_map(|rule| rule.check(&content, file))
                    .collect();
                (violations, line_count)
            })
            .collect();

        let mut total_lines = 0;
        let mut all_violations = Vec::new();
        for (violations, lines) in results {
            all_violations.extend(violations);
            total_lines += lines;
        }

        AuditResult {
            violations: all_violations,
            file_count: files.len(),
            total_lines,
            duration_ms: start.elapsed().as_millis() as u64,
        }
    }
}

impl Default for RustEngine {
    fn default() -> Self {
        Self::new()
    }
}

struct AltTextRule;
impl Rule for AltTextRule {
    fn id(&self) -> &str {
        "alt-text"
    }

    fn check(&self, content: &str, file: &str) -> Vec<Violation> {
        let img_re = Regex::new(r"<img\b[^>]*>").unwrap();
        let alt_re = Regex::new(r#"alt\s*=\s*["']"#).unwrap();
        let aria_re = Regex::new(r#"aria-label\s*=\s*["']"#).unwrap();
        let role_re = Regex::new(r#"role\s*=\s*["']presentation["']"#).unwrap();

        img_re.find_iter(content)
            .filter(|m| {
                let tag = m.as_str();
                !alt_re.is_match(tag) && !aria_re.is_match(tag) && !role_re.is_match(tag)
            })
            .map(|m| {
                let line = content[..m.start()].lines().count();
                Violation {
                    rule_id: "alt-text".into(),
                    description: "Image missing alt attribute".into(),
                    severity: "critical".into(),
                    file: file.into(),
                    line: line + 1,
                    column: 1,
                    snippet: m.as_str().chars().take(100).collect(),
                }
            })
            .collect()
    }
}

struct FormLabelRule;
impl Rule for FormLabelRule {
    fn id(&self) -> &str {
        "form-labels"
    }

    fn check(&self, content: &str, file: &str) -> Vec<Violation> {
        let input_re = Regex::new(r"<input\b[^>]*>").unwrap();
        let type_re = Regex::new(r#"type\s*=\s*["']([^"']*)["']"#).unwrap();
        let aria_re = Regex::new(r#"aria-label\s*=\s*["']"#).unwrap();
        let aria_labelled_re = Regex::new(r#"aria-labelledby\s*=\s*["']"#).unwrap();
        let mut violations = Vec::new();

        for cap in input_re.find_iter(content) {
            let input_tag = cap.as_str();
            let input_type = type_re.captures(input_tag)
                .and_then(|c| c.get(1))
                .map(|m| m.as_str())
                .unwrap_or("text");

            // Skip hidden, submit, button, reset types
            if ["hidden", "submit", "button", "reset"].contains(&input_type) {
                continue;
            }

            let has_aria = aria_re.is_match(input_tag) || aria_labelled_re.is_match(input_tag);

            if !has_aria {
                if let Some(id_cap) = Regex::new(r#"id\s*=\s*["']([^"']*)["']"#).unwrap().captures(input_tag) {
                    let id = &id_cap[1];
                    let label_re = Regex::new(&format!(r#"<label[^>]*for\s*=\s*["']{}["']"#, regex::escape(id))).unwrap();
                    if label_re.is_match(content) {
                        continue;
                    }
                }

                let line = content[..cap.start()].lines().count();
                violations.push(Violation {
                    rule_id: "form-labels".into(),
                    description: "Form input missing label".into(),
                    severity: "critical".into(),
                    file: file.into(),
                    line: line + 1,
                    column: 1,
                    snippet: input_tag.chars().take(100).collect(),
                });
            }
        }

        violations
    }
}

struct LangAttributeRule;
impl Rule for LangAttributeRule {
    fn id(&self) -> &str {
        "language-attribute"
    }

    fn check(&self, content: &str, file: &str) -> Vec<Violation> {
        let html_re = Regex::new(r"<html\b[^>]*>").unwrap();
        let lang_re = Regex::new(r#"lang\s*=\s*["']"#).unwrap();

        if let Some(m) = html_re.find(content) {
            let tag = m.as_str();
            if !lang_re.is_match(tag) {
                let line = content[..m.start()].lines().count();
                return vec![Violation {
                    rule_id: "language-attribute".into(),
                    description: "HTML element missing lang attribute".into(),
                    severity: "critical".into(),
                    file: file.into(),
                    line: line + 1,
                    column: 1,
                    snippet: tag.chars().take(100).collect(),
                }];
            }
        }

        vec![]
    }
}

struct HeadingHierarchyRule;
impl Rule for HeadingHierarchyRule {
    fn id(&self) -> &str {
        "heading-hierarchy"
    }

    fn check(&self, content: &str, file: &str) -> Vec<Violation> {
        let re = Regex::new(r"<h([1-6])\b").unwrap();
        let headings: Vec<(usize, usize)> = re
            .find_iter(content)
            .map(|m| {
                let level = m.as_str().chars().nth(2).unwrap().to_digit(10).unwrap() as usize;
                let line = content[..m.start()].lines().count();
                (level, line)
            })
            .collect();

        let mut violations = Vec::new();
        let mut expected = 1usize;

        for (level, line) in &headings {
            if *level > expected + 1 {
                violations.push(Violation {
                    rule_id: "heading-hierarchy".into(),
                    description: format!("Skipped heading level from h{} to h{}", expected, level),
                    severity: "moderate".into(),
                    file: file.into(),
                    line: line + 1,
                    column: 1,
                    snippet: format!("<h{}>", level),
                });
            }
            expected = *level;
        }

        violations
    }
}

struct AriaRoleRule;
impl Rule for AriaRoleRule {
    fn id(&self) -> &str {
        "aria-roles"
    }

    fn check(&self, content: &str, file: &str) -> Vec<Violation> {
        let re = Regex::new(r"<(div|span|p)\b([^>]*onclick[^>]*)>").unwrap();
        let role_re = Regex::new(r#"(?:role|aria-role)\s*=\s*["'][^"']+["']"#).unwrap();
        let mut violations = Vec::new();

        for cap in re.find_iter(content) {
            let tag = cap.as_str();
            if !role_re.is_match(tag) {
                let line = content[..cap.start()].lines().count();
                violations.push(Violation {
                    rule_id: "aria-roles".into(),
                    description: "Interactive element missing ARIA role".into(),
                    severity: "serious".into(),
                    file: file.into(),
                    line: line + 1,
                    column: 1,
                    snippet: tag.chars().take(100).collect(),
                });
            }
        }

        violations
    }
}

struct KeyboardSupportRule;
impl Rule for KeyboardSupportRule {
    fn id(&self) -> &str {
        "keyboard-support"
    }

    fn check(&self, content: &str, file: &str) -> Vec<Violation> {
        let click_re = Regex::new(r"onClick\s*=\s*\{[^}]+\}").unwrap();
        let key_re = Regex::new(r"onKeyDown|onKeyUp|onKeyPress").unwrap();
        let mut violations = Vec::new();

        for cap in click_re.find_iter(content) {
            let after = &content[cap.end()..];
            let in_range = after.chars().take(200).collect::<String>();
            if !key_re.is_match(&in_range) {
                let line = content[..cap.start()].lines().count();
                violations.push(Violation {
                    rule_id: "keyboard-support".into(),
                    description: "Click handler without keyboard support".into(),
                    severity: "serious".into(),
                    file: file.into(),
                    line: line + 1,
                    column: 1,
                    snippet: cap.as_str().chars().take(100).collect(),
                });
            }
        }

        violations
    }
}

struct ColorContrastRule;
impl Rule for ColorContrastRule {
    fn id(&self) -> &str {
        "color-contrast"
    }

    fn check(&self, content: &str, file: &str) -> Vec<Violation> {
        let color_re = Regex::new(r"color\s*:\s*(#[0-9a-fA-F]{3,8})").unwrap();
        let bg_re = Regex::new(r"background(?:-color)?\s*:\s*(#[0-9a-fA-F]{3,8})").unwrap();
        let mut violations = Vec::new();

        for color_cap in color_re.captures_iter(content) {
            let line_start = content[..color_cap.get(0).unwrap().start()].rfind('\n').map_or(0, |i| i + 1);
            let line_end = content[color_cap.get(0).unwrap().start()..].find('\n').map_or(content.len(), |i| color_cap.get(0).unwrap().start() + i);
            let line = &content[line_start..line_end];

            if let Some(bg_cap) = bg_re.captures(line) {
                let fg_hex = color_cap.get(1).map_or("", |m| m.as_str());
                let bg_hex = bg_cap.get(1).map_or("", |m| m.as_str());

                if let (Some(fg), Some(bg)) = (hex_to_rgb(fg_hex), hex_to_rgb(bg_hex)) {
                    let ratio = contrast_ratio(fg, bg);
                    if ratio < 4.5 {
                        let line_num = content[..color_cap.get(0).unwrap().start()].lines().count();
                        violations.push(Violation {
                            rule_id: "color-contrast".into(),
                            description: format!("Insufficient contrast ratio: {:.2}:1", ratio),
                            severity: "serious".into(),
                            file: file.into(),
                            line: line_num + 1,
                            column: 1,
                            snippet: line.chars().take(100).collect(),
                        });
                    }
                }
            }
        }

        violations
    }
}

struct SkipNavigationRule;
impl Rule for SkipNavigationRule {
    fn id(&self) -> &str {
        "skip-navigation"
    }

    fn check(&self, content: &str, file: &str) -> Vec<Violation> {
        let has_main = Regex::new(r#"<main\b|role\s*=\s*['\"]main['\"]"#).unwrap().is_match(content);
        let has_skip = Regex::new(r"skip\s*(?:to|over|navigation|content|main)").unwrap().is_match(content);

        if has_main && !has_skip {
            vec![Violation {
                rule_id: "skip-navigation".into(),
                description: "Missing skip navigation link".into(),
                severity: "serious".into(),
                file: file.into(),
                line: 1,
                column: 1,
                snippet: String::new(),
            }]
        } else {
            vec![]
        }
    }
}

struct SemanticHtmlRule;
impl Rule for SemanticHtmlRule {
    fn id(&self) -> &str {
        "semantic-html"
    }

    fn check(&self, content: &str, file: &str) -> Vec<Violation> {
        let div_re = Regex::new(r#"<div\b[^>]*class\s*=\s*['"]([^'"]*)['"]"#).unwrap();
        let patterns = [
            ("header", "header"), ("footer", "footer"), ("nav", "nav"),
            ("navigation", "nav"), ("main", "main"), ("sidebar", "aside"),
            ("article", "article"),
        ];
        let mut violations = Vec::new();

        for cap in div_re.captures_iter(content) {
            if let Some(classes) = cap.get(1) {
                let classes_lower = classes.as_str().to_lowercase();
                for (pattern, tag) in &patterns {
                    if classes_lower.contains(pattern) {
                        let line = content[..cap.get(0).unwrap().start()].lines().count();
                        violations.push(Violation {
                            rule_id: "semantic-html".into(),
                            description: format!("Replace <div> with semantic <{}>", tag),
                            severity: "moderate".into(),
                            file: file.into(),
                            line: line + 1,
                            column: 1,
                            snippet: cap.get(0).unwrap().as_str().chars().take(100).collect(),
                        });
                        break;
                    }
                }
            }
        }

        violations
    }
}

struct FocusIndicatorRule;
impl Rule for FocusIndicatorRule {
    fn id(&self) -> &str {
        "focus-indicator"
    }

    fn check(&self, content: &str, file: &str) -> Vec<Violation> {
        let outline_none_re = Regex::new(r"outline\s*:\s*(?:none|0)").unwrap();
        let focus_re = Regex::new(r":focus(?:-visible)?\s*\{").unwrap();

        if outline_none_re.is_match(content) && !focus_re.is_match(content) {
            let line = content.find("outline").map_or(0, |i| content[..i].lines().count());
            vec![Violation {
                rule_id: "focus-indicator".into(),
                description: "Focus outline removed without replacement".into(),
                severity: "serious".into(),
                file: file.into(),
                line: line + 1,
                column: 1,
                snippet: "outline: none".into(),
            }]
        } else {
            vec![]
        }
    }
}

fn hex_to_rgb(hex: &str) -> Option<(u8, u8, u8)> {
    let hex = hex.trim_start_matches('#');
    match hex.len() {
        3 => {
            let r = u8::from_str_radix(&hex[0..1], 16).ok()? * 17;
            let g = u8::from_str_radix(&hex[1..2], 16).ok()? * 17;
            let b = u8::from_str_radix(&hex[2..3], 16).ok()? * 17;
            Some((r, g, b))
        }
        6 => {
            let r = u8::from_str_radix(&hex[0..2], 16).ok()?;
            let g = u8::from_str_radix(&hex[2..4], 16).ok()?;
            let b = u8::from_str_radix(&hex[4..6], 16).ok()?;
            Some((r, g, b))
        }
        _ => None,
    }
}

fn relative_luminance(r: u8, g: u8, b: u8) -> f64 {
    let linearize = |c: u8| -> f64 {
        let s = c as f64 / 255.0;
        if s <= 0.03928 {
            s / 12.92
        } else {
            ((s + 0.055) / 1.055).powf(2.4)
        }
    };
    0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b)
}

fn contrast_ratio(fg: (u8, u8, u8), bg: (u8, u8, u8)) -> f64 {
    let l1 = relative_luminance(fg.0, fg.1, fg.2);
    let l2 = relative_luminance(bg.0, bg.1, bg.2);
    let lighter = l1.max(l2);
    let darker = l1.min(l2);
    (lighter + 0.05) / (darker + 0.05)
}

/// HTML Tokenizer for streaming processing
pub struct HtmlTokenizer {
    content: Vec<char>,
    pos: usize,
    line: usize,
    col: usize,
}

#[derive(Debug, Clone)]
pub enum Token {
    TagStart { name: String, attrs: Vec<(String, String)>, self_closing: bool, line: usize, col: usize },
    TagEnd { name: String, line: usize, col: usize },
    Text { content: String, line: usize, col: usize },
    Comment { content: String, line: usize, col: usize },
    Doctype { content: String, line: usize, col: usize },
}

impl HtmlTokenizer {
    pub fn new(content: &str) -> Self {
        HtmlTokenizer {
            content: content.chars().collect(),
            pos: 0,
            line: 1,
            col: 1,
        }
    }

    pub fn tokenize(&mut self) -> Vec<Token> {
        let mut tokens = Vec::new();

        while self.pos < self.content.len() {
            if self.content[self.pos] == '<' {
                if self.peek_ahead(1) == Some('!') {
                    if self.peek_ahead(2) == Some('-') && self.peek_ahead(3) == Some('-') {
                        tokens.push(self.read_comment());
                    } else {
                        tokens.push(self.read_doctype());
                    }
                } else if self.peek_ahead(1) == Some('/') {
                    tokens.push(self.read_tag_end());
                } else {
                    tokens.push(self.read_tag_start());
                }
            } else {
                tokens.push(self.read_text());
            }
        }

        tokens
    }

    fn peek_ahead(&self, offset: usize) -> Option<char> {
        self.content.get(self.pos + offset).copied()
    }

    fn advance(&mut self) -> Option<char> {
        let ch = self.content.get(self.pos).copied()?;
        self.pos += 1;
        if ch == '\n' {
            self.line += 1;
            self.col = 1;
        } else {
            self.col += 1;
        }
        Some(ch)
    }

    fn read_tag_start(&mut self) -> Token {
        let line = self.line;
        let col = self.col;
        self.advance(); // skip '<'

        let mut name = String::new();
        while let Some(ch) = self.peek_ahead(0) {
            if ch.is_alphanumeric() || ch == '-' {
                name.push(ch);
                self.advance();
            } else {
                break;
            }
        }

        let attrs = self.read_attributes();
        let self_closing = self.peek_ahead(0) == Some('/');

        if self_closing {
            self.advance(); // skip '/'
        }
        self.advance(); // skip '>'

        Token::TagStart { name: name.to_lowercase(), attrs, self_closing, line, col }
    }

    fn read_tag_end(&mut self) -> Token {
        let line = self.line;
        let col = self.col;
        self.advance(); // skip '<'
        self.advance(); // skip '/'

        let mut name = String::new();
        while let Some(ch) = self.peek_ahead(0) {
            if ch.is_alphanumeric() || ch == '-' {
                name.push(ch);
                self.advance();
            } else {
                break;
            }
        }

        while self.peek_ahead(0) == Some(' ') {
            self.advance();
        }
        self.advance(); // skip '>'

        Token::TagEnd { name: name.to_lowercase(), line, col }
    }

    fn read_attributes(&mut self) -> Vec<(String, String)> {
        let mut attrs = Vec::new();

        loop {
            while self.peek_ahead(0) == Some(' ') || self.peek_ahead(0) == Some('\n') {
                self.advance();
            }

            if self.peek_ahead(0) == Some('>') || self.peek_ahead(0) == Some('/') || self.peek_ahead(0).is_none() {
                break;
            }

            let mut name = String::new();
            while let Some(ch) = self.peek_ahead(0) {
                if ch.is_alphanumeric() || ch == '-' || ch == '_' || ch == ':' {
                    name.push(ch);
                    self.advance();
                } else {
                    break;
                }
            }

            if name.is_empty() {
                self.advance();
                continue;
            }

            while self.peek_ahead(0) == Some(' ') {
                self.advance();
            }

            if self.peek_ahead(0) == Some('=') {
                self.advance(); // skip '='
                while self.peek_ahead(0) == Some(' ') {
                    self.advance();
                }

                let quote = self.peek_ahead(0);
                if quote == Some('"') || quote == Some('\'') {
                    self.advance(); // skip quote
                    let mut value = String::new();
                    while let Some(ch) = self.peek_ahead(0) {
                        if ch == quote.unwrap() {
                            self.advance();
                            break;
                        }
                        value.push(ch);
                        self.advance();
                    }
                    attrs.push((name, value));
                } else {
                    let mut value = String::new();
                    while let Some(ch) = self.peek_ahead(0) {
                        if ch == ' ' || ch == '>' || ch == '/' || ch == '\n' {
                            break;
                        }
                        value.push(ch);
                        self.advance();
                    }
                    attrs.push((name, value));
                }
            } else {
                attrs.push((name, String::new()));
            }
        }

        attrs
    }

    fn read_text(&mut self) -> Token {
        let line = self.line;
        let col = self.col;
        let mut content = String::new();

        while let Some(ch) = self.peek_ahead(0) {
            if ch == '<' {
                break;
            }
            content.push(ch);
            self.advance();
        }

        Token::Text { content, line, col }
    }

    fn read_comment(&mut self) -> Token {
        let line = self.line;
        let col = self.col;
        self.advance(); // skip '<'
        self.advance(); // skip '!'
        self.advance(); // skip '-'
        self.advance(); // skip '-'

        let mut content = String::new();
        loop {
            if self.peek_ahead(0) == Some('-') && self.peek_ahead(1) == Some('-') && self.peek_ahead(2) == Some('>') {
                self.advance(); self.advance(); self.advance(); self.advance();
                break;
            }
            match self.advance() {
                Some(ch) => content.push(ch),
                None => break,
            }
        }

        Token::Comment { content, line, col }
    }

    fn read_doctype(&mut self) -> Token {
        let line = self.line;
        let col = self.col;
        let mut content = String::new();

        while let Some(ch) = self.peek_ahead(0) {
            if ch == '>' {
                self.advance();
                break;
            }
            content.push(ch);
            self.advance();
        }

        Token::Doctype { content, line, col }
    }
}

/// Streaming HTML processor with configurable depth limits
pub struct StreamingProcessor {
    max_depth: usize,
    rules: Vec<Box<dyn Rule + Send + Sync>>,
}

impl StreamingProcessor {
    pub fn new(max_depth: usize) -> Self {
        let rules: Vec<Box<dyn Rule + Send + Sync>> = vec![
            Box::new(AltTextRule),
            Box::new(FormLabelRule),
            Box::new(LangAttributeRule),
            Box::new(HeadingHierarchyRule),
            Box::new(AriaRoleRule),
            Box::new(KeyboardSupportRule),
            Box::new(ColorContrastRule),
            Box::new(SkipNavigationRule),
            Box::new(SemanticHtmlRule),
            Box::new(FocusIndicatorRule),
        ];
        StreamingProcessor { max_depth, rules }
    }

    pub fn process_file(&self, path: &str) -> Vec<Violation> {
        let content = match std::fs::read_to_string(path) {
            Ok(c) => c,
            Err(_) => return vec![],
        };

        self.process_content(&content, path)
    }

    pub fn process_content(&self, content: &str, file: &str) -> Vec<Violation> {
        self.rules.par_iter()
            .flat_map(|rule| rule.check(content, file))
            .collect()
    }

    pub fn process_streaming<F>(&self, content: &str, file: &str, mut callback: F)
    where
        F: FnMut(Vec<Violation>),
    {
        let chunk_size = 8192;
        let lines: Vec<&str> = content.split('\n').collect();
        let chunks: Vec<String> = lines.chunks(chunk_size)
            .map(|c| c.join("\n"))
            .collect();

        for chunk in chunks {
            let violations = self.process_content(&chunk, file);
            if !violations.is_empty() {
                callback(violations);
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_alt_text_rule() {
        let engine = RustEngine::new();
        let files = vec!["/tmp/test.html".to_string()];
        std::fs::write(&files[0], "<html><img src=\"test.jpg\"></html>").unwrap();
        let result = engine.audit_files(&files);
        assert!(result.violations.iter().any(|v| v.rule_id == "alt-text"));
        std::fs::remove_file(&files[0]).unwrap();
    }

    #[test]
    fn test_heading_rule() {
        let engine = RustEngine::new();
        let files = vec!["/tmp/test2.html".to_string()];
        std::fs::write(&files[0], "<html><h1>Title</h1><h3>Skip</h3></html>").unwrap();
        let result = engine.audit_files(&files);
        assert!(result.violations.iter().any(|v| v.rule_id == "heading-hierarchy"));
        std::fs::remove_file(&files[0]).unwrap();
    }

    #[test]
    fn test_color_contrast() {
        let fg = (153, 153, 153); // #999999
        let bg = (255, 255, 255); // #ffffff
        let ratio = contrast_ratio(fg, bg);
        assert!(ratio < 4.5, "Ratio {} should be less than 4.5", ratio);
    }

    #[test]
    fn test_hex_to_rgb() {
        assert_eq!(hex_to_rgb("ff0000"), Some((255, 0, 0)));
        assert_eq!(hex_to_rgb("#00ff00"), Some((0, 255, 0)));
        assert_eq!(hex_to_rgb("0000ff"), Some((0, 0, 255)));
        assert_eq!(hex_to_rgb("fff"), Some((255, 255, 255)));
        assert_eq!(hex_to_rgb("invalid"), None);
    }

    #[test]
    fn test_html_tokenizer() {
        let html = "<html><head><title>Test</title></head><body><p>Hello</p></body></html>";
        let mut tokenizer = HtmlTokenizer::new(html);
        let tokens = tokenizer.tokenize();

        assert!(!tokens.is_empty());
        assert!(tokens.iter().any(|t| matches!(t, Token::TagStart { name, .. } if name == "html")));
        assert!(tokens.iter().any(|t| matches!(t, Token::TagStart { name, .. } if name == "body")));
        assert!(tokens.iter().any(|t| matches!(t, Token::Text { content, .. } if content.contains("Hello"))));
    }

    #[test]
    fn test_html_tokenizer_attributes() {
        let html = r#"<img src="test.jpg" alt="Test" class="image">"#;
        let mut tokenizer = HtmlTokenizer::new(html);
        let tokens = tokenizer.tokenize();

        if let Some(Token::TagStart { name, attrs, .. }) = tokens.first() {
            assert_eq!(name, "img");
            assert!(attrs.iter().any(|(k, v)| k == "src" && v == "test.jpg"));
            assert!(attrs.iter().any(|(k, v)| k == "alt" && v == "Test"));
            assert!(attrs.iter().any(|(k, v)| k == "class" && v == "image"));
        } else {
            panic!("Expected TagStart");
        }
    }

    #[test]
    fn test_streaming_processor() {
        let processor = StreamingProcessor::new(10);
        let html = "<html><body><img src=\"test.jpg\"><p>Hello</p></body></html>";
        let violations = processor.process_content(html, "test.html");

        assert!(violations.iter().any(|v| v.rule_id == "alt-text"));
        assert!(violations.iter().any(|v| v.rule_id == "language-attribute"));
    }

    #[test]
    fn test_streaming_processor_callback() {
        let processor = StreamingProcessor::new(10);
        let html = "<html><body><img src=\"test.jpg\"></body></html>";
        let mut all_violations = Vec::new();

        processor.process_streaming(html, "test.html", |v| {
            all_violations.extend(v);
        });

        assert!(!all_violations.is_empty());
    }
}