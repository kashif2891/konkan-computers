/* Konkan Computers — tabs, filters, form */
(function () {
  "use strict";

  var WA_NUMBER = "917718931910"; // sales and service

  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab[data-tab]"));
  var panels = Array.prototype.slice.call(document.querySelectorAll(".panel"));
  var glider = document.getElementById("tabGlider");
  var tabBar = document.getElementById("tabs");
  var burger = document.getElementById("burger");

  function placeGlider(btn) {
    if (!glider || !btn) return;
    glider.style.width = btn.offsetWidth + "px";
    glider.style.transform = "translateX(" + btn.offsetLeft + "px)";
  }

  function openTab(name, updateHash) {
    var target = document.querySelector('.panel[data-panel="' + name + '"]');
    if (!target) name = "home";

    panels.forEach(function (p) {
      var on = p.dataset.panel === name;
      p.classList.toggle("is-active", on);
      p.hidden = !on;
    });

    tabs.forEach(function (t) {
      var on = t.dataset.tab === name;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
    });

    var active = tabs.filter(function (t) { return t.dataset.tab === name; })[0];
    if (active && window.innerWidth > 1020) placeGlider(active);

    if (tabBar) tabBar.classList.remove("is-open");
    if (burger) burger.setAttribute("aria-expanded", "false");

    if (updateHash !== false) {
      history.replaceState(null, "", "#" + name);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  tabs.forEach(function (t) {
    t.addEventListener("click", function () { openTab(t.dataset.tab); });
  });

  /* ---- hosting sub sections ---- */
  var subChips = Array.prototype.slice.call(document.querySelectorAll(".chip[data-sub]"));
  var subPanels = Array.prototype.slice.call(document.querySelectorAll(".sub-panel"));

  function showSub(name) {
    subPanels.forEach(function (p) {
      p.classList.toggle("is-active", p.dataset.subPanel === name);
    });
    subChips.forEach(function (c) {
      c.classList.toggle("is-active", c.dataset.sub === name);
    });
  }

  subChips.forEach(function (c) {
    c.addEventListener("click", function () { showSub(c.dataset.sub); });
  });

  // links that point at a section elsewhere on the page
  document.querySelectorAll("[data-tab-link]").forEach(function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      openTab(link.dataset.tabLink);
      if (link.dataset.subLink) showSub(link.dataset.subLink);
    });
  });

  if (burger) {
    burger.addEventListener("click", function () {
      var open = tabBar.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) placeGlider(null);
    });
  }

  window.addEventListener("hashchange", function () {
    var h = (location.hash || "#home").slice(1);
    if (document.querySelector('.panel[data-panel="' + h + '"]')) openTab(h, false);
  });

  window.addEventListener("resize", function () {
    var active = tabs.filter(function (t) { return t.classList.contains("is-active"); })[0];
    if (active && window.innerWidth > 1020) placeGlider(active);
  });

  // first paint
  var start = (location.hash || "#home").slice(1);
  openTab(document.querySelector('.panel[data-panel="' + start + '"]') ? start : "home", false);
  requestAnimationFrame(function () {
    var active = tabs.filter(function (t) { return t.classList.contains("is-active"); })[0];
    placeGlider(active);
  });
  window.addEventListener("load", function () {
    var active = tabs.filter(function (t) { return t.classList.contains("is-active"); })[0];
    placeGlider(active);
  });

  /* ---- laptop filters ---- */
  var chips = Array.prototype.slice.call(document.querySelectorAll(".chip[data-filter]"));
  var products = Array.prototype.slice.call(document.querySelectorAll("#productGrid .product"));

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (c) { c.classList.remove("is-active"); });
      chip.classList.add("is-active");
      var f = chip.dataset.filter;
      products.forEach(function (p) {
        p.classList.toggle("is-hidden", f !== "all" && p.dataset.cat !== f);
      });
    });
  });

  /* ---- product "ask price" ---- */
  document.querySelectorAll("[data-ask]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var model = btn.dataset.ask;
      var msg = "Hello Konkan Computers, I am interested in " + model + ". Please share the price and payment options.";
      window.open("https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg), "_blank");
    });
  });

  /* ---- contact form -> WhatsApp ---- */
  var form = document.getElementById("contactForm");
  var status = document.getElementById("formStatus");

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("cName").value.trim();
      var phone = document.getElementById("cPhone").value.trim();
      var need = document.getElementById("cNeed").value;
      var msg = document.getElementById("cMsg").value.trim();

      if (name.length < 2) { status.textContent = "Please write your name."; return; }
      if (!/^[0-9+\-\s]{10,15}$/.test(phone)) { status.textContent = "Please write a valid phone number."; return; }

      var text =
        "Hello Konkan Computers,\n" +
        "Name: " + name + "\n" +
        "Phone: " + phone + "\n" +
        "Need: " + need +
        (msg ? "\nMessage: " + msg : "");

      status.textContent = "Opening WhatsApp…";
      window.open("https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text), "_blank");
    });
  }

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();

