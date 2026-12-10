/* Konkan Computers — tabs, filters, form */
(function () {
  "use strict";

  var WA_NUMBER = "919876543210"; // change to the real shop number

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

  // links that point at a section elsewhere on the page
  document.querySelectorAll("[data-tab-link]").forEach(function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      openTab(link.dataset.tabLink);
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
      var msg = "Hello Konkan Computers, I want a price for " + model + ".";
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
