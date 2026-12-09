/* Waterford Discount Meats — eigene Effekte (x-wdm-*), Formular, Abholtage. Ohne Bibliothek. */
(function () {
  "use strict";
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("noanim");
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function seen(el, cb, opt) {
    if (!("IntersectionObserver" in window)) { cb(el); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { cb(e.target); if (!(opt && opt.repeat)) io.unobserve(e.target); } }); }, { threshold: (opt && opt.t) || 0.25 });
    io.observe(el);
  }

  /* x-wdm-neon: blaues Schild flackert an wie eine Leuchtreklame */
  $$('[data-fx~="x-wdm-neon"]').forEach(function (el) {
    if (RM) { el.classList.add("on"); return; }
    var seq = [120, 80, 60, 260, 90, 500], i = 0, on = false;
    function step() { on = !on; el.classList.toggle("on", on); if (i < seq.length) setTimeout(step, seq[i++]); else el.classList.add("on"); }
    setTimeout(step, 700);
  });

  /* x-wdm-sunrise: Sonne geht mit dem Scrollen auf, Uhr läuft auf 6:30 */
  $$('[data-fx~="x-wdm-sunrise"]').forEach(function (el) {
    var disc = el.querySelector(".sun-disc"), hr = el.querySelector(".h-hr"), mn = el.querySelector(".h-min"), tick = false;
    function upd() {
      tick = false;
      var r = el.getBoundingClientRect(), vh = innerHeight;
      var p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height * 0.4)));
      if (RM) p = 1;
      disc.setAttribute("transform", "translate(0 " + (-120 * p).toFixed(1) + ")");
      var mins = 300 + 90 * p; /* 5:00 → 6:30 */
      mn.setAttribute("transform", "rotate(" + ((mins % 60) * 6).toFixed(1) + ")");
      hr.setAttribute("transform", "rotate(" + ((mins / 60) * 30).toFixed(1) + ")");
    }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  });

  /* x-wdm-cleaver: Hackmesser fällt, Linie wird gezogen */
  $$('[data-fx~="x-wdm-cleaver"], [data-fx~="x-wdm-blueband"], [data-fx~="x-wdm-ice"], [data-fx~="x-wdm-paper"], .v-map').forEach(function (el) {
    if (RM) { el.classList.add("in"); return; }
    seen(el, function (t) { t.classList.add("in"); }, { t: 0.4 });
  });

  /* x-wdm-tag: Hängeetiketten schwingen beim Sichtbarwerden + beim Überfahren */
  $$('[data-fx~="x-wdm-tag"]').forEach(function (el, k) {
    function swing() { el.classList.remove("swing"); void el.offsetWidth; el.classList.add("swing"); }
    if (!RM) {
      seen(el, function () { setTimeout(swing, 120 * (k % 3)); }, { t: 0.6 });
      el.parentNode.addEventListener("mouseenter", swing);
    }
  });

  /* x-wdm-frost: beschlagene Scheibe — wegwischen mit Maus/Finger, wird langsam wieder beschlagen */
  $$('[data-fx~="x-wdm-frost"]').forEach(function (el) {
    var cv = el.querySelector("canvas"), ctx = cv.getContext("2d"), W = 0, H = 0, dpr = Math.min(2, devicePixelRatio || 1), wiped = 0, auto = false, last = null;
    function fog(alpha) {
      ctx.globalCompositeOperation = "source-over";
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "rgba(235,242,255," + alpha + ")"); g.addColorStop(1, "rgba(210,222,245," + alpha + ")");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    function size() {
      var r = el.getBoundingClientRect(); W = Math.round(r.width * dpr); H = Math.round(r.height * dpr);
      cv.width = W; cv.height = H; fog(0.62);
      /* Tröpfchen */
      for (var i = 0; i < 260; i++) { ctx.fillStyle = "rgba(255,255,255," + (0.25 + Math.random() * 0.4) + ")"; ctx.beginPath(); ctx.arc(Math.random() * W, Math.random() * H, (0.6 + Math.random() * 2.2) * dpr, 0, 7); ctx.fill(); }
    }
    function wipe(x, y) {
      ctx.globalCompositeOperation = "destination-out";
      var rad = Math.max(46, W / dpr / 14) * dpr;
      if (last) { ctx.lineWidth = rad * 1.6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(x, y); ctx.strokeStyle = "rgba(0,0,0,1)"; ctx.stroke(); }
      var g = ctx.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill();
      last = [x, y];
      if (++wiped > 12) el.classList.add("wiped");
    }
    function pos(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr]; }
    el.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse" || e.buttons) { var p = pos(e); wipe(p[0], p[1]); } });
    el.addEventListener("pointerdown", function (e) { last = null; var p = pos(e); wipe(p[0], p[1]); });
    el.addEventListener("pointerleave", function () { last = null; });
    /* Selbst-Wisch-Geste beim ersten Sichtbarwerden (zeigt die Idee, auch am Handy) */
    function demo() {
      if (auto || RM) return; auto = true; var t0 = performance.now(); last = null;
      (function f(now) { var k = Math.min(1, (now - t0) / 1400); var x = W * (0.08 + 0.84 * k), y = H * (0.5 + 0.28 * Math.sin(k * Math.PI * 2)); wipe(x, y); wipe(x, H - y); if (k < 1) requestAnimationFrame(f); else last = null; })(t0);
    }
    /* langsam wieder beschlagen */
    setInterval(function () { if (document.hidden) return; var r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = "rgba(228,236,252,.035)"; ctx.fillRect(0, 0, W, H); }, 120);
    size(); addEventListener("resize", function () { clearTimeout(el._t); el._t = setTimeout(size, 200); });
    if (RM) { ctx.clearRect(0, 0, W, H); el.classList.add("wiped"); } else seen(el, demo, { t: 0.5 });
  });

  /* x-wdm-cabinet: Schalen antippen → Tafel blendet über, Schalen leuchten nacheinander auf */
  $$('[data-fx~="x-wdm-cabinet"]').forEach(function (el) {
    var bs = $$(".tray-grid button", el), ps = $$(".tp", el), cur = -1, user = false, timer;
    function show(i) {
      if (i === cur) return; cur = i;
      bs.forEach(function (b, k) { b.classList.toggle("on", k === i); b.setAttribute("aria-selected", k === i ? "true" : "false"); });
      ps.forEach(function (p, k) { p.classList.toggle("on", k === i); });
    }
    bs.forEach(function (b, k) {
      b.addEventListener("click", function () { user = true; clearInterval(timer); show(k); });
      b.addEventListener("mouseenter", function () { if (matchMedia("(hover:hover)").matches) { user = true; clearInterval(timer); show(k); } });
    });
    show(3);
    if (!RM) seen(el, function () { var k = 3; timer = setInterval(function () { if (user) return clearInterval(timer); k = (k + 1) % bs.length; show(k); }, 2600); }, { t: 0.4 });
  });

  /* x-wdm-tally + x-wdm-scale: Einkaufsliste mit Waage, füllt das Vorbestell-Formular */
  $$('[data-fx~="x-wdm-tally"]').forEach(function (el) {
    var rows = $$("li", el), needle = el.querySelector(".sc-needle"), arc = el.querySelector(".sc-arc"), n = el.querySelector(".sc-n");
    function upd() {
      var tot = 0, list = [];
      rows.forEach(function (li) { var v = +li.querySelector("output").value || 0; tot += v; if (v) list.push(v + " × " + li.querySelector("span").textContent); });
      var p = Math.min(1, tot / 20);
      if (needle) needle.style.transform = "rotate(" + (-90 + 180 * p) + "deg)";
      if (arc) arc.style.strokeDashoffset = String(1 - p);
      if (n) n.textContent = tot;
      el._list = list;
    }
    rows.forEach(function (li) {
      var o = li.querySelector("output"), bt = li.querySelectorAll("button"); var pre = {"Mince":2,"Snags":2,"Marinated trays":1}[li.querySelector("span").textContent] || 0; o.value = String(pre); o.textContent = pre;
      function set(d) { var v = Math.max(0, Math.min(9, (+o.value || 0) + d)); o.value = String(v); o.textContent = v; o.classList.remove("bump"); void o.offsetWidth; o.classList.add("bump"); if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) {} upd(); }
      bt[0].addEventListener("click", function () { set(-1); }); bt[1].addEventListener("click", function () { set(1); });
    });
    var go = el.querySelector("a.btn");
    go && go.addEventListener("click", function () { var ta = document.getElementById("order"); if (ta && el._list && el._list.length) { ta.value = el._list.join("\n") + " (packs)"; ta.dispatchEvent(new Event("input", { bubbles: true })); } });
    /* Waage wackelt einmal beim Sichtbarwerden */
    if (!RM && needle) seen(el, function () { needle.style.transform = "rotate(-40deg)"; setTimeout(upd, 450); }, { t: 0.4 });
    upd();
  });

  /* x-wdm-xmas: echte Tage bis Weihnachten (Zeitzone Brisbane) */
  $$('[data-fx~="x-wdm-xmas"]').forEach(function (el) {
    var b = el.querySelector("b"), s = el.querySelector("span");
    var now = new Date(new Date().toLocaleString("en-US", { timeZone: "Australia/Brisbane" }));
    var y = now.getFullYear(), x = new Date(y, 11, 25); if (now > new Date(y, 11, 25, 23, 59)) x = new Date(y + 1, 11, 25);
    var d = Math.ceil((x - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
    if (d === 0) { b.textContent = "Today"; s.textContent = "— Merry Christmas"; return; }
    s.textContent = d === 1 ? "day to Christmas" : "days to Christmas";
    if (RM) { b.textContent = d; return; }
    seen(el, function () { var t0 = performance.now(); (function f(t) { var k = Math.min(1, (t - t0) / 1200); b.textContent = Math.round(d * (1 - Math.pow(1 - k, 3)) + (1 - k) * 60); if (k < 1) requestAnimationFrame(f); else b.textContent = d; })(t0); });
  });

  /* Abholtage: die nächsten 10 Tage in Brisbane-Zeit (Laden hat 7 Tage offen) */
  var sel = document.getElementById("pday");
  if (sel) {
    var base = new Date(new Date().toLocaleString("en-US", { timeZone: "Australia/Brisbane" }));
    for (var i = 0; i < 10; i++) {
      var d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
      var t = d.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" });
      var o = document.createElement("option"); o.textContent = (i === 0 ? "Today · " : i === 1 ? "Tomorrow · " : "") + t; o.value = t; sel.appendChild(o);
    }
  }

  /* Formular: AJAX an FormSubmit, Danke-Karte, mailto-Rückfall; ?test sendet nichts */
  var f = document.querySelector(".pre-form");
  if (f) f.addEventListener("submit", function (e) {
    e.preventDefault();
    if (f.querySelector('[name="_honey"]').value) return;
    var name = f.querySelector('[name="name"]'), ph = f.querySelector('[name="phone"]');
    if (!name.value.trim() || !ph.value.trim()) { (name.value.trim() ? ph : name).focus(); return; }
    function done() { $$("[data-fx-step]", f).forEach(function (s) { s.hidden = true; s.style.display = "none"; }); var th = document.getElementById("danke"); th.hidden = false; f.classList.add("sent"); if (window.FX && FX.success) try { FX.success(f); } catch (x) {} }
    if (/[?&]test/.test(location.search)) return done();
    var data = new FormData(f);
    fetch("https://formsubmit.co/ajax/hello@verandafilms.com", { method: "POST", headers: { Accept: "application/json" }, body: data })
      .then(function (r) { if (!r.ok) throw 0; done(); })
      .catch(function () { location.href = "mailto:hello@verandafilms.com?subject=" + encodeURIComponent("Pre-order · Waterford Discount Meats") + "&body=" + encodeURIComponent((f.order.value || "") + "\n" + (f.day.value || "") + "\n" + name.value + " " + ph.value); done(); });
  });
})();
