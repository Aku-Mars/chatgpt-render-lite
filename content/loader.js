(async () => {
  try {
    const src = chrome.runtime.getURL("content/main.js");
    await import(src);
  } catch (err) {
    console.error("[CRL] Failed to load module:", err);
  }
})();
