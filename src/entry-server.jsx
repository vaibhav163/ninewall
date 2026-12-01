import React from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import App from "./App.jsx";
import { getRoute, allRoutes } from "./routes.jsx";
import { buildHead } from "./lib/head.js";

export function render(path) {
  const route = getRoute(path);
  const html = renderToString(
    <StaticRouter location={path === "/404" ? "/404" : path}>
      <App />
    </StaticRouter>
  );
  return { head: buildHead(route.head), file: route.file, html };
}

export { allRoutes, getRoute };
