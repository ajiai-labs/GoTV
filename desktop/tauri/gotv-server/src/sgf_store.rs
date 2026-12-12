//! Keeps fetched KGS game records on disk, like `desktop/sgf_store.py`: a
//! finished game never changes, so files.gokgs.com is asked for it once.
//! Only records with a final result are kept - an unfinished game can go on.

use std::fs;
use std::io;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU32, Ordering};

const MAX_FILES: usize = 2000;

/// Numbers the temporary files of records stored at the same time.
static TEMP: AtomicU32 = AtomicU32::new(0);

pub struct SgfStore {
    folder: PathBuf,
    max_files: usize,
}

impl SgfStore {
    pub fn new(folder: PathBuf) -> Self {
        Self {
            folder,
            max_files: MAX_FILES,
        }
    }

    /// The kept record; `path` comes from `routing::kgs_sgf_path` only
    /// ("/games/2026/12/9/littlet-andy1975.sgf").
    pub fn read(&self, path: &str) -> Option<Vec<u8>> {
        fs::read(self.folder.join(file_name(path)?)).ok()
    }

    /// Stores a finished game; a full or read-only disk is no error.
    pub fn keep(&self, path: &str, data: &[u8]) {
        let Some(name) = file_name(path) else { return };
        if has_final_result(data) {
            if let Err(err) = self.write(&name, data) {
                eprintln!("gotv-server: game record not kept: {err}");
            }
        }
    }

    fn write(&self, name: &str, data: &[u8]) -> io::Result<()> {
        fs::create_dir_all(&self.folder)?;
        // Whole or not at all: a file cut off half way would stay for good.
        let number = TEMP.fetch_add(1, Ordering::Relaxed);
        let temp = self
            .folder
            .join(format!("{}-{number}.tmp", std::process::id()));
        let stored =
            fs::write(&temp, data).and_then(|()| fs::rename(&temp, self.folder.join(name)));
        if stored.is_err() {
            let _ = fs::remove_file(&temp);
        }
        stored?;
        self.prune()
    }

    fn prune(&self) -> io::Result<()> {
        let mut files = Vec::new();
        for entry in fs::read_dir(&self.folder)? {
            let entry = entry?;
            if entry.path().extension().is_some_and(|ext| ext == "sgf") {
                files.push((entry.metadata()?.modified()?, entry.path()));
            }
        }
        files.sort();
        let extra = files.len().saturating_sub(self.max_files);
        for (_, path) in files.into_iter().take(extra) {
            fs::remove_file(path)?;
        }
        Ok(())
    }

    /// The folder, created if needed (to show it in the file manager).
    pub fn folder(&self) -> io::Result<&Path> {
        fs::create_dir_all(&self.folder)?;
        Ok(&self.folder)
    }
}

/// Where the desktop apps keep the records.
pub fn default_folder() -> Option<PathBuf> {
    let env = |name: &str| {
        std::env::var_os(name)
            .filter(|value| !value.is_empty())
            .map(PathBuf::from)
    };
    let base = if cfg!(target_os = "windows") {
        env("LOCALAPPDATA")?.join("GoTV")
    } else if cfg!(target_os = "macos") {
        env("HOME")?.join("Library/Application Support/GoTV")
    } else {
        env("XDG_DATA_HOME")
            .or_else(|| env("HOME").map(|home| home.join(".local/share")))?
            .join("gotv")
    };
    Some(base.join("partien"))
}

/// "/games/2026/12/9/littlet-andy1975.sgf" -> "2026-12-09 littlet-andy1975.sgf"
fn file_name(path: &str) -> Option<String> {
    let mut parts = path.strip_prefix("/games/")?.split('/');
    let (year, month, day) = (parts.next()?, parts.next()?, parts.next()?);
    let name = parts.next()?;
    Some(format!("{year}-{month:0>2}-{day:0>2} {name}"))
}

fn has_final_result(data: &[u8]) -> bool {
    let text = String::from_utf8_lossy(data).to_ascii_lowercase();
    text.match_indices("re[").any(|(at, _)| {
        let value = text[at + 3..].split(']').next().unwrap_or("").trim();
        value.starts_with("b+") || value.starts_with("w+") || matches!(value, "0" | "draw" | "jigo")
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    const FINISHED: &[u8] = b"(;GM[1]SZ[19]RE[B+Resign];B[pd])";

    fn store(name: &str) -> SgfStore {
        let folder = std::env::temp_dir().join(format!("gotv-sgf-{name}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&folder);
        SgfStore::new(folder)
    }

    #[test]
    fn keeps_finished_games_under_readable_names() {
        let store = store("keep");
        let path = "/games/2026/12/9/littlet-andy1975.sgf";
        assert_eq!(store.read(path), None);
        store.keep(path, FINISHED);
        assert_eq!(store.read(path).as_deref(), Some(FINISHED));
        assert!(store
            .folder
            .join("2026-12-09 littlet-andy1975.sgf")
            .is_file());
        for data in [
            &b"(;SZ[19];B[pd])"[..],
            b"(;SZ[19]RE[?];B[pd])",
            b"(;RE[Void])",
        ] {
            store.keep("/games/2026/12/9/a-b.sgf", data);
        }
        assert_eq!(store.read("/games/2026/12/9/a-b.sgf"), None);
        fs::remove_dir_all(&store.folder).unwrap();
    }

    #[test]
    fn keeps_only_so_many_files() {
        let mut store = store("prune");
        store.max_files = 2;
        for day in 1..=4 {
            store.keep(&format!("/games/2026/12/{day}/a-b.sgf"), FINISHED);
            std::thread::sleep(std::time::Duration::from_millis(15));
        }
        assert_eq!(store.read("/games/2026/12/2/a-b.sgf"), None);
        assert!(store.read("/games/2026/12/3/a-b.sgf").is_some());
        assert!(store.read("/games/2026/12/4/a-b.sgf").is_some());
        fs::remove_dir_all(&store.folder).unwrap();
    }
}
