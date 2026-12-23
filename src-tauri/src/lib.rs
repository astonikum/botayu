#[cfg(any(target_os = "android", target_os = "windows", target_os = "macos"))]
mod update;
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  let builder = tauri::Builder::default();
  #[cfg(any(target_os = "android", target_os = "windows", target_os = "macos"))]
  let builder = builder.invoke_handler(tauri::generate_handler![update::install_update]);
  builder
    .setup(|app| {
      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while building tauri application");
}
