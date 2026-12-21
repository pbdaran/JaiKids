// ---- SETTINGS ----
const WHATSAPP_NUMBER = "917411475487"; // country code + number, no + or spaces
const WEB3FORMS_URL = "https://api.web3forms.com/submit"; // access key goes in index.html
// ------------------

const form = document.getElementById("enquiry");
const statusEl = document.getElementById("status");
document.getElementById("yr").textContent = new Date().getFullYear();
const say = (msg, cls) => { statusEl.textContent = msg; statusEl.className = cls || ""; };

function valid() {
  if (form.checkValidity()) return true;
  form.reportValidity();
  say("Please fill the highlighted fields.", "err");
  return false;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!valid()) return;
  if (form.access_key.value.startsWith("YOUR_")) { say("The form is not connected yet. Please use the WhatsApp button.", "err"); return; }
  const btn = form.querySelector("[type=submit]");
  btn.disabled = true; say("Sending your enquiry...");
  try {
    const res = await fetch(WEB3FORMS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.message || "Failed");
    form.reset();
    say("Thank you! We have received your enquiry and will call you soon.", "ok");
  } catch (err) {
    say("Could not send. Please use the WhatsApp button or call us.", "err");
  } finally { btn.disabled = false; }
});

document.getElementById("wa-send").addEventListener("click", () => {
  if (!valid()) return;
  const f = new FormData(form);
  const text = [
    "Hello Jai Kids, I would like to enquire.",
    `Parent: ${f.get("parent")}`,
    `Phone: ${f.get("phone")}`,
    `Child's age: ${f.get("age")}`,
    `Program: ${f.get("program")}`,
    `Campus: ${f.get("campus")}`,
    `Van transport: ${f.get("transport")}`,
    f.get("message") ? `Message: ${f.get("message")}` : ""
  ].filter(Boolean).join("\n");
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
});

// ---- Photo slideshow: reads the list of photos from images/images.json ----
(function () {
  const stage = document.getElementById("stage");
  if (!stage) return;
  const dotsEl = document.getElementById("dots");
  const FALLBACK = ["annual-day-on-stage.jpg", "fancy-dress-fun.jpg", "learning-letters.jpg", "spacious-play-area.jpg", "yoga-and-circle-time.jpg"];
  const title = (f) => f.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  async function getList() {
    try {
      const r = await fetch("images/images.json", { cache: "no-cache" });
      if (r.ok) { const j = await r.json(); if (Array.isArray(j) && j.length) return j; }
    } catch (e) { /* use fallback */ }
    return FALLBACK;
  }

  getList().then((files) => {
    const n = files.length; let cur = 0, timer = null;
    const slides = files.map((f, i) => {
      const fig = document.createElement("figure"); fig.className = "slide";
      const img = new Image(); img.src = "images/" + encodeURIComponent(f); img.alt = title(f); img.loading = "lazy";
      const cap = document.createElement("figcaption"); cap.textContent = title(f);
      fig.append(img, cap); fig.addEventListener("click", () => go(i)); stage.append(fig); return fig;
    });
    const dots = files.map((f, i) => {
      const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Show photo " + (i + 1));
      b.addEventListener("click", () => go(i)); dotsEl.append(b); return b;
    });
    if (n < 2) { document.getElementById("prev").hidden = document.getElementById("next").hidden = true; dotsEl.hidden = true; }

    function render() {
      slides.forEach((s, i) => {
        let p = ((i - cur) % n + n) % n; if (p > n / 2) p -= n;
        const a = Math.abs(p);
        s.style.setProperty("--p", Math.sign(p) * Math.min(a, 2));
        s.style.setProperty("--s", a === 0 ? 1 : a === 1 ? 0.84 : 0.7);
        s.style.setProperty("--o", a <= 1 ? 1 : 0);
        s.style.setProperty("--z", 3 - Math.min(a, 2));
        s.classList.toggle("on", a === 0);
        s.style.pointerEvents = a <= 1 ? "auto" : "none";
        s.setAttribute("aria-hidden", a === 0 ? "false" : "true");
        dots[i].classList.toggle("on", a === 0);
      });
    }
    function go(i) { cur = ((i % n) + n) % n; render(); }
    const next = () => go(cur + 1), prev = () => go(cur - 1);
    document.getElementById("next").addEventListener("click", next);
    document.getElementById("prev").addEventListener("click", prev);
    stage.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") next(); if (e.key === "ArrowLeft") prev(); });

    let x0 = null;
    stage.addEventListener("pointerdown", (e) => { x0 = e.clientX; stop(); });
    stage.addEventListener("pointerup", (e) => { if (x0 !== null) { const dx = e.clientX - x0; if (dx < -40) next(); else if (dx > 40) prev(); } x0 = null; });

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function start() { if (!reduce && n > 2 && !timer) timer = setInterval(next, 3500); }
    function stop() { clearInterval(timer); timer = null; }
    const box = document.getElementById("carousel");
    box.addEventListener("mouseenter", stop); box.addEventListener("mouseleave", start);
    box.addEventListener("focusin", stop); box.addEventListener("focusout", start);
    render(); start();
  });
})();

// ---- Tap or click a letter of the JAI KIDS name to make it hop ----
document.querySelectorAll(".blocks span").forEach((s) => {
  s.addEventListener("click", () => { s.classList.remove("hop"); void s.offsetWidth; s.classList.add("hop"); });
  s.addEventListener("animationend", (e) => { if (e.animationName === "hop") s.classList.remove("hop"); });
});
