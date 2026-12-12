
"use strict";

// ==========================================
// J.A.R.V.I.S - FULL ASSISTANT SCRIPT
// Golden Holographic Edition
// ==========================================

// ---------- 1. CANVAS BACKGROUND ----------

const canvas = document.getElementById("bg");
const ctx = canvas ? canvas.getContext("2d") : null;

let W = 0;
let H = 0;
let dpr = 1;
let state = "idle";

const motionQuery = window.matchMedia
  ? window.matchMedia("(prefers-reduced-motion: reduce)")
  : null;

let reduceMotion = motionQuery ? motionQuery.matches : false;
let animationId = null;

const rings = Array.from({ length: 9 }, (_, i) => ({
  r: 0.12 + i * 0.06,
  speed: (i % 2 ? 1 : -1) * (0.15 + Math.random() * 0.35),
  gap: Math.PI * (0.2 + Math.random() * 0.9),
  start: Math.random() * Math.PI * 2,
  width: 1 + Math.random() * 2.5,
  ticks: i % 3 === 0
}));

const sparks = Array.from({ length: 260 }, () => ({
  a: Math.random() * Math.PI * 2,
  d: 0.08 + Math.random() * 0.55,
  s: (Math.random() - 0.5) * 0.25,
  z: Math.random() * 1.6 + 0.4,
  o: Math.random()
}));

function resize() {
  if (!canvas || !ctx) return;

  dpr = Math.min(window.devicePixelRatio || 1, 2);

  W = window.innerWidth;
  H = window.innerHeight;

  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);

  canvas.style.width = W + "px";
  canvas.style.height = H + "px";

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  if (reduceMotion) draw(0);
}

