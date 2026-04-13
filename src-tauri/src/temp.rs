// src-tauri/src/temp.rs
// Utility for managing a temp workspace for audio uploads

use std::fs;
use std::path::PathBuf;
use std::env::temp_dir;

pub fn get_temp_upload_dir() -> PathBuf {
    let dir = temp_dir().join("rhemaflow_uploads");
    fs::create_dir_all(&dir).expect("Failed to create temp upload dir");
    dir
}
