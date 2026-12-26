const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text ?? "" });
const when = new Date(CONFIG.date);
const fmt = o => new Intl.DateTimeFormat("en-GB", { timeZone: CONFIG.timeZone, ...o }).format(when);
const isUrl = u => u.startsWith("https://");

document.title = `${CONFIG.fullName} | Birthday Invitation`;
$$("[data-c]").forEach(n => n.textContent = CONFIG[n.dataset.c]);
CONFIG.message.forEach(t => $("#message").append(el("p", t)));

$$(".cake").forEach(c => c.innerHTML = '<i class="tier t1"></i><i class="tier t2"></i><i class="tier t3"></i>' +
  [85, 117, 149].map(l => `<i class="candle" style="left:${l}px"></i>`).join(""));

const [mainSrc, , cardPos, mainPos = cardPos] = CONFIG.mainPhoto;
Object.assign($("#portrait"), { src: mainSrc, alt: CONFIG.fullName + " dressed as little Krishna" });
$("#portrait").style.objectPosition = mainPos;

[CONFIG.mainPhoto, ...CONFIG.photos].forEach(([src, caption, position]) => {
  const f = el("figure"), img = el("img");
  Object.assign(img, { src, alt: caption, loading: "lazy" });
  img.style.objectPosition = position; f.className = "reveal"; f.tabIndex = 0;
  f.append(img, el("figcaption", caption));
  f.onclick = () => { $("#zoom img").src = src; $("#zoom").showModal(); };
  f.onkeydown = e => { if (e.key === "Enter") f.onclick(); };
  $("#gallery").append(f);
});
$("#zoom").onclick = () => $("#zoom").close();

[["user", "Birthday Person", CONFIG.name],
 ["calendar-days", "Date", fmt({ day: "2-digit", month: "2-digit", year: "numeric" })],
 ["sun", "Day", fmt({ weekday: "long" })],
 ["clock", "Time", CONFIG.timeText],
 ["champagne-glasses", "Venue", CONFIG.venue],
 ["location-dot", "Address", CONFIG.address]].forEach(([icon, label, value]) => {
  const d = el("div"), i = el("i");
  d.className = "reveal"; i.className = "fa-solid fa-" + icon;
  d.append(i, el("dt", label), el("dd", value));
  $("#details").append(d);
});

function tick() {
  const left = when - Date.now();
  const s = Math.floor(left / 1000);
  const html = left > 0
    ? [["Days", s / 86400], ["Hours", s / 3600 % 24], ["Minutes", s / 60 % 60], ["Seconds", s % 60]]
      .map(([l, v]) => `<div><b>${Math.floor(v)}</b>${l}</div>`).join("")
    : "<p>🎉 The celebration has begun. Happy Birthday! 🎂</p>";
  $$(".count").forEach(c => c.innerHTML = html);
}
tick(); setInterval(tick, 1000);

if (isUrl(CONFIG.mapEmbed)) {
  const m = el("iframe");
  Object.assign(m, { src: CONFIG.mapEmbed, title: "Venue map", loading: "lazy" });
  $("#map").append(m);
} else $("#map").append(el("p", "The map will appear here soon."));
$("#directions").href = isUrl(CONFIG.mapLink) ? CONFIG.mapLink
  : "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(CONFIG.venue + " " + CONFIG.address);

$("#wishbtn").onclick = () => {
  $("#bigcake").classList.add("blown");
  $("#wishmsg").textContent = "Your wish is on its way. ✨";
  FX.burst(220);
  setTimeout(() => $("#bigcake").classList.remove("blown"), 4000);
};
const audio = $("#audio"), music = $("#music");
audio.src = CONFIG.music;
music.onclick = () => audio.paused ? audio.play().catch(() => alert("Music file could not be played.")) : audio.pause();
const sync = () => { music.setAttribute("aria-pressed", !audio.paused); music.setAttribute("aria-label", audio.paused ? "Play music" : "Pause music"); };
audio.onplay = audio.onpause = sync;

FX.watch();