function draw(timestamp) {
  if (!ctx || !canvas) return;

  const t = timestamp / 1000;

  const cx = W / 2;
  const cy = H * 0.42;
  const base = Math.min(W, H) * 0.75;

  const boost =
    state === "listening" ? 1.8 :
    state === "speaking" ? 1.4 : 1;

  const pulse =
    1 + Math.sin(t * (state === "idle" ? 1.2 : 4)) *
    (state === "idle" ? 0.02 : 0.05);

  ctx.clearRect(0, 0, W, H);

  // Background glow
  const gradient = ctx.createRadialGradient(
    cx, cy, 0,
    cx, cy, base * 0.7
  );

  gradient.addColorStop(0, "rgba(255,140,30,.22)");
  gradient.addColorStop(0.5, "rgba(120,50,5,.10)");
  gradient.addColorStop(1, "rgba(0,0,0,0)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  ctx.lineCap = "round";
  ctx.shadowColor = "rgba(255,150,30,.9)";
  ctx.shadowBlur = 14;

  // Holographic rings
  for (const r of rings) {
    const R = r.r * base * pulse;
    const rot = r.start + t * r.speed * boost;

    ctx.strokeStyle =
      `rgba(255,${Math.min(255, (170 + r.r * 120) | 0)},60,.85)`;

    ctx.lineWidth = r.width * (W / 900 + 0.6);

    ctx.beginPath();
    ctx.arc(cx, cy, R, rot, rot + Math.PI * 2 - r.gap);
    ctx.stroke();

    // Ring ticks
    if (r.ticks) {
      ctx.lineWidth = 1;

      for (let k = 0; k < 60; k++) {
        const a = rot + (k / 60) * Math.PI * 2;
        const len = k % 5 === 0 ? 14 : 6;
        const off = 8;

        ctx.beginPath();

        ctx.moveTo(
          cx + Math.cos(a) * (R + off),
          cy + Math.sin(a) * (R + off)
        );

        ctx.lineTo(
          cx + Math.cos(a) * (R + off + len),
          cy + Math.sin(a) * (R + off + len)
        );

        ctx.stroke();
      }
    }
  }

  // Golden sparks
  ctx.shadowBlur = 8;

  for (const p of sparks) {
    p.a += p.s * 0.01 * boost;

    const R = p.d * base;

    const x = cx + Math.cos(p.a) * R;
    const y = cy + Math.sin(p.a) * R;

    const tw =
      0.4 + 0.6 * Math.abs(Math.sin(t * p.z + p.o * 6));

    ctx.fillStyle =
      `rgba(255,${(190 + p.o * 50) | 0},90,${tw})`;

    ctx.fillRect(x, y, p.z * 1.4, p.z * 1.4);
  }

  // Central energy core
  const core = ctx.createRadialGradient(
    cx, cy, 0,
    cx, cy, base * 0.07 * pulse
  );

  core.addColorStop(0, "rgba(255,240,200,1)");
  core.addColorStop(0.4, "rgba(255,180,60,.9)");
  core.addColorStop(1, "rgba(255,120,20,0)");

  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(cx, cy, base * 0.07 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;

  if (!reduceMotion) {
    animationId = requestAnimationFrame(draw);
  }
}

function startAnimation() {
  if (animationId !== null) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }

  if (reduceMotion) {
    draw(0);
  } else {
    animationId = requestAnimationFrame(draw);
  }
}

window.addEventListener("resize", resize);

if (motionQuery) {
  const motionChanged = e => {
    reduceMotion = e.matches;
    startAnimation();
  };

  if (motionQuery.addEventListener) {
    motionQuery.addEventListener("change", motionChanged);
  } else if (motionQuery.addListener) {
    motionQuery.addListener(motionChanged);
  }
}

resize();
startAnimation();


// ==========================================
// 2. ASSISTANT ELEMENTS
// ==========================================

const log = document.getElementById("log");
const statusEl = document.getElementById("status");
const micBtn = document.getElementById("mic");
const langSel = document.getElementById("lang");
const form = document.getElementById("form");
const input = document.getElementById("input");

if (!log || !statusEl || !micBtn || !langSel || !form || !input) {
  console.error("JARVIS: Required HTML elements are missing.");
}

function setStatus(text) {
  if (statusEl) statusEl.textContent = text;
}

// Secure message display
function add(text, who = "ai") {
  if (!log) return;

  const d = document.createElement("div");
  d.className = "msg " + who;
  d.textContent = String(text);

  log.appendChild(d);
  log.scrollTop = log.scrollHeight;
}

// Safe clickable link
function addLink(url, label) {
  if (!log) return;

  const a = document.createElement("a");

  a.href = url;
  a.textContent = label;
  a.target = "_blank";
  a.rel = "noopener noreferrer";

  const d = document.createElement("div");
  d.className = "msg ai";
  d.appendChild(a);

  log.appendChild(d);
  log.scrollTop = log.scrollHeight;
}


// ==========================================
// 3. VOICE OUTPUT
// ==========================================

const hasTTS = "speechSynthesis" in window;

function speak(text) {
  text = String(text);

  add(text, "ai");

  if (!hasTTS) {
    setStatus("Voice output unavailable");
    return;
  }

  speechSynthesis.cancel();

  const u = new SpeechSynthesisUtterance(text);

  u.lang = langSel ? langSel.value : "en-US";
  u.rate = 1;
  u.pitch = 1;
  u.volume = 1;

  const voices = speechSynthesis.getVoices();

  const selectedVoice =
    voices.find(v => v.lang.toLowerCase() === u.lang.toLowerCase()) ||
    voices.find(v =>
      v.lang.toLowerCase().startsWith(u.lang.slice(0, 2).toLowerCase())
    );

  if (selectedVoice) {
    u.voice = selectedVoice;
  }

  u.onstart = () => {
    state = "speaking";
    setStatus("Speaking...");
  };

  u.onend = () => {
    if (state === "speaking") state = "idle";
    setStatus("Ready");
  };

  u.onerror = () => {
    if (state === "speaking") state = "idle";
    setStatus("Voice playback error");
  };

  speechSynthesis.speak(u);
}


// ==========================================
// 4. JOKES
// ==========================================

const jokes = [
  "Why do programmers prefer dark mode? Because light attracts bugs.",
  "I would tell you a UDP joke, but you might not get it.",
  "There are 10 types of people: those who understand binary and those who don't."
];


// ==========================================
// 5. COMMAND MATCHING
// ==========================================

function has(q, words) {
  return words.some(w => {
    const word = w.toLowerCase().trim();

    if (!word) return false;

    // Telugu/Hindi and English phrase support
    return q.includes(word);
  });
}


// ==========================================
// 6. OPEN WEBSITES
// ==========================================

function openOrLink(url, label) {
  try {
    const parsed = new URL(url);

    if (!["https:", "http:"].includes(parsed.protocol)) {
      throw new Error("Invalid URL");
    }

    const w = window.open(parsed.href, "_blank");

    if (w) {
      try {
        w.opener = null;
      } catch {}
    } else {
      addLink(parsed.href, label + " - Tap to open");
    }
  } catch (error) {
    console.error("Open error:", error);
    add("Unable to open this website.", "ai");
  }
}


// ==========================================
// 7. WIKIPEDIA SEARCH
// ==========================================

async function wiki(topic) {
  try {
    const lang = (langSel?.value || "en-US").slice(0, 2);

    const title = encodeURIComponent(
      topic.trim().replace(/\s+/g, "_")
    );

    const url =
      `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${title}`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    let response;

    try {
      response = await fetch(url, {
        signal: controller.signal
      });
    } finally {
      clearTimeout(timeout);
    }

    if (!response.ok) return null;

    const data = await response.json();

    if (!data.extract) return null;

    const sentences =
      data.extract.match(/[^.!?।]+[.!?।]+(\s|$)/g) ||
      [data.extract];

    return sentences.slice(0, 2).join(" ").trim();

  } catch (error) {
    console.warn("Wikipedia error:", error);
    return null;
  }
}


// ==========================================
// 8. SAFE CALCULATOR
// No Function() or eval()
// ==========================================

function safeCalc(expr) {
  if (
    typeof expr !== "string" ||
    expr.length > 120 ||
    !/^[\d\s+\-*/().]+$/.test(expr)
  ) {
    return null;
  }

  try {
    const compact = expr.replace(/\s/g, "");

    const tokens = compact.match(/\d+(?:\.\d+)?|[()+\-*/]/g);

    if (
      !tokens ||
      tokens.join("") !== compact ||
      tokens.length > 100
    ) {
      return null;
    }

    let i = 0;

    function primary() {
      if (tokens[i] === "-") {
        i++;
        return -primary();
      }

      if (tokens[i] === "+") {
        i++;
        return primary();
      }

      if (tokens[i] === "(") {
        i++;

        const value = expression();

        if (tokens[i] !== ")") {
          throw new Error("Missing closing bracket");
        }

        i++;
        return value;
      }

      const token = tokens[i++];

      if (
        token === undefined ||
        !/^\d+(?:\.\d+)?$/.test(token)
      ) {
        throw new Error("Invalid number");
      }

      const value = Number(token);

      if (!Number.isFinite(value)) {
        throw new Error("Invalid value");
      }

      return value;
    }

    function term() {
      let value = primary();

      while (tokens[i] === "*" || tokens[i] === "/") {
        const operator = tokens[i++];
        const next = primary();

        if (operator === "/" && next === 0) {
          throw new Error("Division by zero");
        }

        value =
          operator === "*" ? value * next : value / next;
      }

      return value;
    }

    function expression() {
      let value = term();

      while (tokens[i] === "+" || tokens[i] === "-") {
        const operator = tokens[i++];
        const next = term();

        value =
          operator === "+" ? value + next : value - next;
      }

      return value;
    }

    const result = expression();

    if (i !== tokens.length || !Number.isFinite(result)) {
      return null;
    }

    return Number(result.toFixed(6));

  } catch {
    return null;
  }
}


// ==========================================
// 9. MAIN ASSISTANT COMMANDS
// ==========================================

async function handle(raw) {
  const original = String(raw || "").trim();

  if (!original) return;

  const q = original.toLowerCase();

  add(original, "you");

  // HELLO
  if (has(q, [
    "hello",
    "hi jarvis",
    "hey jarvis",
    "నమస్తే",
    "హలో",
    "नमस्ते"
  ])) {
    return speak("Hello! How can I help you?");
  }

  // TIME
  if (has(q, [
    "what time",
    "time",
    "సమయం",
    "టైం",
    "समय"
  ])) {
    return speak(
      "It is " +
      new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      })
    );
  }

  // DATE
  if (has(q, [
    "today",
    "date",
    "తేదీ",
    "ఈ రోజు",
    "आज",
    "तारीख"
  ])) {
    return speak(
      "Today is " +
      new Date().toLocaleDateString(undefined, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
      })
    );
  }

  // JOKE
  if (has(q, ["joke", "జోక్", "मजाक"])) {
    return speak(
      jokes[Math.floor(Math.random() * jokes.length)]
    );
  }

  // OPEN YOUTUBE
  if (has(q, ["open youtube", "యూట్యూబ్"])) {
    speak("Opening YouTube");
    return openOrLink("https://www.youtube.com", "YouTube");
  }

  // OPEN GOOGLE
  if (has(q, ["open google", "గూగుల్"])) {
    speak("Opening Google");
    return openOrLink("https://www.google.com", "Google");
  }

  // OPEN WHATSAPP
  if (has(q, ["open whatsapp"])) {
    speak("Opening WhatsApp");
    return openOrLink("https://web.whatsapp.com", "WhatsApp");
  }

  // SEARCH
  let match = q.match(
    /^(?:search|google)\s+(?:for\s+)?(.+)$/i
  );

  if (match) {
    const query = original.replace(
      /^(?:search|google)\s+(?:for\s+)?/i,
      ""
    );

    speak("Searching for " + query);

    return openOrLink(
      "https://www.google.com/search?q=" +
      encodeURIComponent(query),
      "Search results"
    );
  }

  // PLAY MUSIC / VIDEO
  match = q.match(/^play\s+(.+)$/i);

  if (match) {
    const song = original.replace(/^play\s+/i, "");

    speak("Playing " + song + " on YouTube");

    return openOrLink(
      "https://www.youtube.com/results?search_query=" +
      encodeURIComponent(song),
      "YouTube results"
    );
  }

  // CALCULATOR
  let expression = original
    .replace(/,/g, "")
    .replace(/[x×]/gi, "*")
    .replace(/÷/g, "/");

  expression = expression.replace(
    /^(?:calculate|what is|what's)\s+/i,
    ""
  ).replace(/\?$/, "").trim();

  if (
    /\d/.test(expression) &&
    /^[\d\s+\-*/().]+$/.test(expression) &&
    /[+\-*/]/.test(expression)
  ) {
    const answer = safeCalc(expression);

    if (answer !== null) {
      return speak("The answer is " + answer);
    }

    return speak("Sorry, I cannot calculate that expression.");
  }

  // WIKIPEDIA
  match = original.match(
    /^(?:who is|who was|what is|what are|tell me about)\s+(.+)\??$/i
  );

  if (match) {
    setStatus("Searching Wikipedia...");

    const answer = await wiki(match[1]);

    if (answer) {
      return speak(answer);
    }
  }

  // FALLBACK SEARCH
  speak("I couldn't find that. Searching the web.");

  openOrLink(
    "https://www.google.com/search?q=" +
    encodeURIComponent(original),
    "Search on Google"
  );
}


