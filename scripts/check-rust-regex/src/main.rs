//! Checks that every coach pattern compiles with Rust's regex crate and matches the same text as JavaScript.
//! Usage: cargo run --release -- ../../exports/native  (prints one line per pattern: index, then start-end of each match per example)
use regex::RegexBuilder;
use std::{env, fs};

fn main() {
    let dir = env::args().nth(1).unwrap_or_else(|| "../../exports/native".into());
    let patterns = fs::read_to_string(format!("{dir}/patterns.txt")).expect("patterns.txt");
    let examples: serde_json::Value = serde_json::from_str(&fs::read_to_string(format!("{dir}/examples.json")).expect("examples.json")).unwrap();
    let prompts: Vec<String> = examples["examples"].as_array().unwrap().iter().map(|e| e["prompt"].as_str().unwrap().to_string()).collect();
    let mut failed = 0;
    for (i, p) in patterns.lines().enumerate() {
        // JavaScript's \b, \w and \d are ASCII-only. Keep Unicode on (so . and [^...] stay on whole characters)
        // and make the word boundaries and classes ASCII, as in JavaScript.
        let src = format!(r"\b(?:{p})\b").replace(r"\b", r"(?-u:\b)").replace(r"\w", r"[0-9A-Za-z_]").replace(r"\d", r"[0-9]");
        match RegexBuilder::new(&src).case_insensitive(true).build() {
            Err(e) => { failed += 1; eprintln!("FAIL {i}: {p}\n  {e}"); println!("{i} ERR"); }
            Ok(re) => {
                let spans: Vec<String> = prompts.iter().map(|t| re.find_iter(t).filter(|m| !m.is_empty()).map(|m| format!("{}-{}", m.start(), m.end())).collect::<Vec<_>>().join(",")).collect();
                println!("{i} {}", spans.join(";"));
            }
        }
    }
    eprintln!("{} patterns, {} failed to compile", patterns.lines().count(), failed);
}
