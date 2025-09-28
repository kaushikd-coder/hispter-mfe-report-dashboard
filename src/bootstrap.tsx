import React from "react";
import { createRoot } from "react-dom/client";
import "./index.css";        // or "./styles/index.css" if that's your path
import App from "./App";

const el = document.getElementById("reporting-root");
if (el) {
  const root = createRoot(el);
  root.render(<App />);
}
