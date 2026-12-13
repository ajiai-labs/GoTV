//! The folder of imported games, like `desktop/import_store.py` (13.12.2026):
//! SGF files the user brought into GoTV, next to the folder of fetched KGS
//! records and never mixed with it. Only ever this one folder: a name is one
//! file name in it (no "/", no "..", no hidden files), files are never
//! written over, a file is deleted only on the user's "SGF-Kopie löschen".

use std::fs;
use std::io;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU32, Ordering};
use std::time::UNIX_EPOCH;

use crate::sgf_store::is_game_tree;

const MAX_FILES: usize = 5000;
pub const MAX_BYTES: usize = 1024 * 1024;
const MAX_NAME: usize = 120;
/// File systems count bytes (ext4: 255); UTF-8 names stay well below that.
const MAX_NAME_BYTES: usize = 200;
/// Names Windows does not allow for a file.
const WINDOWS_RESERVED: &[&str] = &[
    "CON", "PRN", "AUX", "NUL", "COM1", "COM2", "COM3", "COM4", "COM5", "COM6", "COM7", "COM8",
    "COM9", "LPT1", "LPT2", "LPT3", "LPT4", "LPT5", "LPT6", "LPT7", "LPT8", "LPT9",
];
const FORBIDDEN: &[char] = &['/', '\\', ':', '*', '?', '"', '<', '>', '|'];

static TEMP: AtomicU32 = AtomicU32::new(0);

pub struct ImportStore {
    folder: PathBuf,
}

/// One SGF file name of the folder, as listed.
pub fn valid_name(name: &str) -> bool {
    let count = name.chars().count();
    count > 0
        && count <= MAX_NAME
        && name.to_lowercase().ends_with(".sgf")
        && !name.starts_with(['.', ' '])
        && !name.contains(FORBIDDEN)
        && !name.chars().any(char::is_control)
}

/// The name a new file gets: the chosen file's name, made safe.
pub fn clean_name(name: &str) -> String {
    let base = name.replace('\\', "/");
    let base = base.rsplit('/').next().unwrap_or("");
    let base: String = base
        .chars()
        .map(|c| {
            if c.is_control() || FORBIDDEN.contains(&c) {
                ' '
            } else {
                c
            }
        })
        .collect();
    let mut base = base.trim_matches([' ', '.']).to_string();
    if base.to_lowercase().ends_with(".sgf") {
        base.truncate(base.len() - 4);
        base = base.trim_matches([' ', '.']).to_string();
    }
    let mut base: String = base.chars().take(MAX_NAME - 10).collect();
    while base.len() > MAX_NAME_BYTES - 10 {
        base.pop();
    }
    let base = base.trim_matches([' ', '.']).to_string();
    if base.is_empty() {
        return "Partie.sgf".to_string();
    }
    let first = base.split('.').next().unwrap_or("").to_uppercase();
    if WINDOWS_RESERVED.contains(&first.as_str()) {
        format!("_{base}.sgf")
    } else {
        format!("{base}.sgf")
    }
}

/// One whole game tree (every bracket and value closed), not too large.
pub fn is_game_record(data: &[u8]) -> bool {
    !data.is_empty() && data.len() <= MAX_BYTES && is_game_tree(data)
}

impl ImportStore {
    pub fn new(folder: PathBuf) -> Self {
        Self { folder }
    }

    fn file(&self, name: &str) -> Option<PathBuf> {
        if !valid_name(name) {
            return None;
        }
        let path = self.folder.join(name);
        let meta = fs::symlink_metadata(&path).ok()?;
        meta.file_type().is_file().then_some(path)
    }

    /// The SGF files, newest first: (name, size, modified seconds).
    pub fn list(&self) -> Vec<(String, u64, u64)> {
        let Ok(entries) = fs::read_dir(&self.folder) else {
            return Vec::new();
        };
        let mut files: Vec<(String, u64, u64)> = entries
            .filter_map(Result::ok)
            .filter_map(|entry| {
                let name = entry.file_name().into_string().ok()?;
                let meta = fs::symlink_metadata(entry.path()).ok()?;
                if !valid_name(&name)
                    || !meta.file_type().is_file()
                    || meta.len() > MAX_BYTES as u64
                {
                    return None;
                }
                let modified = meta
                    .modified()
                    .ok()
                    .and_then(|time| time.duration_since(UNIX_EPOCH).ok())
                    .map_or(0, |since| since.as_secs());
                Some((name, meta.len(), modified))
            })
            .collect();
        files.sort_by(|a, b| b.2.cmp(&a.2).then_with(|| a.0.cmp(&b.0)));
        files.truncate(MAX_FILES);
        files
    }

