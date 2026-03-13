import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./styles.css";
import { AuthProvider } from "./auth";
import { I18nProvider } from "./i18n";
import { NotificationsProvider } from "./notifications";
import { PreferencesProvider } from "./preferences";
import { ThemeProvider } from "./theme";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <I18nProvider>
      <PreferencesProvider>
        <ThemeProvider>
          <AuthProvider>
            <NotificationsProvider>
              <BrowserRouter>
                <App />
              </BrowserRouter>
            </NotificationsProvider>
          </AuthProvider>
        </ThemeProvider>
      </PreferencesProvider>
    </I18nProvider>
  </React.StrictMode>,
);
