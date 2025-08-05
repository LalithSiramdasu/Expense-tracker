import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import { ThemeModeProvider } from "./themeModeContext";
import CssBaseline from "@mui/material/CssBaseline";
import { BrowserRouter } from "react-router-dom";

// This ensures ThemeModeProvider, CssBaseline, and BrowserRouter wrap App correctly
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <ThemeModeProvider>
    <CssBaseline />
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </ThemeModeProvider>
);
