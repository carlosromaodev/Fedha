import { QueryClientProvider } from "@tanstack/react-query";
import { queries } from "./shared/api/resource";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { router } from "./app/router";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/components.css";
import "./styles/layouts.css";
import "./styles/pages.css";
import "./styles/interaction.css";
import "./styles/product.css";
import "./styles/cloud-internal.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queries}><RouterProvider router={router} /></QueryClientProvider>
  </StrictMode>,
);
