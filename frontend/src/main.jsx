import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Import Bootstrap for the design of our application
import "bootstrap/dist/css/bootstrap.min.css";

// Import our CSS file and App component
import "./index.css";
import App from "./App.jsx";

// Render our application inside the root element
createRoot(document.getElementById("root")).render(
    <StrictMode>
        <App />
    </StrictMode>
);