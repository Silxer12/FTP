var theme = localStorage.getItem("theme") ?? "system";
var footerHidden = localStorage.getItem("footer") === "true";

// === LOCAL DATA ===

function loadLD() {
    theme = localStorage.getItem("theme") ?? "system";
    footerHidden = localStorage.getItem("footer") === "true";

    setTheme(theme);

    footer.hidden = footerHidden;
}

function onDOMReady(callback) {
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", callback, { once: true });
    } else {
        callback();
    }
}

onDOMReady(() => { loadLD() });                                     // load local data on page load
window.addEventListener('pageshow', () => { onDOMReady(loadLD) });  // on page showing
window.addEventListener('storage', loadLD);                         // when other tabs change settings

// === THEME ===

function toggleTheme() {
    if (theme == "light") {
        document.documentElement.dataset.theme = "dark";
        localStorage.setItem("theme", "dark");
        theme = "dark";
    } else {
        document.documentElement.dataset.theme = "light";
        localStorage.setItem("theme", "light");
        theme = "light";
    }
}

function setTheme(themeSel) {
    let themeToGo;

    switch (themeSel) {
        case "system":
            if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
                themeToGo = "dark";
                break;
            } else {
                themeToGo = "light";
                break;
            }

        case "dark":
            themeToGo = "dark";
            break;

        case "light":
            themeToGo = "light";
            break;
        
        default:
            themeToGo = "light";
            break;
    }

    document.documentElement.dataset.theme = themeToGo;
    localStorage.setItem("theme", themeSel);
    theme = themeSel;

}

var systemTheme = window.matchMedia('(prefers-color-scheme: dark)');

systemTheme.addEventListener('change', function() {
    if (theme == "system") {
        setTheme("system");
    }
});

// === SHORTCUTS ===

// Ctrl+Shift+D for switching theme
document.addEventListener('keydown', function(e) {
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'd') {
    e.preventDefault();
    toggleTheme();

    syncSettingsSelectors();
  }
});

// Ctrl+Shift+F for toggling footer
document.addEventListener('keydown', function(e) {
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'f') {
    e.preventDefault();

    footerHidden = !footerHidden;
    localStorage.setItem("footer", footerHidden);
    footer.hidden = footerHidden;

    syncSettingsSelectors();
  }
});

syncSettingsSelectors = () => {
    if (footerSel) {
        footerSel.checked = localStorage.getItem("footer") === "true";
    }

    if (themeSel) {
        themeSel.value = localStorage.getItem("theme") ?? "light";
    }
};