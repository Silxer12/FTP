const sideMenu = document.getElementById("sideMenu");
const mainContent = document.getElementById("mainContent");
const searchBar = document.getElementById("search");
const toolListEl = document.getElementById("toolList");

const toolLoadingOverlay = document.getElementById("toolLoadingOverlay");
let activeToolScript = null;
let activeToolController = null;
let toolLoadId = 0;

var theme = localStorage.getItem("theme") ?? "system";
var footerHidden = localStorage.getItem("footer") === "true";

// === CONTENT ===

async function getTools() {
    const toolsResponse = await fetch("tools/tools.json");
    const toolsJ = await toolsResponse.json();

    return toolsJ;
}

async function loadToolList() {

    toolListEl.replaceChildren();

    const tools = await getTools();
    const toolList = document.querySelector(".tool-list");

    const search = searchBar.value;

    for (const [folder, details] of Object.entries(tools)) {

        if (!details.searchTerms.includes(search.toLowerCase())) continue;

        const title = details.title;

        const button = document.createElement("button");
        button.type = "button";
        button.className = "tool-button";

        const titleEl = document.createElement("span");
        titleEl.className = "tool-button-title";
        titleEl.textContent = title;

        const categoryEl = document.createElement("span");
        categoryEl.className = "tool-button-category";
        categoryEl.textContent = details.category || "Tool";

        button.append(titleEl, categoryEl);
        button.addEventListener("click", () => {
            history.pushState({ tool: folder }, "", `?tool=${encodeURIComponent(folder)}`);
            loadTool(folder);
        });
        toolList.appendChild(button);
    }
}

async function loadTool(folder) {
    const loadId = ++toolLoadId;

    activeToolController?.abort();
    activeToolController = null;
    activeToolScript?.remove();
    activeToolScript = null;

    mainContent.hidden = true;
    toolLoadingOverlay.hidden = false;

    const response = await fetch(`tools/${folder}/index.html`);
    const html = await response.text();

    if (loadId !== toolLoadId) return;

    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");

    mainContent.innerHTML = html;
    document.title = doc.title;

    function loadCSS(href) {
        if (document.querySelector(`link[href="${href}"]`)) return;

        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = href;
        document.head.appendChild(link);
    }

    loadCSS("shared/shared.css");
    loadCSS(`tools/${folder}/style.css`);

    activeToolController = new AbortController();
    window.toolScriptSignal = activeToolController.signal;

    activeToolScript = document.createElement("script");
    activeToolScript.type = "module";
    activeToolScript.src = `tools/${folder}/script.js?load=${loadId}`;
    document.body.appendChild(activeToolScript);

    mainContent.hidden = false;
    toolLoadingOverlay.hidden = true;
};

async function loadFromParam() {
    const params = new URLSearchParams(window.location.search);
    const toolsJSON = await getTools();

    if (params.has("tool")) {
        const toolSelected = params.get("tool")

        if (toolsJSON[toolSelected]) {
            loadTool(params.get("tool"));
        } else {
            loadTool("home");
        }
    } else {
        loadTool("home");
    }
}

loadToolList();
loadFromParam();

document.getElementById("settingsBtn").addEventListener("click", () => { 
    history.pushState({ tool: "settings" }, "", `?tool=${encodeURIComponent("settings")}`);
    loadTool("settings") 
});

window.addEventListener('popstate', (e) => {
    loadFromParam();
});

searchBar.addEventListener("input", (e) => {
    loadToolList();
});

// === SIDE MENU ===

var sideMenuHidden = true;

document.getElementById("sideMenuBtn").addEventListener("click", toggleSideMenu);

sideMenuResizeHandle.addEventListener("pointerdown", (event) => {
    event.preventDefault();

    sideMenuResizeHandle.setPointerCapture(event.pointerId);
    const startX = event.clientX;
    const startWidth = sideMenu.getBoundingClientRect().width;

    const resizeMenu = (moveEvent) => {
        const minWidth = window.innerWidth * 0.10;
        const maxWidth = window.innerWidth * 0.50;
        const width = Math.min(maxWidth, Math.max(minWidth, startWidth + startX - moveEvent.clientX));
        sideMenu.style.width = `${width}px`;
    };

    const stopResize = () => {
        sideMenuResizeHandle.removeEventListener("pointermove", resizeMenu);
        sideMenuResizeHandle.removeEventListener("pointerup", stopResize);
        sideMenuResizeHandle.removeEventListener("pointercancel", stopResize);
    };

    sideMenuResizeHandle.addEventListener("pointermove", resizeMenu);
    sideMenuResizeHandle.addEventListener("pointerup", stopResize);
    sideMenuResizeHandle.addEventListener("pointercancel", stopResize);
});

function toggleSideMenu() {
    sideMenuHidden = !sideMenuHidden;
    sideMenu.hidden = sideMenuHidden;
}

document.addEventListener('keydown', function(e) {
    if (e.key == 'Escape') {
        sideMenuHidden = true;
        sideMenu.hidden = true;
    }
});
