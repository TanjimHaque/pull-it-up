// Used by the student's extension and by the tutor's page.
// The pairing code is the only secret. It picks the relay channel and encrypts
// every message, so the relay can neither read nor forge what is sent.
const RELAY = "https://ntfy.sh";
const MAX_BYTES = 4096; // the relay's limit for one message
const MAX_AGE_MS = 15 * 60 * 1000;
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 letters, none that look alike

const enc = new TextEncoder();
const dec = new TextDecoder();
const toB64 = (bytes) => btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(""));
const fromB64 = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

function newCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(20));
  return formatCode(Array.from(bytes, (b) => ALPHABET[b % 32]).join(""));
}
const cleanCode = (code) => code.toUpperCase().replace(/[^A-Z0-9]/g, "");
const formatCode = (code) => cleanCode(code).replace(/(.{4})(?=.)/g, "$1-");
const validCode = (code) => new RegExp(`^[${ALPHABET}]{20}$`).test(cleanCode(code));

async function channelFor(code) {
  const hash = async (label) =>
    new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(label + cleanCode(code))));
  const topic = Array.from(await hash("pull-it-up:topic:"), (b) => b.toString(16).padStart(2, "0"))
    .join("").slice(0, 40);
  const key = await crypto.subtle.importKey("raw", await hash("pull-it-up:key:"), "AES-GCM", false,
    ["encrypt", "decrypt"]);
  return { topic, key };
}

async function seal(key, message) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(JSON.stringify(message))));
  const all = new Uint8Array(12 + data.length);
  all.set(iv);
  all.set(data, 12);
  return toB64(all);
}

// Returns null for anything not made with this pairing code.
async function unseal(key, text) {
  try {
    const all = fromB64(text);
    const data = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: all.slice(0, 12) }, key, all.slice(12));
    return JSON.parse(dec.decode(data));
  } catch {
    return null;
  }
}

async function publish(channel, message) {
  const body = await seal(channel.key, { id: crypto.randomUUID(), at: Date.now(), ...message });
  if (body.length > MAX_BYTES) throw new Error("too-long");
  const res = await fetch(`${RELAY}/${channel.topic}`, { method: "POST", body });
  if (!res.ok) throw new Error(`relay-${res.status}`);
}

function webUrl(text) {
  try {
    const url = new URL(text);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}
