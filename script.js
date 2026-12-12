// ---------- Background: golden holographic rings ----------
const canvas = document.getElementById("bg");
const ctx = canvas.getContext("2d");
let W, H, state = "idle"; // idle | listening | speaking
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = canvas.width = innerWidth * dpr;
  H = canvas.height = innerHeight * dpr;
}
addEventListener("resize", resize);
resize();

const rings = Array.from({ length: 9 }, (_, i) => ({
  r: 0.12 + i * 0.06,
  speed: (i % 2 ? 1 : -1) * (0.15 + Math.random() * 0.35),
  gap: Math.PI * (0.2 + Math.random() * 0.9),
  start: Math.random() * Math.PI * 2,
  width: 1 + Math.random() * 2.5,
  ticks: i % 3 === 0,
}));
const sparks = Array.from({ length: 260 }, () => ({
  a: Math.random() * Math.PI * 2,
  d: 0.08 + Math.random() * 0.55,
  s: (Math.random() - 0.5) * 0.25,
  z: Math.random() * 1.6 + 0.4,
  o: Math.random(),
}));

function draw(t) {
  t /= 1000;
  const cx = W / 2, cy = H * 0.42, base = Math.min(W, H) * 0.75;
  const boost = state === "listening" ? 1.8 : state === "speaking" ? 1.4 : 1;
  const pulse = 1 + Math.sin(t * (state === "idle" ? 1.2 : 4)) * (state === "idle" ? 0.02 : 0.05);

  ctx.clearRect(0, 0, W, H);
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, base * 0.7);
  g.addColorStop(0, "rgba(255,140,30,.22)");
  g.addColorStop(0.5, "rgba(120,50,5,.10)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  ctx.lineCap = "round";
  ctx.shadowColor = "rgba(255,150,30,.9)";
  ctx.shadowBlur = 14;

  for (const r of rings) {
    const R = r.r * base * pulse;
    const rot = r.start + t * r.speed * boost;
    ctx.strokeStyle = `rgba(255,${170 + r.r * 120 | 0},60,.85)`;
    ctx.lineWidth = r.width * (W / 900 + 0.6);
    ctx.beginPath();
    ctx.arc(cx, cy, R, rot, rot + Math.PI * 2 - r.gap);
    ctx.stroke();
    if (r.ticks) {
      ctx.lineWidth = 1;
      for (let k = 0; k < 60; k++) {
        const a = rot + (k / 60) * Math.PI * 2;
        const len = k % 5 === 0 ? 14 : 6;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (R + 8), cy + Math.sin(a) * (R + 8));
        ctx.lineTo(cx + Math.cos(a) * (R + 8 + len), cy + Math.sin(a) * (R + 8 + len));
        ctx.stroke();
      }
    }
  }

  ctx.shadowBlur = 8;
  for (const p of sparks) {
    p.a += p.s * 0.01 * boost;
    const R = p.d * base;
    const x = cx + Math.cos(p.a) * R, y = cy + Math.sin(p.a) * R;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * p.z + p.o * 6));
    ctx.fillStyle = `rgba(255,${190 + p.o * 50 | 0},90,${tw})`;
    ctx.fillRect(x, y, p.z * 1.4, p.z * 1.4);
  }

  // core
  const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, base * 0.07 * pulse);
  core.addColorStop(0, "rgba(255,240,200,1)");
  core.addColorStop(0.4, "rgba(255,180,60,.9)");
  core.addColorStop(1, "rgba(255,120,20,0)");
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(cx, cy, base * 0.07 * pulse, 0, Math.PI * 2);
  ctx.fill();

  if (!reduceMotion) requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
if (reduceMotion) setInterval(() => draw(performance.now()), 1000);

// ---------- Assistant ----------
const log = document.getElementById("log");
const statusEl = document.getElementById("status");
const micBtn = document.getElementById("mic");
const langSel = document.getElementById("lang");
const form = document.getElementById("form");
const input = document.getElementById("input");

function add(text, who, html = false) {
  const d = document.createElement("div");
  d.className = "msg " + who;
  if (html) d.innerHTML = text; else d.textContent = text;
  log.appendChild(d);
  log.scrollTop = log.scrollHeight;
}

function speak(text) {
  add(text, "ai");
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = langSel.value;
  const v = speechSynthesis.getVoices().find(v => v.lang === langSel.value) ||
            speechSynthesis.getVoices().find(v => v.lang.startsWith(langSel.value.slice(0, 2)));
  if (v) u.voice = v;
  u.onstart = () => { state = "speaking"; statusEl.textContent = "Speaking…"; };
  u.onend = () => { state = "idle"; statusEl.textContent = "Ready"; };
  speechSynthesis.speak(u);
}

