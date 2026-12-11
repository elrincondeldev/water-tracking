use std::fs::{self, File, OpenOptions};
use std::io::{self, Read, Write};
use std::net::UdpSocket;
use std::os::unix::fs::OpenOptionsExt;
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};
use std::sync::{Mutex, MutexGuard};
use std::thread;
use std::time::{Duration, Instant};

use serde::Serialize;
use tauri::{AppHandle, Manager};

pub const PORT: u16 = 3000;
const NODE_BINARY: &str = "gota-node";
const TOKEN_FILE: &str = "device-token";
const LOG_FILE: &str = "server.log";
const MIN_TOKEN_LEN: usize = 16;
const MAX_TOKEN_LEN: usize = 128;
const STOP_TIMEOUT: Duration = Duration::from_secs(3);

#[derive(Default)]
pub struct Server {
    child: Mutex<Option<Child>>,
}

#[derive(Serialize)]
pub struct ServerInfo {
    managed: bool,
    running: bool,
    port: u16,
    lan_ip: Option<String>,
    device_token: Option<String>,
    data_dir: String,
}

type Result<T> = std::result::Result<T, String>;

fn err(error: impl std::fmt::Display) -> String {
    error.to_string()
}

// Bundled builds ship node next to the app binary; `tauri dev` doesn't, and uses the API from `pnpm dev`.
fn node_binary() -> Option<PathBuf> {
    let path = std::env::current_exe().ok()?.parent()?.join(NODE_BINARY);
    path.exists().then_some(path)
}

fn data_dir(app: &AppHandle) -> Result<PathBuf> {
    app.path().app_data_dir().map_err(err)
}

fn write_token(dir: &Path, token: &str) -> io::Result<()> {
    fs::create_dir_all(dir)?;
    OpenOptions::new()
        .write(true)
        .create(true)
        .truncate(true)
        .mode(0o600)
        .open(dir.join(TOKEN_FILE))?
        .write_all(token.as_bytes())
}

fn read_token(dir: &Path) -> Option<String> {
    let token = fs::read_to_string(dir.join(TOKEN_FILE)).ok()?;
    let token = token.trim();
    (!token.is_empty()).then(|| token.to_string())
}

fn new_token() -> io::Result<String> {
    let mut bytes = [0u8; 24];
    File::open("/dev/urandom")?.read_exact(&mut bytes)?;
    Ok(bytes.iter().map(|byte| format!("{byte:02x}")).collect())
}

pub fn validate_token(token: &str) -> Result<()> {
    let valid_chars = token.chars().all(|c| c.is_ascii_graphic());
    if token.len() < MIN_TOKEN_LEN || token.len() > MAX_TOKEN_LEN || !valid_chars {
        return Err(format!(
            "Use {MIN_TOKEN_LEN} to {MAX_TOKEN_LEN} characters, without spaces."
        ));
    }
    Ok(())
}

// Connecting a UDP socket sends nothing: it only asks the OS which interface routes off the machine.
fn lan_ip() -> Option<String> {
    let socket = UdpSocket::bind("0.0.0.0:0").ok()?;
    socket.connect("10.255.255.255:1").ok()?;
    let ip = socket.local_addr().ok()?.ip();
    (!ip.is_loopback() && !ip.is_unspecified()).then(|| ip.to_string())
}

impl Server {
    fn child(&self) -> MutexGuard<'_, Option<Child>> {
        self.child.lock().unwrap_or_else(|poisoned| poisoned.into_inner())
    }

    /// Starts the bundled API. Returns true when this is the first launch (a new token was made).
    pub fn start(&self, app: &AppHandle) -> Result<bool> {
        let Some(node) = node_binary() else {
            return Ok(false);
        };
        let data_dir = data_dir(app)?;
        let first_launch = read_token(&data_dir).is_none();
        if first_launch {
            write_token(&data_dir, &new_token().map_err(err)?).map_err(err)?;
        }
        let token = read_token(&data_dir).ok_or("Can't read the device token")?;
        let server_dir = app.path().resource_dir().map_err(err)?.join("server");
        let log_dir = app.path().app_log_dir().map_err(err)?;
        fs::create_dir_all(&log_dir).map_err(err)?;
        let log = File::create(log_dir.join(LOG_FILE)).map_err(err)?;

        let child = Command::new(node)
            .arg(server_dir.join("main.js"))
            .env("GOTA_DEVICE_TOKEN", token)
            .env("DATABASE_PATH", data_dir.join("gota.db"))
            .env("HOST", "0.0.0.0")
            .env("PORT", PORT.to_string())
            .env("MIGRATIONS_DIR", server_dir.join("drizzle"))
            .env("SQLITE_BINDING", server_dir.join("better_sqlite3.node"))
            .env("GOTA_EXIT_WITH_PARENT", "1")
            .stdin(Stdio::piped())
            .stdout(log.try_clone().map_err(err)?)
            .stderr(log)
            .spawn()
            .map_err(err)?;
        *self.child() = Some(child);
        Ok(first_launch)
    }

    /// Closing stdin lets the server shut down cleanly; kill it only if it hangs.
    pub fn stop(&self) {
        let Some(mut child) = self.child().take() else {
            return;
        };
        drop(child.stdin.take());
        let deadline = Instant::now() + STOP_TIMEOUT;
        while Instant::now() < deadline {
            if !matches!(child.try_wait(), Ok(None)) {
                return;
            }
            thread::sleep(Duration::from_millis(50));
        }
        let _ = child.kill();
        let _ = child.wait();
    }

    pub fn restart(&self, app: &AppHandle) -> Result<()> {
        self.stop();
        self.start(app).map(|_| ())
    }

    fn running(&self) -> bool {
        self.child()
            .as_mut()
            .is_some_and(|child| matches!(child.try_wait(), Ok(None)))
    }

    pub fn info(&self, app: &AppHandle) -> Result<ServerInfo> {
        let managed = node_binary().is_some();
        let data_dir = data_dir(app)?;
        Ok(ServerInfo {
            managed,
            running: managed && self.running(),
            port: PORT,
            lan_ip: lan_ip(),
            device_token: if managed { read_token(&data_dir) } else { None },
            data_dir: data_dir.to_string_lossy().into_owned(),
        })
    }

    pub fn set_token(&self, app: &AppHandle, token: &str) -> Result<()> {
        validate_token(token)?;
        write_token(&data_dir(app)?, token).map_err(err)?;
        self.restart(app)
    }

    pub fn new_token(&self, app: &AppHandle) -> Result<()> {
        self.set_token(app, &new_token().map_err(err)?)
    }
}
