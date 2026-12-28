// Runs on the student's computer: waits for messages and opens them.
importScripts("shared.js");

let socket = null;
let pinger = null;
let queue = Promise.resolve();
let connecting = false;

async function connect() {
  if (connecting || (socket && socket.readyState <= WebSocket.OPEN)) return;
  connecting = true;
  try {
    const { role, code, paused } = await chrome.storage.local.get(["role", "code", "paused"]);
    if (role !== "student" || !code || paused) return;
    const channel = await channelFor(code);
    const since = Math.floor((Date.now() - MAX_AGE_MS) / 1000);
    const ws = new WebSocket(`${RELAY.replace(/^http/, "ws")}/${channel.topic}/ws?since=${since}`);
    socket = ws;
    ws.onopen = () => {
      chrome.storage.local.set({ online: true });
      clearInterval(pinger);
      // Chrome stops an idle worker after 30 seconds; traffic keeps it awake.
      pinger = setInterval(() => ws.readyState === WebSocket.OPEN && ws.send("ping"), 20000);
    };
    ws.onmessage = (event) => {
      queue = queue.then(() => receive(channel, event.data)).catch(console.error);
    };
    ws.onclose = () => {
      if (socket !== ws) return;
      socket = null;
      clearInterval(pinger);
      chrome.storage.local.set({ online: false });
      setTimeout(connect, 5000);
    };
  } finally {
    connecting = false;
  }
}

function disconnect() {
  const old = socket;
  socket = null;
  clearInterval(pinger);
  old?.close();
  chrome.storage.local.set({ online: false });
}

async function receive(channel, raw) {
  const event = JSON.parse(raw);
  if (event.event !== "message") return;
  const msg = await unseal(channel.key, event.message);
  if (!msg || msg.type !== "open" || Math.abs(Date.now() - msg.at) > MAX_AGE_MS) return;

  const { seen = [], paused } = await chrome.storage.local.get(["seen", "paused"]);
  if (paused || seen.includes(msg.id)) return;
  await chrome.storage.local.set({ seen: [...seen, msg.id].slice(-200) });

  let url;
  if (msg.text) {
    await chrome.storage.local.set({ work: { title: msg.title, text: msg.text } });
    url = chrome.runtime.getURL(`work.html?${msg.id}`);
  } else {
    url = webUrl(msg.url);
  }
  if (!url) return;

  await openTab(url);
  chrome.notifications.create({
    type: "basic",
    iconUrl: "icon.png",
    title: msg.title || "Time to practice",
    message: msg.note || "Your tutor opened this for you.",
  });
  await publish(channel, { type: "opened", ref: msg.id });
}

async function openTab(url) {
  try {
    const tab = await chrome.tabs.create({ url, active: true });
    await chrome.windows.update(tab.windowId, { focused: true });
  } catch {
    await chrome.windows.create({ url, focused: true }); // Chrome running with no window
  }
}

chrome.storage.onChanged.addListener((changes) => {
  if (changes.role || changes.code || changes.paused) {
    disconnect();
    connect();
  }
});
chrome.alarms.onAlarm.addListener(connect);
chrome.runtime.onStartup.addListener(connect);
chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === "install") chrome.tabs.create({ url: "setup.html" });
});
chrome.action.onClicked.addListener(async () => {
  const { role } = await chrome.storage.local.get("role");
  chrome.tabs.create({ url: role === "tutor" ? "index.html" : "setup.html" });
});
chrome.alarms.create("reconnect", { periodInMinutes: 0.5 });
connect();
