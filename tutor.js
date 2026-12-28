const $ = (id) => document.getElementById(id);
const load = (key, fallback) => JSON.parse(localStorage.getItem(key) ?? JSON.stringify(fallback));
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
let channel = null;
let latest = null; // only the newest send may change the status line

function status(text, bad = false) {
  $("status").textContent = text;
  $("status").classList.toggle("bad", bad);
}

async function start() {
  const code = load("code", null);
  channel = code ? await channelFor(code) : null;
  $("pair").hidden = !!code;
  $("app").hidden = !code;
  if (code) drawButtons();
}

async function send(message, name) {
  const id = crypto.randomUUID();
  latest = id;
  status(`Sending "${name}"…`);
  const events = new EventSource(`${RELAY}/${channel.topic}/sse`);
  const timer = setTimeout(() => {
    events.close();
    if (latest === id) status(`Sent "${name}", but his computer hasn't answered. Is it on, with Chrome open? It will still open if he connects within 15 minutes.`, true);
  }, 15000);
  const done = () => { clearTimeout(timer); events.close(); };
  events.onmessage = async (event) => {
    const msg = await unseal(channel.key, JSON.parse(event.data).message);
    if (msg?.type !== "opened" || msg.ref !== id) return;
    done();
    if (latest === id) status(`"${name}" is open on his computer.`);
  };
  // Listen first so a fast answer isn't missed, but don't wait forever.
  await new Promise((go) => { events.addEventListener("open", go); setTimeout(go, 3000); });
  try {
    await publish(channel, { ...message, type: "open", id });
    return true;
  } catch (error) {
    done();
    status(error.message === "too-long" ? "That's too long for one send. Split it in two."
      : error.message === "relay-429" ? "Too many sends in a row. Wait a minute and try again."
      : "Couldn't send. Check your internet and try again.", true);
    return false;
  }
}

function sendPage(item) {
  return send({ url: item.url, title: item.label, note: $("note").value.trim() }, item.label);
}

function drawButtons() {
  const mine = load("buttons", []);
  const make = (text, onclick) => Object.assign(document.createElement("button"), { textContent: text, onclick });
  $("buttons").replaceChildren(...[...mine, ...LIBRARY].map((item, i) => {
    const row = Object.assign(document.createElement("div"), { className: "saved" });
    row.append(make(item.label, () => sendPage(item)));
    if (i < mine.length) {
      const remove = make("Remove", () => { save("buttons", mine.filter((_, n) => n !== i)); drawButtons(); });
      remove.setAttribute("aria-label", `Remove ${item.label}`);
      row.append(remove);
    }
    return row;
  }));
}

$("pair").onsubmit = (event) => {
  event.preventDefault();
  const ok = validCode($("codeIn").value);
  $("pairError").textContent = ok ? "" : "That code doesn't look right. It has 20 letters and numbers.";
  if (ok) { save("code", formatCode($("codeIn").value)); start(); }
};
$("unpair").onclick = () => {
  if (confirm("Disconnect? You'll need the pairing code to connect again.")) { localStorage.removeItem("code"); start(); }
};
$("topic").oninput = () => {
  const text = $("topic").value;
  $("preview").textContent = text.trim() ? resolveTopic(text)?.how ?? "That link doesn't look right." : "";
};
$("topicForm").onsubmit = async (event) => {
  event.preventDefault();
  const item = $("topic").value.trim() && resolveTopic($("topic").value);
  if (!item) return status("Type a topic or paste a link first.", true);
  if (await sendPage(item)) $("note").value = "";
};
$("save").onclick = () => {
  const item = $("topic").value.trim() && resolveTopic($("topic").value);
  if (!item) return status("Type a topic or paste a link first.", true);
  const label = prompt("Name this button", item.label)?.trim();
  if (label) { save("buttons", [{ label, url: item.url }, ...load("buttons", [])]); drawButtons(); }
};

// Base64 and encryption overhead leave about 2,800 bytes for the problems.
const ROOM = 2800;
const used = () => enc.encode(JSON.stringify($("text").value)).length;
$("text").oninput = () => {
  const left = ROOM - used();
  $("room").textContent = left < 0 ? "Too long for one send. Split it in two." : left < 600 ? `About ${left} characters left.` : "";
  $("room").classList.toggle("bad", left < 0);
};
$("textForm").onsubmit = (event) => {
  event.preventDefault();
  const text = $("text").value.trim();
  if (!text) return status("Paste some problems first.", true);
  if (used() > ROOM) return status("That's too long for one send. Split it in two.", true);
  const title = $("title").value.trim() || "Practice problems";
  send({ text, title }, title);
};
start();
