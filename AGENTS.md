# Development

Read README.md before changing the workbench. Keep the Rust shell and web UI
buildable from this checkout alone. Use the JSON-RPC capabilities advertised
by the external engine. Keep extracted game assets out of the repository.

Run cargo fmt --all, cargo clippy --locked --all-targets -- -D warnings and
cargo test --locked. Run the web checks in README.md for frontend changes.
Build the web UI before compiling a release with embedded assets.

Use English Conventional Commits. End each agent-authored commit and pull
request with an Assisted-by trailer naming the actual model.
