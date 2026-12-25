/*!
 * HelloKalku embed loader. Paste on any page:
 *
 *   <div data-hellokalku="home-loan" data-lang="ms" data-ref="your-code"></div>
 *   <script src="https://hellokalku.com/embed.js" async></script>
 *
 * Widgets: home-loan, asb. Languages: ms (default), en. data-ref is the code
 * HelloKalku gives a partner; it may be left out.
 *
 * The script turns each element into an iframe and keeps a plain link to
 * HelloKalku under it. It reads nothing from the host page and sets no cookies.
 */
(function () {
  "use strict";
  var ORIGIN = "https://hellokalku.com";
  var WIDGETS = { "home-loan": "/housing-loan", asb: "/asb-dividend" };
  var LABELS = {
    "home-loan": { ms: "Kalkulator pinjaman rumah oleh HelloKalku", en: "Home loan calculator by HelloKalku" },
    asb: { ms: "Kalkulator dividen ASB oleh HelloKalku", en: "ASB dividend calculator by HelloKalku" },
  };
  var frames = [];

  function cleanRef(raw) {
    var ref = String(raw || "").trim().toLowerCase();
    return /^[a-z0-9][a-z0-9-]{1,39}$/.test(ref) ? ref : "";
  }

  function mount(el) {
    if (el.getAttribute("data-hellokalku-ready")) return;
    var widget = el.getAttribute("data-hellokalku");
    if (!WIDGETS.hasOwnProperty(widget)) return;
    el.setAttribute("data-hellokalku-ready", "1");
    var lang = el.getAttribute("data-lang") === "en" ? "en" : "ms";
    var ref = cleanRef(el.getAttribute("data-ref"));

    var src = ORIGIN + "/embed/" + widget + "?lang=" + lang + (ref ? "&ref=" + encodeURIComponent(ref) : "");
    var frame = document.createElement("iframe");
    frame.src = src;
    frame.title = LABELS[widget][lang];
    frame.loading = "lazy";
    frame.setAttribute("scrolling", "no");
    frame.style.cssText = "width:100%;max-width:520px;height:560px;border:0;display:block;color-scheme:normal;";

    // Keep (or add) a plain link so the page credits HelloKalku without JavaScript too.
    var link = el.querySelector("a[href^='" + ORIGIN + "']");
    if (!link) {
      link = document.createElement("a");
      link.href = ORIGIN + "/" + lang + WIDGETS[widget];
      link.textContent = LABELS[widget][lang];
      el.appendChild(link);
    }
    link.style.cssText = "display:block;font:12px/1.4 system-ui,sans-serif;color:#64748b;margin-top:4px;";
    el.insertBefore(frame, el.firstChild);
    frames.push(frame);
  }

  window.addEventListener("message", function (event) {
    if (event.origin !== ORIGIN) return;
    var data = event.data;
    if (!data || data.type !== "hellokalku:resize") return;
    var height = Number(data.height);
    if (!(height > 100 && height < 4000)) return;
    for (var i = 0; i < frames.length; i++) {
      if (frames[i].contentWindow === event.source) frames[i].style.height = height + "px";
    }
  });

  function mountAll() {
    var nodes = document.querySelectorAll("[data-hellokalku]");
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountAll);
  else mountAll();
})();
