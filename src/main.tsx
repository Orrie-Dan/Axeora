import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { initAnalytics } from "./analytics";
import "lenis/dist/lenis.css";
import "aos/dist/aos.css";
import "./styles.css";
import "./vendor/modules.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);

// GA4 measurement ID (G-XXXXXXX) from VITE_GA_MEASUREMENT_ID. Empty keeps analytics off; when set,
// a consent banner appears and Google Analytics loads only after the visitor accepts.
initAnalytics({ measurementId: import.meta.env.VITE_GA_MEASUREMENT_ID, privacyHref: "/privacy#cookies" });
