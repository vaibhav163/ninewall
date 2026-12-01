import React from "react";
import { hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import "./styles/style.css";

hydrateRoot(
  document.getElementById("root"),
  <BrowserRouter>
    <ScrollToTop />
    <App />
  </BrowserRouter>
);
