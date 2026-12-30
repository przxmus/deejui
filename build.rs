//! Turns `messages/*.json` into typed message functions and embeds the icon
//! and version info. A key that is missing from a locale, or whose
//! placeholders differ between locales, fails the build.

use std::{
    collections::{BTreeMap, BTreeSet},
    env,
    fmt::Write as _,
    fs,
    path::Path,
};

const BASE_LOCALE: &str = "en";

fn main() {
    println!("cargo:rerun-if-changed=build.rs");
    println!("cargo:rerun-if-changed=messages");
    println!("cargo:rerun-if-changed=assets/app.ico");

    let out = Path::new(&env::var("OUT_DIR").unwrap()).join("messages.rs");
    fs::write(out, generate_messages(&load_catalogs())).expect("write generated messages");

    if env::var("CARGO_CFG_TARGET_ENV").as_deref() == Ok("msvc") {
        // Only the window process draws. Loading these on first use keeps them
        // out of the background process.
        for dll in [
            "d3d11",
            "dxgi",
            "dcomp",
            "dwrite",
            "dxva2",
            "uiautomationcore",
        ] {
            println!("cargo:rustc-link-arg-bins=/DELAYLOAD:{dll}.dll");
        }
        println!("cargo:rustc-link-arg-bins=delayimp.lib");
        // Test builds do not use all of them; that is fine.
        println!("cargo:rustc-link-arg-bins=/IGNORE:4199");
    }

    if env::var("CARGO_CFG_TARGET_OS").as_deref() == Ok("windows") {
        winresource::WindowsResource::new()
            // GPUI loads the window icon from resource id 1.
            .set_icon_with_id("assets/app.ico", "1")
            .set("ProductName", "Deej UI")
            .set("FileDescription", "Deej UI")
            .set("CompanyName", "przxmus")
            .set("OriginalFilename", "DeejUI.exe")
            .compile()
            .expect("embed Windows resources");
    }
}

type Catalog = BTreeMap<String, String>;

fn load_catalogs() -> Vec<(String, Catalog)> {
    let mut catalogs = fs::read_dir("messages")
        .expect("messages directory")
        .map(|entry| entry.expect("messages entry").path())
        .filter(|path| path.extension().is_some_and(|ext| ext == "json"))
        .map(|path| {
            let raw = fs::read_to_string(&path).expect("read catalog");
            let catalog = serde_json::from_str(&raw)
                .unwrap_or_else(|err| panic!("{} is not a flat catalog: {err}", path.display()));
            (
                path.file_stem().unwrap().to_string_lossy().into_owned(),
                catalog,
            )
        })
        .collect::<Vec<(String, Catalog)>>();
    // The base locale comes first, so it is index 0 and the fallback.
    catalogs.sort_by_key(|(locale, _)| (locale != BASE_LOCALE, locale.clone()));
    assert_eq!(
        catalogs[0].0, BASE_LOCALE,
        "missing messages/{BASE_LOCALE}.json"
    );
    catalogs
}

fn placeholders(text: &str) -> BTreeSet<String> {
    text.split('{')
        .skip(1)
        .filter_map(|rest| rest.split_once('}'))
        .map(|(name, _)| name.to_owned())
        .collect()
}

fn generate_messages(catalogs: &[(String, Catalog)]) -> String {
    let base = &catalogs[0].1;
    for (locale, catalog) in catalogs {
        let missing = base
            .keys()
            .filter(|key| !catalog.contains_key(*key))
            .collect::<Vec<_>>();
        let extra = catalog
            .keys()
            .filter(|key| !base.contains_key(*key))
            .collect::<Vec<_>>();
        assert!(
            missing.is_empty() && extra.is_empty(),
            "messages/{locale}.json: missing {missing:?}, unknown {extra:?}"
        );
    }

    let locales = catalogs
        .iter()
        .map(|(locale, _)| locale)
        .collect::<Vec<_>>();
    let mut out = format!("pub const LOCALES: &[&str] = &{locales:?};\n\npub mod m {{\n");
    for (key, text) in base {
        let params = placeholders(text);
        for (locale, catalog) in catalogs {
            assert_eq!(
                params,
                placeholders(&catalog[key]),
                "messages/{locale}.json: `{key}` uses different placeholders than {BASE_LOCALE}"
            );
        }

        let arms = |render: &dyn Fn(&str) -> String| {
            let mut arms = String::new();
            for (index, (_, catalog)) in catalogs.iter().enumerate().skip(1) {
                write!(arms, "{index} => {}, ", render(&catalog[key])).unwrap();
            }
            write!(arms, "_ => {}", render(text)).unwrap();
            arms
        };
        if params.is_empty() {
            let arms = arms(&|text| format!("{text:?}"));
            writeln!(
                out,
                "    pub fn {key}() -> &'static str {{ match super::locale_index() {{ {arms} }} }}"
            )
            .unwrap();
        } else {
            let args = params
                .iter()
                .map(|name| format!("{name}: impl std::fmt::Display"))
                .collect::<Vec<_>>()
                .join(", ");
            let arms = arms(&|text| format!("format!({text:?})"));
            writeln!(
                out,
                "    pub fn {key}({args}) -> String {{ match super::locale_index() {{ {arms} }} }}"
            )
            .unwrap();
        }
    }
    out.push_str("}\n");
    out
}
