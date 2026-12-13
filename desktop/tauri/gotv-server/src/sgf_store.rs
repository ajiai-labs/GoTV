//! Keeps fetched KGS game records on disk, like `desktop/sgf_store.py`: a
//! finished game never changes, so files.gokgs.com is asked for it once.
//! Only records with a final result are kept - an unfinished game can go on.

use std::fs;
use std::io;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU32, Ordering};

/// Then new games are no longer kept. Nothing in the folder is ever deleted:
/// the user can open it and keep own files there (Codex review, 12.12.2026).
const MAX_FILES: usize = 5000;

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
        // Cut off or changed by hand: asked for again, the file stays as it is.
        fs::read(self.folder.join(file_name(path)?))
            .ok()
            .filter(|data| has_final_result(data))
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
        if fs::read_dir(&self.folder)?.count() >= self.max_files {
            return Err(io::Error::other("the folder is full"));
        }
        // Whole or not at all: a file cut off half way would stay for good.
        let number = TEMP.fetch_add(1, Ordering::Relaxed);
        let temp = self
            .folder
            .join(format!("{}-{number}.tmp", std::process::id()));
        let target = self.folder.join(name);
        let stored = fs::write(&temp, data).and_then(|()| publish(&temp, &target));
        let _ = fs::remove_file(&temp);
        stored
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

/// Under its name, but never over a file that is there meanwhile - the user
/// may keep an own one under that name (Codex review, 12.12.2026).
fn publish(temp: &Path, target: &Path) -> io::Result<()> {
    match fs::hard_link(temp, target) {
        Ok(()) => Ok(()),
        Err(_) if target.exists() => Ok(()),
        // A file system without hard links: only as a new file.
        Err(_) => {
            let mut file = fs::File::create_new(target)?;
            io::copy(&mut fs::File::open(temp)?, &mut file).map(|_| ())
        }
    }
}

/// One whole game tree (every bracket and value closed) - an imported file.
pub(crate) fn is_game_tree(data: &[u8]) -> bool {
    root_results(data).is_some()
}

/// Whole record, exactly one result, a final one.
fn has_final_result(data: &[u8]) -> bool {
    let Some(results) = root_results(data) else {
        return false;
    };
    let [result] = results.as_slice() else {
        return false;
    };
    let value = String::from_utf8_lossy(result.trim_ascii()).to_ascii_lowercase();
    value.starts_with("b+")
        || value.starts_with("w+")
        || matches!(value.as_str(), "0" | "draw" | "jigo")
}

/// Every value of RE in the game's first node. Read property by property: a
/// comment can contain "RE[B+3" as text. None for anything but
/// one whole game tree, "( … )" with every bracket and value closed.
fn root_results(data: &[u8]) -> Option<Vec<&[u8]>> {
    let (mut at, mut nodes, mut depth) = (0, 0, 0_i64);
    let mut results = Vec::new();
    let mut name: Vec<u8> = Vec::new();
    let mut new_name = true;
    while at < data.len() {
        let outside = depth == 0 && !data[at].is_ascii_whitespace();
        if outside && (data[at] != b'(' || nodes > 0) {
            return None; // text outside the game
        }
        match data[at] {
            b';' => {
                nodes += 1;
                new_name = true;
            }
            bracket @ (b'(' | b')') => {
                depth += if bracket == b'(' { 1 } else { -1 };
                new_name = true;
            }
            b'[' => {
                let start = at + 1;
                at = start;
                while at < data.len() && data[at] != b']' {
                    at += if data[at] == b'\\' { 2 } else { 1 };
                }
                if at >= data.len() {
                    return None;
                }
                if nodes == 1 && name == b"RE" {
                    results.push(&data[start..at]);
                }
                new_name = true;
            }
            letter if letter.is_ascii_alphabetic() => {
                if new_name {
                    name.clear();
                    new_name = false;
                }
                name.push(letter);
            }
            _ => new_name = true,
        }
        at += 1;
    }
    (depth == 0).then_some(results)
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
    fn never_deletes_anything_in_the_folder() {
        let mut store = store("own-files");
        store.max_files = 2;
        fs::create_dir_all(&store.folder).unwrap();
        let own = store.folder.join("Meine Analyse.sgf");
        fs::write(&own, FINISHED).unwrap();
        store.keep("/games/2026/12/1/a-b.sgf", FINISHED);
        store.keep("/games/2026/12/2/a-b.sgf", FINISHED);
        assert!(own.is_file());
        assert!(store.read("/games/2026/12/1/a-b.sgf").is_some());
        assert_eq!(store.read("/games/2026/12/2/a-b.sgf"), None);
        fs::remove_dir_all(&store.folder).unwrap();
    }

    #[test]
    fn never_writes_over_a_file_that_is_there() {
        let store = store("no-overwrite");
        let path = "/games/2026/12/9/littlet-andy1975.sgf";
        fs::create_dir_all(&store.folder).unwrap();
        let file = store.folder.join(file_name(path).unwrap());
        let own = b"(;GM[1]C[meine Notizen];B[pd])";
        fs::write(&file, own).unwrap();
        store.keep(path, FINISHED);
        assert_eq!(fs::read(&file).unwrap(), own);
        assert_eq!(fs::read_dir(&store.folder).unwrap().count(), 1);
        // Not a finished record: the page gets the one from KGS.
        assert_eq!(store.read(path), None);
        fs::remove_dir_all(&store.folder).unwrap();
    }

    #[test]
    fn only_the_result_of_the_game_itself_counts() {
        for (data, finished) in [
            (&b"(;GM[1]RE[B+3.5]PB[a];B[pd])"[..], true),
            (b"(;GM[1]\nRE[W+Resign]\nPB[a])", true),
            (b"(;GM[1]RE[?]C[last time RE[B+3.5\\]];B[pd])", false),
            (b"(;GM[1]C[RE[W+Resign]PB[a];B[pd])", false),
            (b"(;GM[1]PB[a];B[pd]RE[W+Resign])", false),
            (b"(;GM[1]PRE[W+1];B[pd])", false),
            (b"(;GM[1]RE[draw];B[pd])", true),
            (b"(;GM[1]RE[DRAW];B[pd])", true),
            // Cut off, or two results: asked for again instead of kept.
            (b"(;GM[1]RE[B+3.5", false),
            (b"(;GM[1]RE[B+3.5]PB[a];B[p", false),
            (b";GM[1]RE[B+3];B[pd]", false),
            (b"(;GM[1]RE[B+3];B[pd]) text", false),
            (b"(;GM[1]RE[B+3];B[pd])(;B[dd])", false),
            (b"(;GM[1]RE[B+3];B[pd])) (", false),
            (b"(;GM[1]RE[B+3];B[pd](;W[dd])", false),
            (b"(;GM[1]RE[B+3]C[(];B[pd](;W[dd])(;W[dp]))\n", true),
            (b"(;GM[1]RE[B+3\\", false),
            (b"(;GM[1]RE[B+3.5]RE[?];B[pd])", false),
            (b"", false),
        ] {
            assert_eq!(
                has_final_result(data),
                finished,
                "{}",
                String::from_utf8_lossy(data)
            );
        }
    }
}
