# Fix for Settings UI Not Updating

## Root Cause
When keyboard shortcuts run on any page, they modify `localStorage` directly. The `'storage'` event only fires on OTHER tabs, not on the same tab. There's no mechanism to sync changes when viewing a different page.

---

## Solution: Modify shared/script.js toggle functions to find and update settings UI elements

This ensures immediate sync regardless of which page you're on.

### File: docs/shared/script.js

**Add after line 26** (after `window.addEventListener('storage', loadLD);`):

```javascript
// Find settings UI elements and sync with localStorage immediately
const syncSettingsUI = () => {
    const footerSel = document.getElementById("footerSel");
    const themeSel = document.querySelector("#themeSel, [name='theme']")[0];
    
    if (footerSel) {
        footerSel.checked = localStorage.getItem("footer") === "true";
    }
    
    if (themeSel) {
        themeSel.value = localStorage.getItem("theme") ?? "light";
    }
};

// Sync settings UI whenever storage changes or DOM is ready
window.addEventListener('storage', () => {
    loadLD();
    syncSettingsUI();
});

document.addEventListener('DOMContentLoaded', () => {
    syncSettingsUI();
});
```

---

## Alternative: Fix docs/tools/settings/script.js for robustness

This re-syncs whenever the settings page loads and ensures UI matches localStorage.

### File: docs/tools/settings/script.js

**Replace entire file with:**

```javascript
const footerSel = document.getElementById("footerSel");
const themeSel = document.getElementById("themeSel");

// Sync immediately on load
syncFromStorage();

footerSel.addEventListener('change', (e) => {
    footer.hidden = e.target.checked;
    localStorage.setItem("footer", e.target.checked ? "true" : "false");
});

themeSel.addEventListener('change', (e) => {
    setTheme(e.target.value);
});

window.addEventListener('storage', function(e) {
    syncFromStorage();
});

window.addEventListener('pageshow', function(e) {
    syncFromStorage();
});

// Re-sync whenever DOM is ready again
document.addEventListener('DOMContentLoaded', () => {
    syncFromStorage();
});

function syncFromStorage() {
    footerSel.checked = localStorage.getItem("footer") === "true";
    themeSel.value = localStorage.getItem("theme") ?? "light";
    
    const theme = localStorage.getItem("theme");
    if (theme && theme !== "system") {
        document.documentElement.dataset.theme = theme;
    }
}
```

---

## Testing
1. Load home page
2. Press Ctrl+Shift+D to toggle theme
3. Click Settings button in side menu
4. Verify theme dropdown updates immediately
5. Press Ctrl+Shift+F on settings page
6. Check that checkbox updates without reload
