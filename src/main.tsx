import React from "react";
import ReactDOM from "react-dom/client";
import { invoke } from "@tauri-apps/api/core";
import App from "@/app/App";
import { syncDocumentLanguage } from "@/lib/i18n";
import { m } from "@/paraglide/messages.js";
import "./index.css";

document.documentElement.classList.add("dark");
syncDocumentLanguage();
document
  .querySelector('meta[name="description"]')
  ?.setAttribute("content", m.app_description());

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

window.setTimeout(() => {
  void invoke("cmd_main_window_ready")
    .catch(() => {
      // Window visibility sync is best-effort during startup and tray restores.
    });
}, 0);
