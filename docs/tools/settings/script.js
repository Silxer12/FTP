var footerSel = document.getElementById("footerSel");
var themeSel = document.getElementById("themeSel");

syncFromStorage();

footerSel.addEventListener('change', (e) => {
    footer.hidden = e.target.checked;
    localStorage.setItem("footer", e.target.checked ? "true" : "false");
});

themeSel.addEventListener('change', (e) => {
    setTheme(e.target.value);
});

window.addEventListener('storage', (e) => {
    syncFromStorage();
});

window.addEventListener('pageshow', (e) => {
    syncFromStorage();
});

document.addEventListener('DOMContentLoaded', () => {
    syncFromStorage();
});

function syncFromStorage() {
    footerSel.checked = localStorage.getItem("footer") === "true";
    themeSel.value = localStorage.getItem("theme") ?? "light";
}