    /// The file itself, opened without following a link and checked on the
    /// open handle (Codex review, 13.12.2026); read up to the limit only.
    pub fn read(&self, name: &str) -> Option<Vec<u8>> {
        let path = self.file(name)?;
        let mut options = fs::OpenOptions::new();
        options.read(true);
        #[cfg(unix)]
        {
            use std::os::unix::fs::OpenOptionsExt;
            options.custom_flags(libc_nofollow());
        }
        // Windows: the link itself, not where it points (then refused below).
        #[cfg(windows)]
        {
            use std::os::windows::fs::OpenOptionsExt;
            options.custom_flags(0x0020_0000); // FILE_FLAG_OPEN_REPARSE_POINT
        }
        let file = options.open(path).ok()?;
        let meta = file.metadata().ok()?;
        if !meta.is_file() || meta.file_type().is_symlink() {
            return None;
        }
        let mut data = Vec::new();
        io::Read::read_to_end(&mut io::Read::take(file, MAX_BYTES as u64 + 1), &mut data).ok()?;
        (data.len() <= MAX_BYTES).then_some(data)
    }

    /// Stores a copy under a free name ("x.sgf", "x (2).sgf" …); the name it
    /// got, or None (no game record, full folder, read-only disk).
    pub fn add(&self, name: &str, data: &[u8]) -> Option<String> {
        if !is_game_record(data) {
            return None;
        }
        let wanted = clean_name(name);
        self.write(&wanted, data).ok().flatten()
    }

    fn write(&self, wanted: &str, data: &[u8]) -> io::Result<Option<String>> {
        fs::create_dir_all(&self.folder)?;
        if fs::read_dir(&self.folder)?.count() >= MAX_FILES {
            return Ok(None);
        }
        let number = TEMP.fetch_add(1, Ordering::Relaxed);
        let temp = self
            .folder
            .join(format!(".{}-{number}.tmp", std::process::id()));
        // Exclusive: never into a file that is there.
        io::Write::write_all(&mut fs::File::create_new(&temp)?, data)?;
        let stem = &wanted[..wanted.len() - 4];
        let mut stored = None;
        for number in 1..1000 {
            let target = if number == 1 {
                wanted.to_string()
            } else {
                format!("{stem} ({number}).sgf")
            };
            match publish(&temp, &self.folder.join(&target)) {
                Ok(true) => {
                    stored = Some(target);
                    break;
                }
                Ok(false) => continue,
                Err(err) => {
                    let _ = fs::remove_file(&temp);
                    return Err(err);
                }
            }
        }
        let _ = fs::remove_file(&temp);
        Ok(stored)
    }

    /// Deletes the file - only the version the list showed when size and
    /// modified time are given (an older list never deletes a newer copy of
    /// the same name, Codex review).
    pub fn remove(&self, name: &str, version: Option<(u64, u64)>) -> bool {
        let Some(path) = self.file(name) else {
            return false;
        };
        if let Some((size, modified)) = version {
            let Ok(meta) = fs::symlink_metadata(&path) else {
                return false;
            };
            let seconds = meta
                .modified()
                .ok()
                .and_then(|time| time.duration_since(UNIX_EPOCH).ok())
                .map_or(0, |since| since.as_secs());
            if meta.len() != size || seconds != modified {
                return false;
            }
        }
        fs::remove_file(path).is_ok()
    }

    /// The folder, created if needed (to show it in the file manager).
    pub fn folder(&self) -> io::Result<&Path> {
        fs::create_dir_all(&self.folder)?;
        Ok(&self.folder)
    }

    /// The list as JSON: {"files":[{"name":…,"size":…,"modified":…}]}.
    pub fn list_json(&self) -> String {
        let files: Vec<String> = self
            .list()
            .iter()
            .map(|(name, size, modified)| {
                format!(
                    "{{\"name\":{},\"size\":{size},\"modified\":{modified}}}",
                    json_string(name)
                )
            })
            .collect();
        format!("{{\"files\":[{}]}}", files.join(","))
    }
}

