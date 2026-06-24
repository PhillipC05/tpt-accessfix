use std::env;
use std::fs;
use tpt_accessfix_rust::RustEngine;
use walkdir::WalkDir;

fn main() {
    let args: Vec<String> = env::args().collect();
    let target_dir = args.get(1).map(|s| s.as_str()).unwrap_or(".");

    let engine = RustEngine::new();

    // Collect files
    let mut files = Vec::new();
    for entry in WalkDir::new(target_dir)
        .into_iter()
        .filter_entry(|e| {
            !e.file_name()
                .to_str()
                .map(|s| s.starts_with('.') || s == "node_modules" || s == "dist")
                .unwrap_or(false)
        })
    {
        if let Ok(entry) = entry {
            if entry.file_type().is_file() {
                if let Some(ext) = entry.path().extension() {
                    match ext.to_str().unwrap_or("") {
                        "html" | "tsx" | "jsx" | "vue" | "svelte" | "ts" | "js" => {
                            files.push(entry.path().to_string_lossy().to_string());
                        }
                        _ => {}
                    }
                }
            }
        }
    }

    println!("TPT AccessFix Rust Engine");
    println!("Scanning {} files...\n", files.len());

    let result = engine.audit_files(&files);

    println!("Results:");
    println!("  Files scanned: {}", result.file_count);
    println!("  Total lines: {}", result.total_lines);
    println!("  Violations found: {}", result.violations.len());
    println!("  Duration: {}ms", result.duration_ms);

    if !result.violations.is_empty() {
        println!("\nViolations:");
        for v in &result.violations {
            println!("  [{}] {} - {}:{}", v.severity, v.rule_id, v.file, v.line);
            println!("    {}", v.description);
        }
    }

    // Output JSON if requested
    if args.contains(&"--json".to_string()) {
        let json = serde_json::to_string_pretty(&result).unwrap();
        println!("\n{}", json);
    }
}