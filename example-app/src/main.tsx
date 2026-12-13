import "@fontsource/roboto/300.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { worker } from "./mocks/browser";

const container = document.getElementById("root");
if (!container) {
  throw new Error("Missing #root element");
}

// The mock API must be running before any screen fetches data.
await worker.start({ onUnhandledFrame: "bypass" });

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