// ==========================================
// 10. VOICE RECOGNITION
// ==========================================

const SR =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;

let rec = null;
let listening = false;

if (SR) {
  rec = new SR();

  rec.continuous = false;
  rec.interimResults = false;
  rec.maxAlternatives = 1;

  rec.onstart = () => {
    listening = true;
    state = "listening";

    micBtn?.classList.add("on");
    setStatus("Listening...");
  };

  rec.onresult = event => {
    const result = event.results?.[0]?.[0];

    if (result && result.transcript) {
      handle(result.transcript);
    }
  };

  rec.onerror = event => {
    listening = false;

    if (state === "listening") state = "idle";

    micBtn?.classList.remove("on");

    setStatus("Mic error: " + event.error);

    console.warn("Speech recognition:", event.error);
  };

  rec.onend = () => {
    listening = false;

    if (state === "listening") {
      state = "idle";
    }

    micBtn?.classList.remove("on");

    if (statusEl?.textContent === "Listening...") {
      setStatus("Ready");
    }
  };

} else {
  setStatus(
    "Voice input unsupported. Use Chrome or type commands."
  );
}


// ==========================================
// 11. MICROPHONE BUTTON
// ==========================================

if (micBtn) {
  micBtn.addEventListener("click", () => {
    if (!rec) {
      setStatus("Voice recognition not supported");
      return;
    }

    if (listening) {
      rec.stop();
      return;
    }

    if (hasTTS) {
      speechSynthesis.cancel();
    }

    try {
      rec.lang = langSel?.value || "en-US";
      rec.start();
    } catch (error) {
      console.error("Mic start error:", error);
      setStatus("Unable to start microphone. Try again.");
    }
  });
}


// ==========================================
// 12. TEXT INPUT
// ==========================================

if (form && input) {
  form.addEventListener("submit", event => {
    event.preventDefault();

    const value = input.value.trim();

    if (!value) return;

    input.value = "";

    handle(value);
  });
}


// ==========================================
// 13. VOICE LIST UPDATE
// ==========================================

if (hasTTS) {
  speechSynthesis.onvoiceschanged = () => {
    speechSynthesis.getVoices();
  };
}


// ==========================================
// 14. INITIAL SYSTEM MESSAGE
// ==========================================

add(
  "Systems online. J.A.R.V.I.S is ready. Tap the mic or type a command. Try: What time is it, play Telugu songs, who is Abdul Kalam.",
  "ai"
);

setStatus(
  rec ? "Ready" : "Voice input unavailable - Type a command"
);

console.log("J.A.R.V.I.S System Initialized Successfully.");
  
