:root {
  --bg: #04060a;
  --gold: #ffb23e;
  --amber: #ff7a14;
  --glow: rgba(255, 150, 30, .55);
  --text: #ffe3b8;
  --panel: rgba(12, 8, 2, .55);
}

* { box-sizing: border-box; margin: 0; }

html, body { height: 100%; }

body {
  background: var(--bg);
  color: var(--text);
  font-family: "Rajdhani", "Segoe UI", system-ui, sans-serif;
  overflow: hidden;
}

/* Optional: put your own photo as background.jpg next to index.html
   and uncomment these lines
body {
  background: var(--bg) url("background.jpg") center / cover no-repeat;
}
*/

#bg { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 0; }

.hud {
  position: relative; z-index: 1;
  height: 100%;
  max-width: 720px; margin: 0 auto;
  padding: max(16px, env(safe-area-inset-top)) 16px max(16px, env(safe-area-inset-bottom));
  display: flex; flex-direction: column; gap: 12px;
}

header { display: flex; justify-content: space-between; align-items: center; }

h1 {
  font-size: 1.5rem; font-weight: 600; letter-spacing: .35em;
  color: var(--gold); text-shadow: 0 0 14px var(--glow);
}

select, input {
  background: var(--panel); color: var(--text);
  border: 1px solid rgba(255, 178, 62, .45);
  border-radius: 8px; padding: 10px 12px; font: inherit;
  backdrop-filter: blur(6px);
}
select:focus-visible, input:focus-visible, button:focus-visible {
  outline: 2px solid var(--gold); outline-offset: 2px;
}

#log {
  flex: 1; overflow-y: auto;
  display: flex; flex-direction: column; gap: 8px;
  padding: 4px 2px; scrollbar-width: none;
}
#log::-webkit-scrollbar { display: none; }

.msg {
  max-width: 85%; padding: 10px 14px; border-radius: 10px;
  background: var(--panel); backdrop-filter: blur(6px);
  border: 1px solid rgba(255, 178, 62, .25); line-height: 1.4;
}
.msg.you { align-self: flex-end; border-color: rgba(255, 122, 20, .6); }
.msg.ai { align-self: flex-start; box-shadow: 0 0 18px rgba(255, 140, 30, .15); }
.msg a { color: var(--gold); }

footer { display: grid; grid-template-columns: 1fr auto; gap: 10px; align-items: center; }
#form { display: flex; gap: 8px; grid-column: 1; }
#input { flex: 1; min-width: 0; }

.send {
  background: transparent; color: var(--gold); font: inherit; cursor: pointer;
  border: 1px solid var(--gold); border-radius: 8px; padding: 0 16px;
}
.send:hover { background: rgba(255, 178, 62, .15); }

.mic {
  grid-column: 2; grid-row: 1;
  width: 56px; height: 56px; border-radius: 50%; cursor: pointer;
  background: radial-gradient(circle, rgba(255, 178, 62, .35), rgba(255, 122, 20, .08));
  border: 2px solid var(--gold);
  display: grid; place-items: center;
  box-shadow: 0 0 20px var(--glow);
  transition: transform .15s;
}
.mic:active { transform: scale(.94); }
.mic span {
  width: 14px; height: 22px; border-radius: 8px; background: var(--gold);
}
.mic.on { animation: pulse 1s ease-in-out infinite; background: radial-gradient(circle, rgba(255, 122, 20, .7), rgba(255, 122, 20, .15)); }

@keyframes pulse {
  50% { box-shadow: 0 0 38px 8px var(--glow); transform: scale(1.06); }
}

#status {
  grid-column: 1 / -1; font-size: .85rem; opacity: .7; text-align: center;
}

@media (prefers-reduced-motion: reduce) {
  .mic.on { animation: none; }
}

