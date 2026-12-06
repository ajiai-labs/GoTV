//! GoTV desktop app (Windows, macOS, Linux): the app itself is in lib.rs,
//! shared with Android (06.12.2026).

// No console window on Windows in release builds.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    gotv_desktop_lib::run();
}
