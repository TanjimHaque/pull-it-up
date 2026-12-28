chrome.storage.local.get("work").then(({ work }) => {
  document.title = work?.title || "Practice";
  document.getElementById("title").textContent = document.title;
  document.getElementById("text").textContent = work?.text || "Nothing here yet.";
});
