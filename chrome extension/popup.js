document.getElementById("openApp").addEventListener("click", () => {
  chrome.tabs.create({ url: "https://skill-connect-fnoo.vercel.app/" });
});

document.getElementById("openDashboard").addEventListener("click", () => {
  chrome.tabs.create({ url: "https://skill-connect-fnoo.vercel.app/select" });
});
