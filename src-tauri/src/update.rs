use base64::{Engine, engine::general_purpose::STANDARD};
use ring::{digest, signature};
use std::{fs, path::PathBuf, time::Duration};
use tauri::Manager;

#[cfg(target_os = "android")]
const INSTALLER: &str = "Android-arm64.apk";
#[cfg(target_os = "macos")]
const INSTALLER: &str = "macOS-arm64.dmg";
#[cfg(target_os = "windows")]
const INSTALLER: &str = "Windows-x64-setup.exe";

const KEY: &str =
    "BAzodavKBOkauqKwNuXEm46cEBnMYP7AJSi3s0XVbe+VI8qosPD8E+bJRD/DKAevXKo7aYHFNPv4p25Pm+HN4zQ=";

fn verify(name: &str, data: &[u8], sig: &str) -> bool {
    let Ok(bytes) = STANDARD.decode(sig) else {
        return false;
    };
    let hash = digest::digest(&digest::SHA256, data);
    let message = format!("{}\n{}", name, STANDARD.encode(hash));
    signature::UnparsedPublicKey::new(
        &signature::ECDSA_P256_SHA256_FIXED,
        STANDARD.decode(KEY).unwrap(),
    )
    .verify(message.as_bytes(), &bytes)
    .is_ok()
}

fn download(dir: PathBuf, version: String, sig: String) -> Result<(), &'static str> {
    let name = format!("Botayu-{version}-{INSTALLER}");
    let data = fetch(&name)?;
    if !verify(&name, &data, &sig) {
        return Err("Не удалось проверить подпись обновления");
    }
    fs::create_dir_all(&dir).map_err(|_| "Нет доступа к кэшу")?;
    let path = dir.join(INSTALLER);
    fs::write(&path, data).map_err(|_| "Не удалось сохранить обновление")?;
    #[cfg(target_os = "macos")]
    std::process::Command::new("/usr/bin/open")
        .arg(path)
        .status()
        .ok()
        .filter(|s| s.success())
        .ok_or("Не удалось открыть образ")?;
    #[cfg(target_os = "windows")]
    std::process::Command::new(path)
        .spawn()
        .map_err(|_| "Не удалось запустить установщик")?;
    Ok(())
}

fn fetch(name: &str) -> Result<Vec<u8>, &'static str> {
    let tls = ureq::tls::TlsConfig::builder()
        .unversioned_rustls_crypto_provider(rustls::crypto::ring::default_provider().into())
        .build();
    let agent = ureq::Agent::config_builder()
        .tls_config(tls)
        .timeout_global(Some(Duration::from_secs(300)))
        .max_redirects(0)
        .build()
        .new_agent();
    let data = agent
        .get(format!("https://31.76.27.247/releases/{name}"))
        .call()
        .and_then(|r| {
            r.into_body()
                .into_with_config()
                .limit(128 << 20)
                .read_to_vec()
        })
        .map_err(|_| "Не удалось скачать обновление")?;
    Ok(data)
}

#[tauri::command]
pub async fn install_update(
    app: tauri::AppHandle,
    version: String,
    sig: String,
) -> Result<(), &'static str> {
    let current = &app.package_info().version;
    if version.split('.').count() != 3
        || !version.bytes().all(|c| c.is_ascii_digit() || c == b'.')
        || version.parse().ok().as_ref() <= Some(current)
    {
        return Err("Версия не новее установленной");
    }
    let dir = app
        .path()
        .app_cache_dir()
        .map_err(|_| "Нет доступа к кэшу")?;
    tauri::async_runtime::spawn_blocking(move || download(dir.join("updates"), version, sig))
        .await
        .map_err(|_| "Ошибка обновления")?
}

#[test]
fn installer_signature_binds_name_and_bytes() {
    let sig =
        "/a0C6sIz6zL2BgwN6aPW/66JiLBdwCoYunDv5uOmVCreSGu1SMY8P2O/qxB5RydoAx2MdZ+HebMQoznfrnyr1Q==";
    assert!(verify("test", b"data", sig));
    assert!(!verify("other", b"data", sig));
    assert!(!verify("test", b"changed", sig));
}
