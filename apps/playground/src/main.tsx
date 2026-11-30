import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { readShareHash } from "./share";
import "./base.css";
import "./fields/fields.css";
import "./controls/controls.css";
import "./stage/stage.css";
import "./code/code.css";

const rootElement = document.getElementById("root");

if (rootElement) {
    createRoot(rootElement).render(
        <StrictMode>
            <App initialState={readShareHash(window.location.hash)} />
        </StrictMode>,
    );
}
