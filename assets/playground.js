// The Playground: one editor that runs JavaScript or React in a sandboxed
// iframe, so student code can't touch this site. Console output comes back
// to the page with postMessage.

const STARTERS = {
  js: `// Plain JavaScript. Press Run to see what it prints.
const foods = ["Taco", "Burrito", "Nachos"];

const shout = (word) => word.toUpperCase() + "!";

console.log(foods.map(shout));
console.log(\`There are \${foods.length} foods.\`);
`,
  react: `import { useState } from "react";

function App() {
  const [count, setCount] = useState(0);

  return (
    <div className="card">
      <h1>Hello, React!</h1>
      <button onClick={() => setCount(count + 1)}>
        Clicked {count} times
      </button>
    </div>
  );
}
`,
  css: `.card {
  font-family: system-ui, sans-serif;
  padding: 1rem;
}
`,
};

// Pinned versions, so a new release can't change what students see.
const REACT_URL = "https://esm.sh/react@19.3.1";
const REACT_DOM_URL = "https://esm.sh/react-dom@19.3.1/client";
const BABEL_URL = "https://unpkg.com/@babel/standalone@8.1.8/babel.min.js";

// Builds the page that runs inside the iframe.
function buildDoc(mode, code, css) {
  // "<" is written as \\u003c so the code can't end the script tag early.
  const data = JSON.stringify({ mode, code, css }).replace(/</g, "\\u003c");
  const importMap = JSON.stringify({
    imports: {
      react: REACT_URL,
      "react/jsx-runtime": `${REACT_URL}/jsx-runtime`,
      "react-dom/client": REACT_DOM_URL,
    },
  });
  const react =
    mode === "react"
      ? `<script type="importmap">${importMap}<\/script><script src="${BABEL_URL}"><\/script>`
      : "";
  return `<!doctype html><html><head><meta charset="utf-8">
<style>body{font:16px/1.5 system-ui,sans-serif;margin:16px;color:#1e293b}button,input{font:inherit}</style>
<script>
const show = (value) => {
  if (typeof value === "string") return value;
  if (value instanceof Error) return value.name + ": " + value.message;
  try { return JSON.stringify(value); } catch (e) { return String(value); }
};
const send = (kind, args) => parent.postMessage({ kind, text: args.map(show).join(" ") }, "*");
["log", "info", "warn"].forEach((name) => { console[name] = (...args) => send("log", args); });
console.error = (...args) => send("error", args);
addEventListener("error", (event) => send("error", [event.message || "Something went wrong."]));
addEventListener("unhandledrejection", (event) => send("error", [event.reason]));
<\/script>${react}</head><body><div id="root"></div>
<script>
const run = ${data};
const style = document.createElement("style");
style.textContent = run.css || "";
document.head.append(style);
const script = document.createElement("script");
try {
  if (run.mode === "react") {
    // Show the student what their own code becomes, without the lines added below.
    send("compiled", [Babel.transform(run.code, { presets: ["react"], filename: "App.jsx" }).code]);
    const source = run.code +
      '\\nimport { createRoot as __createRoot } from "react-dom/client";' +
      '\\n__createRoot(document.getElementById("root")).render(<App />);';
    script.type = "module";
    script.textContent = Babel.transform(source, { presets: ["react"], filename: "App.jsx" }).code;
  } else {
    script.textContent = run.code;
  }
  document.body.append(script);
} catch (error) {
  send("error", [error.message]);
}
<\/script></body></html>`;
}

const SAVE_KEY = "level3-playground";
const codeBox = document.getElementById("pg-code");
const cssBox = document.getElementById("pg-css");
const preview = document.getElementById("pg-preview");
const output = document.getElementById("pg-console");
const compiled = document.getElementById("pg-compiled");
const tabs = [...document.querySelectorAll("[data-mode]")];

function load() {
  try {
    return JSON.parse(localStorage.getItem(SAVE_KEY)) || {};
  } catch (error) {
    return {};
  }
}

function save(saved) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(saved));
  } catch (error) {
    // Storage is blocked, so the code can't be saved.
  }
}

let saved = load();
let mode = saved.mode === "react" ? "react" : "js";

function showMode() {
  tabs.forEach((tab) => tab.setAttribute("aria-pressed", String(tab.dataset.mode === mode)));
  codeBox.value = saved[mode] ?? STARTERS[mode];
  cssBox.value = saved.css ?? STARTERS.css;
  document.getElementById("pg-css-wrap").hidden = mode !== "react";
  document.getElementById("pg-preview-wrap").hidden = mode !== "react";
  document.getElementById("pg-compiled-wrap").hidden = mode !== "react";
  run();
}

function addLine(text, isError) {
  const line = document.createElement("div");
  if (isError) line.className = "err";
  line.textContent = text;
  output.append(line);
  output.scrollTop = output.scrollHeight;
}

let current = null;
function run() {
  output.textContent = "";
  compiled.textContent = "";
  // JavaScript runs in a hidden frame; React draws in the visible one.
  if (current && current !== preview) current.remove();
  const frame = mode === "react" ? preview : document.createElement("iframe");
  if (mode !== "react") {
    frame.setAttribute("sandbox", "allow-scripts");
    frame.hidden = true;
    document.body.append(frame);
  }
  current = frame;
  frame.srcdoc = buildDoc(mode, codeBox.value, mode === "react" ? cssBox.value : "");
}

window.addEventListener("message", (event) => {
  if (!current || event.source !== current.contentWindow) return;
  if (event.data.kind === "compiled") {
    compiled.textContent = event.data.text;
    return;
  }
  addLine(event.data.text, event.data.kind === "error");
});

tabs.forEach((tab) =>
  tab.addEventListener("click", () => {
    mode = tab.dataset.mode;
    saved.mode = mode;
    save(saved);
    showMode();
  }),
);

codeBox.addEventListener("input", () => {
  saved[mode] = codeBox.value;
  save(saved);
});
cssBox.addEventListener("input", () => {
  saved.css = cssBox.value;
  save(saved);
});

document.getElementById("pg-run").addEventListener("click", run);
document.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    run();
  }
});

document.getElementById("pg-reset").addEventListener("click", () => {
  if (!confirm("Erase your code and start over?")) return;
  delete saved[mode];
  if (mode === "react") delete saved.css;
  save(saved);
  showMode();
});

// Tab key types two spaces instead of leaving the editor.
[codeBox, cssBox].forEach((box) =>
  box.addEventListener("keydown", (event) => {
    if (event.key !== "Tab" || event.shiftKey) return;
    event.preventDefault();
    box.setRangeText("  ", box.selectionStart, box.selectionEnd, "end");
    box.dispatchEvent(new Event("input"));
  }),
);

showMode();
