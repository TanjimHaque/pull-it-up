const $ = (id) => document.getElementById(id);
const store = chrome.storage.local;

async function render() {
  const { role, code, paused, online } = await store.get(["role", "code", "paused", "online"]);
  const student = role === "student";
  $("choose").hidden = student;
  $("paired").hidden = !student;
  if (!student) return;
  $("code").textContent = code;
  $("state").textContent = paused ? "Paused. Nothing will open."
    : online ? "Connected and waiting for the tutor." : "Connecting…";
  $("pause").textContent = paused ? "Resume" : "Pause";
}

$("student").onclick = () => store.set({ role: "student", code: newCode(), paused: false });
$("tutor").onclick = async () => {
  await store.set({ role: "tutor" });
  location.href = "index.html";
};
$("pause").onclick = async () => store.set({ paused: !(await store.get("paused")).paused });
$("renew").onclick = () => {
  if (confirm("The old code will stop working. Make a new one?")) store.set({ code: newCode() });
};
$("reset").onclick = () => {
  if (confirm("Unpair this computer?")) store.remove(["role", "code", "paused", "work"]);
};
chrome.storage.onChanged.addListener(render);
render();
