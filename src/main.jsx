import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import RevPilotPreview from "./RevPilot.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RevPilotPreview />
  </StrictMode>
);