/* ===== background network (blockchain style) ===== */
(function () {
  "use strict";

  var canvas = document.getElementById("netCanvas");
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext("2d");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nodes = [];
  var pulses = [];
  var width = 0;
  var height = 0;
  var rafId = 0;
  var lastTime = 0;

  var LINK_DIST = 150;
  var NAVY = "255,255,255";
  var ORANGE = "255,122,26";

  function randomBetween(min, max) {
    return min + Math.random() * (max - min);
  }

  function buildNodes() {
    var count = Math.round((width * height) / 26000);
    count = Math.max(24, Math.min(78, count));
    nodes = [];
    for (var i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: randomBetween(-0.16, 0.16),
        vy: randomBetween(-0.16, 0.16),
        r: randomBetween(1.3, 2.6),
        hot: Math.random() < 0.16
      });
    }
    pulses = [];
  }

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildNodes();
  }

  function drawLinks() {
    for (var i = 0; i < nodes.length; i++) {
      var a = nodes[i];
      for (var j = i + 1; j < nodes.length; j++) {
        var b = nodes[j];
        var dx = a.x - b.x;
        var dy = a.y - b.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > LINK_DIST) continue;
        var alpha = (1 - dist / LINK_DIST) * 0.17;
        ctx.strokeStyle = "rgba(" + NAVY + "," + alpha.toFixed(3) + ")";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }

  function spawnPulse() {
    if (nodes.length < 2) return;
    var a = nodes[Math.floor(Math.random() * nodes.length)];
    var best = null;
    var bestDist = Infinity;
    for (var i = 0; i < nodes.length; i++) {
      var b = nodes[i];
      if (b === a) continue;
      var d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < bestDist) { bestDist = d; best = b; }
    }
    if (best && bestDist < LINK_DIST) {
      pulses.push({ a: a, b: best, t: 0, speed: randomBetween(0.006, 0.012) });
    }
  }

  function drawPulses() {
    for (var i = pulses.length - 1; i >= 0; i--) {
      var p = pulses[i];
      p.t += p.speed;
      if (p.t >= 1) { pulses.splice(i, 1); continue; }
      var x = p.a.x + (p.b.x - p.a.x) * p.t;
      var y = p.a.y + (p.b.y - p.a.y) * p.t;
      var glow = ctx.createRadialGradient(x, y, 0, x, y, 9);
      glow.addColorStop(0, "rgba(" + ORANGE + ",0.85)");
      glow.addColorStop(1, "rgba(" + ORANGE + ",0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(" + ORANGE + ",0.95)";
      ctx.beginPath();
      ctx.arc(x, y, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawNodes() {
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      ctx.fillStyle = n.hot
        ? "rgba(" + ORANGE + ",0.75)"
        : "rgba(" + NAVY + ",0.42)";
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function step(dt) {
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      n.x += n.vx * dt * 0.06;
      n.y += n.vy * dt * 0.06;
      if (n.x < -20) n.x = width + 20;
      if (n.x > width + 20) n.x = -20;
      if (n.y < -20) n.y = height + 20;
      if (n.y > height + 20) n.y = -20;
    }
  }

  function render(time) {
    var dt = lastTime ? Math.min(time - lastTime, 48) : 16;
    lastTime = time;

    step(dt);
    ctx.clearRect(0, 0, width, height);
    drawLinks();
    drawNodes();
    drawPulses();

    if (!reduceMotion && Math.random() < 0.02) spawnPulse();
    rafId = window.requestAnimationFrame(render);
  }

  function start() {
    if (rafId) return;
    lastTime = 0;
    rafId = window.requestAnimationFrame(render);
  }

  function stop() {
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = 0;
  }

  resize();

  if (reduceMotion) {
    ctx.clearRect(0, 0, width, height);
    drawLinks();
    drawNodes();
  } else {
    start();
  }

  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      resize();
      if (reduceMotion) {
        ctx.clearRect(0, 0, width, height);
        drawLinks();
        drawNodes();
      }
    }, 180);
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else if (!reduceMotion) start();
  });

  // some embedded browsers resize the view without a window resize event
  if (window.ResizeObserver) {
    var lastWidth = width;
    var observer = new ResizeObserver(function () {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        resize();
        if (reduceMotion) {
          ctx.clearRect(0, 0, width, height);
          drawLinks();
          drawNodes();
        }
      }, 120);
    });
    observer.observe(document.documentElement);
  }
})();
