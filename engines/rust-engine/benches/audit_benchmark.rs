use criterion::{black_box, criterion_group, criterion_main, Criterion};
use tpt_accessfix_rust::{RustEngine, StreamingProcessor, HtmlTokenizer};
use tempfile::NamedTempFile;
use std::io::Write;

fn create_test_html(size: usize) -> String {
    let mut html = String::from("<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<title>Test</title>\n</head>\n<body>\n");

    for i in 0..size {
        html.push_str(&format!(
            "<div class=\"section-{}\">\n  <h{level}>Heading {i}</h{level}>\n  <img src=\"image{i}.jpg\">\n  <input type=\"text\" name=\"field{i}\">\n  <p>Content {i}</p>\n  <a href=\"/link{i}\">Link {i}</a>\n</div>\n",
            i = i,
            level = (i % 6) + 1,
        ));
    }

    html.push_str("</body>\n</html>");
    html
}

fn bench_audit_small(c: &mut Criterion) {
    let html = create_test_html(10);
    let engine = RustEngine::new();

    c.bench_function("audit_10_elements", |b| {
        b.iter(|| {
            let file = NamedTempFile::new().unwrap();
            write!(file, "{}", html).unwrap();
            engine.audit_files(black_box(&[file.path().to_str().unwrap().to_string()]))
        })
    });
}

fn bench_audit_medium(c: &mut Criterion) {
    let html = create_test_html(100);
    let engine = RustEngine::new();

    c.bench_function("audit_100_elements", |b| {
        b.iter(|| {
            let file = NamedTempFile::new().unwrap();
            write!(file, "{}", html).unwrap();
            engine.audit_files(black_box(&[file.path().to_str().unwrap().to_string()]))
        })
    });
}

fn bench_audit_large(c: &mut Criterion) {
    let html = create_test_html(1000);
    let engine = RustEngine::new();

    c.bench_function("audit_1000_elements", |b| {
        b.iter(|| {
            let file = NamedTempFile::new().unwrap();
            write!(file, "{}", html).unwrap();
            engine.audit_files(black_box(&[file.path().to_str().unwrap().to_string()]))
        })
    });
}

fn bench_tokenizer(c: &mut Criterion) {
    let html = create_test_html(100);

    c.bench_function("tokenize_100_elements", |b| {
        b.iter(|| {
            let mut tokenizer = HtmlTokenizer::new(black_box(&html));
            tokenizer.tokenize()
        })
    });
}

fn bench_streaming(c: &mut Criterion) {
    let html = create_test_html(100);
    let processor = StreamingProcessor::new(10);

    c.bench_function("streaming_100_elements", |b| {
        b.iter(|| {
            let mut count = 0;
            processor.process_streaming(black_box(&html), "test.html", |v| {
                count += v.len();
            });
            count
        })
    });
}

fn bench_parallel_files(c: &mut Criterion) {
    let html = create_test_html(50);
    let engine = RustEngine::new();

    c.bench_function("audit_10_files_parallel", |b| {
        b.iter(|| {
            let files: Vec<String> = (0..10)
                .map(|i| {
                    let file = NamedTempFile::new().unwrap();
                    write!(file, "{}", html).unwrap();
                    file.path().to_str().unwrap().to_string()
                })
                .collect();
            engine.audit_files(black_box(&files))
        })
    });
}

criterion_group!(
    benches,
    bench_audit_small,
    bench_audit_medium,
    bench_audit_large,
    bench_tokenizer,
    bench_streaming,
    bench_parallel_files,
);

criterion_main!(benches);
