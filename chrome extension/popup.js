document.getElementById("openApp").addEventListener("click", () => {
  chrome.tabs.create({ url: "https://skillconnect.vercel.app/" });
  
});
