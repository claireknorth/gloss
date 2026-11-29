"use strict";
(() => {
  // extension/src/browser.ts
  function browser() {
    return globalThis.chrome;
  }

  // extension/src/popup.ts
  var autoBox = document.querySelector("#auto");
  var keyInput = document.querySelector("#key");
  var keyState = document.querySelector("#key-state");
  var status = document.querySelector("#status");
  var brief = document.querySelector("#brief");
  var standard = document.querySelector("#standard");
  var save = document.querySelector("#save");
  var clear = document.querySelector("#clear");
  var depth = "standard";
  var savedKey = "";
  function paintDepth() {
    brief.classList.toggle("on", depth === "brief");
    standard.classList.toggle("on", depth === "standard");
  }
  function paintKey() {
    keyState.textContent = savedKey ? "A key is saved in this extension. Paste a new one to replace it." : "No key saved yet. Highlights will ask you to add one.";
    clear.hidden = !savedKey;
  }
  brief.addEventListener("click", () => {
    depth = "brief";
    paintDepth();
  });
  standard.addEventListener("click", () => {
    depth = "standard";
    paintDepth();
  });
  save.addEventListener("click", () => {
    const typed = keyInput.value.trim();
    const apiKey = typed || savedKey;
    void browser().storage.local.set({ apiKey, auto: autoBox.checked, depth }).then(() => {
      savedKey = apiKey;
      keyInput.value = "";
      paintKey();
      status.textContent = "Saved.";
    }).catch(() => {
      status.textContent = "Couldn't save.";
    });
  });
  clear.addEventListener("click", () => {
    void browser().storage.local.remove(["apiKey"]).then(() => {
      savedKey = "";
      keyInput.value = "";
      paintKey();
      status.textContent = "Key removed.";
    }).catch(() => {
      status.textContent = "Couldn't remove the key.";
    });
  });
  void browser().storage.local.get(["apiKey", "auto", "depth"]).then((items) => {
    savedKey = typeof items.apiKey === "string" ? items.apiKey : "";
    autoBox.checked = items.auto !== false;
    depth = items.depth === "brief" ? "brief" : "standard";
    paintDepth();
    paintKey();
  }).catch(() => {
    status.textContent = "Couldn't read saved settings.";
  });
})();