/// True if stored under this name; never over a file that is there.
fn publish(temp: &Path, target: &Path) -> io::Result<bool> {
    match fs::hard_link(temp, target) {
        Ok(()) => Ok(true),
        Err(err) if err.kind() == io::ErrorKind::AlreadyExists => Ok(false),
        Err(_) => match fs::File::create_new(target) {
            // Never a half file under the name: removed again on an error.
            Ok(mut file) => {
                match fs::File::open(temp).and_then(|mut source| io::copy(&mut source, &mut file)) {
                    Ok(_) => Ok(true),
                    Err(err) => {
                        drop(file);
                        let _ = fs::remove_file(target);
                        Err(err)
                    }
                }
            }
            Err(err) if err.kind() == io::ErrorKind::AlreadyExists => Ok(false),
            Err(err) => Err(err),
        },
    }
}

/// O_NOFOLLOW without the libc crate (Linux and macOS values).
#[cfg(unix)]
fn libc_nofollow() -> i32 {
    if cfg!(target_os = "linux") {
        0o400000
    } else {
        0x0100
    }
}

pub fn json_string(value: &str) -> String {
    let mut out = String::from("\"");
    for c in value.chars() {
        match c {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            c if (c as u32) < 0x20 => out.push_str(&format!("\\u{:04x}", c as u32)),
            c => out.push(c),
        }
    }
    out.push('"');
    out
}

/// Where the desktop apps keep the imported games.
pub fn default_folder() -> Option<PathBuf> {
    crate::sgf_store::default_folder()
        .and_then(|games| games.parent().map(|base| base.join("importierte-partien")))
}

#[cfg(test)]
mod tests {
    use super::*;

    const GAME: &[u8] = b"(;GM[1]SZ[19]PB[andy1975]PW[Kylie]RE[W+3.5];B[pd];W[dp])";

    fn store(name: &str) -> ImportStore {
        let folder = std::env::temp_dir().join(format!(
            "gotv-import-{name}-{}-{}",
            std::process::id(),
            TEMP.fetch_add(1, Ordering::Relaxed)
        ));
        let _ = fs::remove_dir_all(&folder);
        ImportStore::new(folder)
    }

    #[test]
    fn one_file_name_of_the_folder_only() {
        assert!(valid_name("2026-12-06 andy1975-Kylie.sgf"));
        assert!(valid_name("Partie gegen Jörg (2).SGF"));
        for bad in [
            "../x.sgf",
            "a/b.sgf",
            "a\\b.sgf",
            ".hidden.sgf",
            "x.txt",
            "",
            "a\u{0}.sgf",
        ] {
            assert!(!valid_name(bad), "{bad}");
        }
        assert_eq!(
            clean_name("/home/a/Downloads/andy-Kylie.sgf"),
            "andy-Kylie.sgf"
        );
        assert_eq!(clean_name("..\\..\\evil:name?.sgf"), "evil name.sgf");
        assert_eq!(clean_name("..."), "Partie.sgf");
        assert_eq!(clean_name("CON.sgf"), "_CON.sgf");
        assert_eq!(clean_name("com1.notes.sgf"), "_com1.notes.sgf");
        assert!(clean_name(&format!("{}.sgf", "ö".repeat(150))).len() <= MAX_NAME_BYTES);
    }

    #[test]
    fn never_over_a_file_that_is_there() {
        let store = store("over");
        assert_eq!(
            store.add("andy-Kylie.sgf", GAME).as_deref(),
            Some("andy-Kylie.sgf")
        );
        assert_eq!(
            store.add("andy-Kylie.sgf", GAME).as_deref(),
            Some("andy-Kylie (2).sgf")
        );
        assert_eq!(store.read("andy-Kylie.sgf").as_deref(), Some(GAME));
        assert!(store.list_json().contains("\"andy-Kylie (2).sgf\""));
        assert_eq!(store.add("x.sgf", b"<html>"), None);
        assert_eq!(store.add("x.sgf", b"(;GM[1]C[open"), None);
    }

    #[test]
    fn reads_and_removes_only_its_files() {
        let store = store("only");
        store.add("a.sgf", GAME);
        let outside = store
            .folder
            .parent()
            .unwrap()
            .join(format!("gotv-secret-{}.sgf", std::process::id()));
        fs::write(&outside, GAME).unwrap();
        assert_eq!(store.read("../secret.sgf"), None);
        assert!(!store.remove(
            &format!("../{}", outside.file_name().unwrap().to_string_lossy()),
            None
        ));
        assert!(outside.exists());
        let listed = store.list()[0].clone();
        assert!(!store.remove("a.sgf", Some((listed.1 + 1, listed.2))));
        assert!(store.remove("a.sgf", Some((listed.1, listed.2))));
        assert!(!store.remove("a.sgf", None));
        assert_eq!(store.list(), Vec::new());
        let _ = fs::remove_file(outside);
    }
}