const jokes = [
  "Why do programmers prefer dark mode? Because light attracts bugs.",
  "I would tell you a UDP joke, but you might not get it.",
  "There are 10 types of people: those who understand binary and those who don't."
];

const has = (q, words) => words.some(w => q.includes(w));

async function wiki(topic) {
  try {
    const lang = langSel.value.slice(0, 2);
    const r = await fetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic)}`);
    if (!r.ok) throw 0;
    const j = await r.json();
    return j.extract ? j.extract.split(". ").slice(0, 2).join(". ") + "." : null;
  } catch { return null; }
}

async function handle(raw) {
  const q = raw.toLowerCase().trim();
  if (!q) return;
  add(raw, "you");

  if (has(q, ["hello", "hi jarvis", "hey jarvis", "నమస్తే", "హలో", "नमस्ते"]))
    return speak("Hello! How can I help you?");

  if (has(q, ["time", "సమయం", "టైం", "समय"]))
    return speak("It is " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));

  if (has(q, ["date", "today", "తేదీ", "ఈ రోజు", "तारीख"]))
    return speak("Today is " + new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" }));

  if (has(q, ["joke", "జోక్"]))
    return speak(jokes[Math.floor(Math.random() * jokes.length)]);

  if (has(q, ["open youtube", "యూట్యూబ్"])) {
    speak("Opening YouTube"); return open("https://www.youtube.com", "_blank");
  }
  if (has(q, ["open google", "గూగుల్"])) {
    speak("Opening Google"); return open("https://www.google.com", "_blank");
  }
  if (has(q, ["open whatsapp"])) {
    speak("Opening WhatsApp"); return open("https://web.whatsapp.com", "_blank");
  }

  let m = q.match(/^(?:search|google)\s+(?:for\s+)?(.+)/);
  if (m) {
    speak("Searching for " + m[1]);
    return open("https://www.google.com/search?q=" + encodeURIComponent(m[1]), "_blank");
  }

  m = q.match(/^(?:play)\s+(.+)/);
  if (m) {
    speak("Playing " + m[1] + " on YouTube");
    return open("https://www.youtube.com/results?search_query=" + encodeURIComponent(m[1]), "_blank");
  }

  m = q.match(/^(?:calculate|what is|what's)?\s*([\d\s+\-*/().x×÷]+)$/);
  if (m && /\d/.test(m[1]) && /[+\-*/x×÷]/.test(m[1])) {
    try {
      const expr = m[1].replace(/[x×]/g, "*").replace(/÷/g, "/");
      return speak("The answer is " + Function(`"use strict";return (${expr})`)());
    } catch {}
  }

  m = q.match(/^(?:who is|who was|what is|what are|tell me about)\s+(.+)/);
  if (m) {
    const ans = await wiki(m[1].replace(/\?$/, ""));
    if (ans) return speak(ans);
  }

  speak("I couldn't find that, so here is a web search.");
  open("https://www.google.com/search?q=" + encodeURIComponent(raw), "_blank");
}

// ---------- Voice input ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec, listening = false;

if (SR) {
  rec = new SR();
  rec.interimResults = false;
  rec.onstart = () => { listening = true; state = "listening"; micBtn.classList.add("on"); statusEl.textContent = "Listening…"; };
  rec.onend = () => { listening = false; if (state === "listening") state = "idle"; micBtn.classList.remove("on"); if (statusEl.textContent === "Listening…") statusEl.textContent = "Ready"; };
  rec.onerror = e => { statusEl.textContent = "Mic error: " + e.error; };
  rec.onresult = e => handle(e.results[0][0].transcript);
} else {
  statusEl.textContent = "Voice input not supported here. Use Chrome, or type commands.";
}

micBtn.addEventListener("click", () => {
  if (!rec) return;
  speechSynthesis.cancel();
  if (listening) return rec.stop();
  rec.lang = langSel.value;
  rec.start();
});

form.addEventListener("submit", e => {
  e.preventDefault();
  const v = input.value;
  input.value = "";
  handle(v);
});

speechSynthesis.onvoiceschanged = () => {};
add("Systems online. Tap the mic or type a command. Try: “what time is it”, “play Telugu songs”, “who is Abdul Kalam”.", "ai");
    
