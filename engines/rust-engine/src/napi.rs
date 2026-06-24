//! NAPI bindings for TPT AccessFix Rust engine
//! Provides Node.js bindings for the fast accessibility audit engine.

use napi_derive::napi;
use serde::{Deserialize, Serialize};

/// A single accessibility violation found during audit
#[napi(object)]
#[derive(Debug, Serialize, Deserialize)]
pub struct Violation {
    pub rule_id: String,
    pub description: String,
    pub severity: String,
    pub file: String,
    pub line: u32,
    pub column: u32,
    pub snippet: String,
}

/// Result of an accessibility audit
#[napi(object)]
#[derive(Debug, Serialize, Deserialize)]
pub struct AuditResult {
    pub violations: Vec<Violation>,
    pub file_count: u32,
    pub total_lines: u32,
    pub duration_ms: u64,
}

/// Fast accessibility audit engine
#[napi]
pub struct RustEngine {
    inner: crate::RustEngine,
}

#[napi]
impl RustEngine {
    /// Create a new Rust engine instance
    #[napi(constructor)]
    pub fn new() -> Self {
        Self {
            inner: crate::RustEngine::new(),
        }
    }

    /// Audit a list of files and return violations
    #[napi]
    pub fn audit_files(&self, files: Vec<String>) -> AuditResult {
        let result = self.inner.audit_files(&files);
        AuditResult {
            violations: result.violations.into_iter().map(|v| Violation {
                rule_id: v.rule_id,
                description: v.description,
                severity: v.severity,
                file: v.file,
                line: v.line as u32,
                column: v.column as u32,
                snippet: v.snippet,
            }).collect(),
            file_count: result.file_count as u32,
            total_lines: result.total_lines as u32,
            duration_ms: result.duration_ms,
        }
    }

    /// Audit a single file content string
    #[napi]
    pub fn audit_content(&self, content: String, file: String) -> Vec<Violation> {
        let processor = crate::StreamingProcessor::new(10);
        processor.process_content(&content, &file)
            .into_iter()
            .map(|v| Violation {
                rule_id: v.rule_id,
                description: v.description,
                severity: v.severity,
                file: v.file,
                line: v.line as u32,
                column: v.column as u32,
                snippet: v.snippet,
            })
            .collect()
    }

    /// Get list of available rules
    #[napi]
    pub fn get_rules(&self) -> Vec<String> {
        vec![
            "alt-text".into(),
            "form-labels".into(),
            "language-attribute".into(),
            "heading-hierarchy".into(),
            "aria-roles".into(),
            "keyboard-support".into(),
            "color-contrast".into(),
            "skip-navigation".into(),
            "semantic-html".into(),
            "focus-indicator".into(),
        ]
    }
}

/// HTML tokenizer for streaming processing
#[napi]
pub struct HtmlTokenizer {
    inner: crate::HtmlTokenizer,
}

#[napi]
impl HtmlTokenizer {
    /// Create a new HTML tokenizer
    #[napi(constructor)]
    pub fn new(content: String) -> Self {
        Self {
            inner: crate::HtmlTokenizer::new(&content),
        }
    }

    /// Tokenize the HTML content
    #[napi]
    pub fn tokenize(&mut self) -> Vec<String> {
        let tokens = self.inner.tokenize();
        tokens.into_iter().map(|t| format!("{:?}", t)).collect()
    }
}

/// Streaming processor with configurable depth
#[napi]
pub struct StreamingProcessor {
    inner: crate::StreamingProcessor,
}

#[napi]
impl StreamingProcessor {
    /// Create a new streaming processor
    #[napi(constructor)]
    pub fn new(max_depth: u32) -> Self {
        Self {
            inner: crate::StreamingProcessor::new(max_depth as usize),
        }
    }

    /// Process a file and return violations
    #[napi]
    pub fn process_file(&self, path: String) -> Vec<Violation> {
        self.inner.process_file(&path)
            .into_iter()
            .map(|v| Violation {
                rule_id: v.rule_id,
                description: v.description,
                severity: v.severity,
                file: v.file,
                line: v.line as u32,
                column: v.column as u32,
                snippet: v.snippet,
            })
            .collect()
    }

    /// Process content string and return violations
    #[napi]
    pub fn process_content(&self, content: String, file: String) -> Vec<Violation> {
        self.inner.process_content(&content, &file)
            .into_iter()
            .map(|v| Violation {
                rule_id: v.rule_id,
                description: v.description,
                severity: v.severity,
                file: v.file,
                line: v.line as u32,
                column: v.column as u32,
                snippet: v.snippet,
            })
            .collect()
    }
}
