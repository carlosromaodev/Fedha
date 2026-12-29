import { createRoot } from "react-dom/client";
import HomeClaude from "./HomeClaude";
import "./claude-tokens.css";
import "./claude-components.css";
import "./claude-home.css";
import "./presentation.css";
import "./claude-arrastar.js";
createRoot(document.getElementById("root")!).render(<HomeClaude som={true}/>);
