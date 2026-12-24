/* Small helpers for short pages: one section at a time, folded answers, and two display choices kept in this
   browser only (bigger text, strong contrast). Nothing is sent anywhere. Without scripts every section shows. */
(function () {
  "use strict";
  var root = document.documentElement;
  var names = ["bigger", "contrast"];
  var each = function (selector, fn, within) { Array.prototype.forEach.call((within || document).querySelectorAll(selector), fn); };

  function read(name) {
    try { return window.localStorage.getItem("mk-" + name) === "1"; } catch (e) { return false; }
  }

  function write(name, on) {
    try {
      if (on) { window.localStorage.setItem("mk-" + name, "1"); } else { window.localStorage.removeItem("mk-" + name); }
    } catch (e) { /* the choice then lasts for this page only */ }
  }

  names.forEach(function (name) { if (read(name)) { root.classList.add(name); } });
  root.classList.add("js");

  function target() { return location.hash ? document.getElementById(location.hash.slice(1)) : null; }

  /* Sections shown one at a time. */
  function showPanel() {
    var panels = document.querySelectorAll(".panel");
    if (!panels.length) { return null; }
    var wanted = target();
    var chosen = panels[0];
    Array.prototype.forEach.call(panels, function (panel) { if (wanted && panel.contains(wanted)) { chosen = panel; } });
    Array.prototype.forEach.call(panels, function (panel) { panel.classList.toggle("on", panel === chosen); });
    var current = null;
    each(".tabs a", function (link) {
      var on = link.getAttribute("href") === "#" + chosen.id;
      if (on) { link.setAttribute("aria-current", "true"); current = link; } else { link.removeAttribute("aria-current"); }
    });
    return current;
  }

  /* A link to a folded part opens it. */
  function openTarget() {
    var wanted = target();
    if (wanted && wanted.tagName === "DETAILS") { wanted.open = true; }
  }

  window.addEventListener("hashchange", function () {
    openTarget();
    var current = showPanel();
    if (current) {
      current.focus({ preventScroll: true });
      current.closest(".tabs").scrollIntoView({ block: "start" });
    }
  });

  window.addEventListener("beforeprint", function () { each("details.fold", function (d) { d.open = true; }); });

  document.addEventListener("DOMContentLoaded", function () {
    each("[data-toggle]", function (button) {
      var name = button.getAttribute("data-toggle");
      button.hidden = false;
      button.setAttribute("aria-pressed", root.classList.contains(name) ? "true" : "false");
      button.addEventListener("click", function () {
        var on = !root.classList.contains(name);
        root.classList.toggle(name, on);
        each('[data-toggle="' + name + '"]', function (same) { same.setAttribute("aria-pressed", on ? "true" : "false"); });
        write(name, on);
      });
    });
    each("[data-open-all]", function (button) {
      button.hidden = false;
      button.addEventListener("click", function () { each("details.fold", function (d) { d.open = true; }); });
    });
    /* The language list and "More" close on Escape or a press elsewhere. */
    each("details.menu, details.langs", function (box) {
      document.addEventListener("click", function (e) { if (box.open && !box.contains(e.target)) { box.open = false; } });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && box.open) { box.open = false; box.querySelector("summary").focus(); }
      });
    });
    openTarget();
    showPanel();
  });
}());
