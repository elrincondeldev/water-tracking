mod server;

use server::{Server, ServerInfo};
use tauri::image::Image;
use tauri::menu::{Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{ActivationPolicy, AppHandle, Manager, RunEvent, State, WindowEvent};
use tauri_plugin_positioner::{Position, WindowExt};

const POPOVER: &str = "popover";
const DASHBOARD: &str = "dashboard";
const TRAY: &str = "main";

fn toggle_popover(app: &AppHandle) {
    let Some(window) = app.get_webview_window(POPOVER) else {
        return;
    };
    if window.is_visible().unwrap_or(false) {
        let _ = window.hide();
    } else {
        let _ = window.move_window(Position::TrayBottomCenter);
        let _ = window.show();
        let _ = window.set_focus();
    }
}

// The dashboard is a regular window: while it's open Water Tracking gets a Dock icon and Cmd-Tab entry.
fn show_dashboard(app: &AppHandle, path: Option<String>) {
    if let Some(popover) = app.get_webview_window(POPOVER) {
        let _ = popover.hide();
    }
    let Some(window) = app.get_webview_window(DASHBOARD) else {
        return;
    };
    let _ = app.set_activation_policy(ActivationPolicy::Regular);
    let _ = window.show();
    let _ = window.unminimize();
    let _ = window.set_focus();
    // The dashboard routes by URL hash, so this works even before its page has loaded.
    if let (Some(path), Ok(mut url)) = (path, window.url()) {
        url.set_fragment(Some(&path));
        let _ = window.navigate(url);
    }
}

#[tauri::command]
fn open_dashboard(app: AppHandle, path: Option<String>) {
    show_dashboard(&app, path);
}

#[tauri::command]
fn server_info(app: AppHandle, server: State<'_, Server>) -> Result<ServerInfo, String> {
    server.info(&app)
}

#[tauri::command]
fn restart_server(app: AppHandle, server: State<'_, Server>) -> Result<ServerInfo, String> {
    server.restart(&app)?;
    server.info(&app)
}

#[tauri::command]
fn set_device_token(
    app: AppHandle,
    server: State<'_, Server>,
    token: String,
) -> Result<ServerInfo, String> {
    server.set_token(&app, token.trim())?;
    server.info(&app)
}

#[tauri::command]
fn regenerate_device_token(
    app: AppHandle,
    server: State<'_, Server>,
) -> Result<ServerInfo, String> {
    server.new_token(&app)?;
    server.info(&app)
}

#[tauri::command]
fn reveal_data_folder(app: AppHandle) -> Result<(), String> {
    let dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    std::process::Command::new("open")
        .arg(dir)
        .spawn()
        .map(|_| ())
        .map_err(|e| e.to_string())
}

pub fn run() {
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            None,
        ))
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_positioner::init())
        .manage(Server::default())
        .invoke_handler(tauri::generate_handler![
            open_dashboard,
            server_info,
            restart_server,
            set_device_token,
            regenerate_device_token,
            reveal_data_folder,
        ])
        .setup(|app| {
            #[cfg(target_os = "macos")]
            app.set_activation_policy(ActivationPolicy::Accessory);

            let open = MenuItem::with_id(app, "open", "Open Water Tracking…", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Quit Water Tracking", true, None::<&str>)?;
            let separator = PredefinedMenuItem::separator(app)?;
            let menu = Menu::with_items(app, &[&open, &separator, &quit])?;
            TrayIconBuilder::with_id(TRAY)
                .icon(Image::from_bytes(include_bytes!("../icons/tray@2x.png"))?)
                .icon_as_template(true)
                .tooltip("Water Tracking")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id().as_ref() {
                    "open" => show_dashboard(app, None),
                    "quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    tauri_plugin_positioner::on_tray_event(tray.app_handle(), &event);
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        toggle_popover(tray.app_handle());
                    }
                })
                .build(app)?;

            let handle = app.handle();
            match handle.state::<Server>().start(handle) {
                Ok(true) => show_dashboard(handle, Some("/settings".into())),
                Ok(false) => {}
                Err(error) => eprintln!("Water Tracking server failed to start: {error}"),
            }
            Ok(())
        })
        .on_window_event(|window, event| match (window.label(), event) {
            (POPOVER, WindowEvent::Focused(false)) => {
                let _ = window.hide();
            }
            (DASHBOARD, WindowEvent::CloseRequested { api, .. }) => {
                api.prevent_close();
                let _ = window.hide();
                let _ = window
                    .app_handle()
                    .set_activation_policy(ActivationPolicy::Accessory);
            }
            _ => {}
        })
        .build(tauri::generate_context!())
        .expect("error while building Water Tracking");

    app.run(|app, event| match event {
        RunEvent::Reopen { .. } => show_dashboard(app, None),
        RunEvent::Exit => app.state::<Server>().stop(),
        _ => {}
    });
}
