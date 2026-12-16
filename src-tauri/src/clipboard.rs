use std::sync::{Arc, Mutex, MutexGuard};
use std::thread;
use std::time::Duration;

use arboard::Clipboard;
use zeroize::Zeroizing;

use crate::error::{AppError, AppResult};

const CLEAR_AFTER: Duration = Duration::from_secs(30);
const COPY_FAILED: AppError = AppError::Validation("Não foi possível copiar.");

#[derive(Default)]
struct State {
    clipboard: Option<Clipboard>,
    pending: Option<Zeroizing<String>>,
}

impl State {
    fn clear_if_unchanged(&mut self) {
        let (Some(secret), Some(clipboard)) = (self.pending.take(), self.clipboard.as_mut()) else {
            return;
        };
        if clipboard.get_text().is_ok_and(|content| content == *secret) {
            let _ = clipboard.clear();
        }
    }
}

#[derive(Default)]
pub struct SecretClipboard {
    state: Arc<Mutex<State>>,
}

impl SecretClipboard {
    pub fn copy(&self, text: &str) -> AppResult<()> {
        let mut state = lock(&self.state);
        if state.clipboard.is_none() {
            state.clipboard = Some(Clipboard::new().map_err(|_| COPY_FAILED)?);
        }
        let clipboard = state.clipboard.as_mut().ok_or(COPY_FAILED)?;
        write_secret(clipboard, text).map_err(|_| COPY_FAILED)?;
        state.pending = Some(Zeroizing::new(text.to_owned()));
        drop(state);
        self.schedule_clear(text);
        Ok(())
    }

    pub fn clear_pending(&self) {
        lock(&self.state).clear_if_unchanged();
    }

    fn schedule_clear(&self, text: &str) {
        let state = Arc::clone(&self.state);
        let text = Zeroizing::new(text.to_owned());
        thread::spawn(move || {
            thread::sleep(CLEAR_AFTER);
            let mut state = lock(&state);
            if state.pending.as_deref() == Some(&*text) {
                state.clear_if_unchanged();
            }
        });
    }
}

fn lock(state: &Mutex<State>) -> MutexGuard<'_, State> {
    state.lock().expect("clipboard lock poisoned")
}

#[cfg(windows)]
fn write_secret(clipboard: &mut Clipboard, text: &str) -> Result<(), arboard::Error> {
    use arboard::SetExtWindows;

    clipboard
        .set()
        .exclude_from_history()
        .exclude_from_cloud()
        .text(text)
}

#[cfg(target_os = "linux")]
fn write_secret(clipboard: &mut Clipboard, text: &str) -> Result<(), arboard::Error> {
    use arboard::SetExtLinux;

    clipboard.set().exclude_from_history().text(text)
}
