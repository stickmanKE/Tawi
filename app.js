/* app.js — reads config.js, loads the chosen theme, builds the page. No need to edit. */
(function () {
  var C = window.LINKTREE || {}, P = C.profile || {}, K = C.contact || {}, F = C.features || {};
  var n = 0, root = document.documentElement;

  /* ---- theme ---- */
  var theme = (new URLSearchParams(location.search).get("theme") || C.theme || "starter").replace(/[^\w-]/g, "");
  root.setAttribute("data-linktree", theme);
  var link = document.getElementById("theme-css");
  var show = function () { root.classList.add("ready"); };
  link.onload = link.onerror = show; setTimeout(show, 1500);
  link.href = "themes/" + theme + ".css";

  /* ---- tiny DOM helper (text is always inserted as text: no HTML injection) ---- */
  function h(tag, attrs, kids) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) { var v = attrs[k]; if (v == null || v === false) continue;
      if (k === "class") e.className = v; else if (k === "text") e.textContent = v; else e.setAttribute(k, v === true ? "" : v); }
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  function L(e) { e.classList.add("line"); e.style.setProperty("--i", Math.min(n++, 16)); return e; }
  /* optional picture: returns null when no path is given; drops itself if the file can't load */
  function pic(src, cls, alt) {
    if (!src) return null;
    var i = h("img", { "class": cls, src: src, alt: alt || "", loading: "lazy", decoding: "async" });
    i.addEventListener("error", function () { i.remove(); });
    return i;
  }
  /* links only ever go to pages, mail, phone or this page: never to script */
  function safe(u) { return /^\s*(javascript|data|vbscript):/i.test(u || "") ? "#" : u || "#"; }
  function ext(href) { return /^https?:/.test(href) ? { target: "_blank", rel: "noopener" } : {}; }
  var $ = function (id) { return document.getElementById(id); };

  /* ---- build ---- */
  var card = h("article", { "class": "card" }), main = $("app"), HD = C.headings || {};
  var projects = C.projects || [], services = C.services || [], quotes = C.testimonials || [];
  /* With projects the page gets a second column on desktop: .side (who you are) + .body (your work).
     Without them everything goes straight into .card, exactly as before. */
  var wide = projects.length > 0, side = card, body = card;
  if (wide) { root.classList.add("wide"); side = card.appendChild(h("div", { "class": "side" })); body = card.appendChild(h("div", { "class": "body" })); }
  var hasContact = !!(K.whatsapp || K.email || K.dm);
  if (C.stamp) side.appendChild(h("div", { "class": "stamp", "aria-hidden": "true" }, [h("div", {}, [C.stamp.top || "", h("b", { text: C.stamp.main || "" }), C.stamp.bottom || ""])]));

  var name = P.name || "", hl = P.highlight || "";
  var logo = h("h1", { "class": "logo" }, hl && name.indexOf(hl) === 0 ? [h("span", { text: hl }), name.slice(hl.length)] : [name]);
  side.appendChild(L(h("header", { "class": "top" }, [pic(P.avatar, "avatar", P.owner || P.name), logo, P.tagline && h("p", { "class": "sub", text: P.tagline })])));

  var M = C.meta || {}, ml = M.lines || [];
  var d = new Date(), p2 = function (x) { return String(x).padStart(2, "0"); };
  if (M.ref) side.appendChild(L(h("div", { "class": "meta" }, [
    h("span", { text: M.ref + " #" + String((d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate()) % 10000).padStart(4, "0") }),
    h("span", { text: p2(d.getDate()) + "/" + p2(d.getMonth() + 1) + "/" + d.getFullYear() + " " + p2(d.getHours()) + ":" + p2(d.getMinutes()) })])));
  if (ml.length) side.appendChild(L(h("div", { "class": "meta meta2" }, ml.map(function (t) { return h("span", { text: t }); }))));

  var rule = function (to) { (to || body).appendChild(L(h("hr", { "class": "rule" }))); };
  rule(side);
  if (P.intro) side.appendChild(L(h("p", { "class": "intro", text: P.intro })));

  /* availability badge + action buttons, each switched on in config.js */
  var av = typeof P.available === "string" ? { label: P.available } : P.available;
  if (av && av.label) side.appendChild(L(h("p", { "class": "avail" + (av.busy ? " busy" : ""), text: av.label })));
  var acts = h("div", { "class": "acts" });
  function act(label, cls, fn) { var x = h("button", { type: "button", "class": cls, text: label }); x.addEventListener("click", fn); acts.appendChild(x); return x; }
  if (F.hire && hasContact) act(K.button || "Hire me", "act main", function () { goContact(); });
  if (F.save) act("Save contact", "act", saveContact);
  if (F.share) act("Share", "act", openShare);
  if (acts.children.length) side.appendChild(L(acts));
  if (P.intro && !wide) rule();

  /* ---- sections ---- */
  var others = projects.length + services.length + quotes.length > 0;
  function head(key, text) { body.appendChild(L(h("h2", { "class": "sec", text: HD[key] || text }))); }
  function cover(p) {   /* the picture, or a typographic cover when there is none */
    var box = h("span", { "class": "cover", "aria-hidden": "true" }, [h("b", { text: (p.title || "?").charAt(0) })]);
    if (p.color) box.style.setProperty("--c", p.color);
    var i = pic(p.image, "", ""); if (i) box.appendChild(i);
    return box;
  }
  var SECTIONS = {
    projects: function () {
      if (!projects.length) return;
      head("projects", "Selected work");
      var types = projects.map(function (p) { return p.type; }).filter(function (t, i, a) { return t && a.indexOf(t) === i; });
      var grid = h("div", { "class": "work" }), used = {};
      projects.forEach(function (p, i) {
        var slug = (p.title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "project-" + (i + 1);
        if (used[slug]) slug += "-" + (i + 1);
        used[slug] = 1; p._slug = slug;
        /* a project with a story opens as a case study; one with only a link goes straight there */
        p._story = !!(p.role || p.client || p.problem || p.approach || p.result || (p.gallery || []).length || !p.url);
        var a = h("a", Object.assign({ "class": "proj", href: p._story ? "#work/" + slug : safe(p.url) }, p._story ? {} : ext(p.url)), [cover(p),
          h("span", { "class": "ptext" }, [
            h("span", { "class": "ptop" }, [h("span", { "class": "pname", text: p.title }), p.tag && h("span", { "class": "ptag", text: p.tag })]),
            p.desc && h("span", { "class": "pd", text: p.desc }),
            h("span", { "class": "pgo", text: p._story ? "Read the story →" : p.cta || "Open →" })])]);
        if (p.color) a.style.setProperty("--c", p.color);
        if (p._story) a.addEventListener("click", function (e) {
          if (e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault(); openCase(p, true);
        });
        p._el = grid.appendChild(L(a));
      });
      var pick = function (t) {
        var shown = projects.filter(function (p) { var on = !t || p.type === t; p._el.hidden = !on; p._el.classList.remove("lead"); return on; });
        if (shown.length % 2) shown[0]._el.classList.add("lead");   /* an odd one out leads the grid */
      };
      if (types.length > 1 && projects.length > 2) {
        var bar = h("div", { "class": "filters", role: "group", "aria-label": "Filter work" });
        [""].concat(types).forEach(function (t) {
          var x = h("button", { type: "button", "aria-pressed": t ? "false" : "true", text: t || "All" });
          x.addEventListener("click", function () {
            [].forEach.call(bar.children, function (y) { y.setAttribute("aria-pressed", y === x ? "true" : "false"); }); pick(t);
          });
          bar.appendChild(x);
        });
        body.appendChild(L(bar));
      }
      pick(""); body.appendChild(grid);
    },
    services: function () {
      if (!services.length) return;
      head("services", "What I do");
      services.forEach(function (s) {
        body.appendChild(L(h("div", { "class": "svc" }, [
          h("div", { "class": "srow" }, [h("h3", { text: s.title }), h("span", { "class": "sdots" }), s.price && h("span", { "class": "price", text: s.price })]),
          s.desc && h("p", { text: s.desc })])));
      });
    },
    testimonials: function () {
      if (!quotes.length) return;
      head("testimonials", "What clients say");
      quotes.forEach(function (q) {
        body.appendChild(L(h("figure", { "class": "quote" }, [h("blockquote", { text: q.quote }),
          h("figcaption", {}, [h("b", { text: q.name || "" }), q.role ? " · " + q.role : ""])])));
      });
    },
    links: function () {
      if (!(C.links || []).length) return;
      if (others) head("links", "Links");
    (C.links || []).forEach(function (it, i) {
      var a = h("a", Object.assign({ "class": "item", href: safe(it.url) }, ext(it.url)), [
        h("span", { "class": "row" }, [h("span", { "class": "n", text: p2(i + 1) }), h("span", { "class": "name", text: it.title }),
          h("span", { "class": "dots" }), it.tag && h("span", { "class": "tag", text: it.tag })]),
        it.desc && h("span", { "class": "d", text: it.desc }),
        pic(it.image, "thumb", it.imageAlt || it.title + " preview"),
        it.cta && h("span", { "class": "go", text: it.cta })]);
      if (it.color) a.style.setProperty("--c", it.color);   /* themes read it as var(--c) */
      body.appendChild(L(a));
    });
    }
  };
  var order = (C.order || []).filter(function (k) { return SECTIONS[k]; });
  ["projects", "services", "testimonials", "links"].forEach(function (k) { if (order.indexOf(k) < 0) order.push(k); });
  order.forEach(function (k) { SECTIONS[k](); });

  if ((C.summary || C.total)) rule();
  var st = h("div", { "class": "stats" });
  (C.summary || []).forEach(function (s) { st.appendChild(L(h("div", { "class": "sum" }, [h("span", { text: s.label }), h("span", { text: s.value })]))); });
  if (st.children.length) body.appendChild(st);
  if (C.total) { body.appendChild(L(h("div", { "class": "total" }, [h("span", { text: C.total.label }), h("span", { text: C.total.value })]))); rule(); }

  var cn = C.connect || {};
  if (cn.intro) body.appendChild(L(h("p", { "class": "intro", text: cn.intro })));
  if ((cn.socials || []).length) body.appendChild(L(h("div", { "class": "pay" }, cn.socials.map(function (s) { return h("a", Object.assign({ href: safe(s.url) }, ext(s.url)), [s.label]); }))));
  body.appendChild(L(h("div", { "class": "bar", "aria-hidden": "true" })));
  if (C.thanks) body.appendChild(L(h("p", { "class": "thanks" }, [h("b", { text: C.thanks.title }), C.thanks.text || ""])));

  /* contact (tear strip + form) */
  var tear = null, wrap = null, nm, msg, btns, copy;
  function select(id, label, list) {
    if (!(list || []).length) return [];
    return [h("label", { "for": id, text: label }), h("select", { id: id, name: id }, [h("option", { value: "", text: "Choose…" })].concat(list.map(function (t) { return h("option", { value: t, text: t }); })))];
  }
  if (hasContact) {
    var tw = L(h("div", { "class": "tearwrap" }));
    if (F.tear) tear = h("button", { "class": "tear", id: "tear", type: "button", "aria-expanded": "false", "aria-controls": "slipwrap" },
      [h("span", { "class": "perf" }), h("span", { "class": "tl" }, [h("i", { "aria-hidden": "true", text: "✂" }), "TEAR HERE ", h("em", { text: "· drag or tap to say hello" })]), h("span", { "class": "perf" })]);
    if (tear) tw.appendChild(tear);
    nm = h("input", { id: "nm", name: "name", autocomplete: "name", maxlength: "60" });
    msg = h("textarea", { id: "msg", name: "message", rows: "3", maxlength: "500" });
    copy = h("button", { type: "button", text: "Copy message" });
    btns = h("div", { "class": "btns" }, [copy, K.dm && h("a", Object.assign({ href: safe(K.dm.url) }, ext(K.dm.url)), [K.dm.label])]);
    var form = h("form", { "class": "slip", id: "slip" }, [h("h2", { text: K.heading || "Say hello." }), K.blurb && h("p", { text: K.blurb }),
      h("label", { "for": "nm", text: "YOUR NAME" }), nm]
      .concat(select("kind", "WHAT DO YOU NEED?", K.types), select("budget", "BUDGET", K.budgets),
      [h("label", { "for": "msg", text: "MESSAGE" }), msg, btns,
      K.stub && h("div", { "class": "stub", text: K.stub })]));
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    wrap = h("div", { "class": "slipwrap" + (tear ? "" : " open"), id: "slipwrap" }, [h("div", {}, [form])]);
    if (tear) wrap.setAttribute("inert", "");
    tw.appendChild(wrap); body.appendChild(tw);
  }

  main.appendChild(card);
  if (C.footer) main.appendChild(h("p", { "class": "foot", text: C.footer }));
  if (F.picker && C.themes) main.appendChild(h("nav", { "class": "picker", "aria-label": "Themes" }, C.themes.map(function (t) {
    return h("a", { href: "?theme=" + t, "aria-current": t === theme ? "true" : null, text: t }); })));

  /* ---- dialogs: case study and share ---- */
  function openDialog(cls, label, kids) {
    var d = h("dialog", { "class": "sheet " + cls, "aria-label": label }, [h("div", { "class": "sheetin" }, kids)]);
    var x = h("button", { type: "button", "class": "close", "aria-label": "Close", text: "×" });
    x.addEventListener("click", function () { d.close(); });
    d.firstChild.insertBefore(x, d.firstChild.firstChild);
    d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
    d.addEventListener("close", function () { d.remove(); });
    document.body.appendChild(d); d.showModal(); d.scrollTop = 0;
    return d;
  }
  var openNow = null;
  function openCase(p, push) {
    if (openNow) { var old = openNow; openNow = null; old.close(); }
    var fact = function (k, v) { return v && h("div", {}, [h("dt", { text: k }), h("dd", { text: v })]); };
    var part = function (k, v, cls) { return v && h("section", { "class": cls || "" }, [h("h3", { text: k }), h("p", { text: v })]); };
    var ask = hasContact && h("button", { type: "button", "class": "act main", text: "Ask for something like this" });
    var d = openDialog("case", p.title, [
      p.image && cover(p), h("h2", { text: p.title }), p.desc && h("p", { "class": "lede", text: p.desc }),
      (p.client || p.role || p.year) && h("dl", {}, [fact("Client", p.client), fact("My role", p.role), fact("Year", p.year)]),
      part("The problem", p.problem), part("What I did", p.approach), part("The result", p.result, "won")]
      .concat((p.gallery || []).map(function (g) { return pic(g, "shot", p.title); }), [
      h("div", { "class": "acts" }, [ask, p.url && h("a", Object.assign({ "class": "act", href: safe(p.url) }, ext(p.url)), [p.cta || "See it live ↗"])])]));
    if (p.color) d.style.setProperty("--c", p.color);
    openNow = d;
    if (ask) ask.addEventListener("click", function () { d.close(); goContact("I saw " + p.title + " and I’d like something similar."); });
    if (push) try { history.pushState(null, "", "#work/" + p._slug); } catch (e) {}
    d.addEventListener("close", function () {
      if (openNow !== d) return; openNow = null;
      try { if (location.hash.indexOf("#work/") === 0) history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    });
  }
  /* every case study has its own address: yourpage/#work/project-name */
  function route() {
    var m = location.hash.match(/^#work\/(.+)$/), p = m && projects.filter(function (x) { return x._slug === m[1] && x._story; })[0];
    if (p) openCase(p); else if (openNow) openNow.close();
  }
  window.addEventListener("popstate", route); route();

  function pageUrl() { return C.url || location.href.split(/[?#]/)[0]; }
  function copyText(str, btn) {
    var was = btn.getAttribute("data-label") || btn.textContent; btn.setAttribute("data-label", was);
    var say = function (ok) { btn.textContent = ok ? "Copied ✓" : "Couldn’t copy"; setTimeout(function () { btn.textContent = was; }, 1800); };
    var old = function () {   /* older browsers, and pages opened without https */
      var t = h("textarea", { readonly: true, style: "position:fixed;opacity:0" }), ok = false;
      t.value = str; btn.parentNode.appendChild(t); t.select();
      try { ok = document.execCommand("copy"); } catch (e) {}
      t.remove(); btn.focus(); say(ok);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(str).then(function () { say(true); }, old); else old();
  }
  function download(blob, file) {
    var u = URL.createObjectURL(blob), a = h("a", { href: u, download: file });
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
  }
  function fileName() { return (P.owner || P.name || "contact").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "") || "contact"; }
  function saveContact() {
    var v = function (t) { return String(t).replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1"); };
    var full = P.owner || P.name || "", w = full.trim().split(/\s+/), last = w.length > 1 ? w.pop() : "";
    var out = ["BEGIN:VCARD", "VERSION:3.0", "N:" + v(last) + ";" + v(w.join(" ")) + ";;;", "FN:" + v(full)];
    if (P.owner && P.name && P.owner !== P.name) out.push("ORG:" + v(P.name));
    if (P.tagline) out.push("TITLE:" + v(P.tagline));
    if (K.whatsapp) out.push("TEL;TYPE=CELL:+" + String(K.whatsapp).replace(/\D/g, ""));
    if (K.email) out.push("EMAIL:" + v(K.email));
    out.push("URL:" + pageUrl(), "END:VCARD", "");
    download(new Blob([out.join("\r\n")], { type: "text/vcard;charset=utf-8" }), fileName() + ".vcf");
  }
  function openShare() {
    var url = pageUrl(), qr = h("div", { "class": "qr" }), kids = h("div", { "class": "acts" });
    var cp = h("button", { type: "button", "class": "act main", text: "Copy link" });
    cp.addEventListener("click", function () { copyText(url, cp); }); kids.appendChild(cp);
    if (navigator.share) { var ns = h("button", { type: "button", "class": "act", text: "Send to…" }); ns.addEventListener("click", function () { navigator.share({ title: P.name, url: url }).catch(function () {}); }); kids.appendChild(ns); }
    openDialog("share", "Share this page", [h("h2", { text: "Share this page" }), qr, h("p", { "class": "url", text: url }), kids]);
    var draw = function () {
      var q = window.qrcode(0, "M"); q.addData(url); q.make();
      var c = q.getModuleCount(), s = 10, m = 4, cv = h("canvas", { width: (c + m * 2) * s, height: (c + m * 2) * s, role: "img", "aria-label": "QR code for " + url }), g = cv.getContext("2d");
      g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = "#000";
      for (var y = 0; y < c; y++) for (var x = 0; x < c; x++) if (q.isDark(y, x)) g.fillRect((x + m) * s, (y + m) * s, s, s);
      qr.appendChild(cv);
      var dl = h("button", { type: "button", "class": "act", text: "Download QR code" });
      dl.addEventListener("click", function () { cv.toBlob(function (b) { download(b, fileName() + "-qr.png"); }); }); kids.appendChild(dl);
    };
    if (window.qrcode) return draw();
    var sc = h("script", { src: "vendor/qrcode.js" }); sc.onload = draw;   /* only fetched when someone taps Share */
    sc.onerror = function () { qr.remove(); }; document.head.appendChild(sc);
  }

  /* ---- contact behaviour ---- */
  function goContact(note) {
    if (!wrap) return;
    if (note && !msg.value.trim()) msg.value = note;
    if (tear && !wrap.classList.contains("open")) { rip(1); return; }
    try { nm.focus({ preventScroll: true }); } catch (e) {}
    wrap.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth", block: "center" });
  }
  if (!wrap) return;
  /* the floating button shows whenever neither the top buttons nor the form are on screen */
  if (F.hire && window.IntersectionObserver) {
    var fab = h("button", { type: "button", "class": "fab", text: K.button || "Hire me" }), seen = new Map();
    fab.hidden = true; fab.addEventListener("click", function () { goContact(); }); document.body.appendChild(fab);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen.set(e.target, e.isIntersecting); });
      fab.hidden = Array.from(seen.values()).some(Boolean);
    });
    io.observe(acts); io.observe(wrap.parentNode);
  }
  function text() {
    var pick = function (id, label) { var e = $(id); return e && e.value ? " " + label + ": " + e.value + "." : ""; };
    return "Hi " + (K.recipient || P.owner || "there") + ", it’s " + (nm.value.trim() || "someone") + ". " +
      (msg.value.trim() || "I’d like to talk about a project.") + pick("kind", "I need") + pick("budget", "Budget") + " (via " + (P.name || "your page") + ")";
  }
  function addBtn(label, href) { var a = h("a", { href: "#", target: "_blank", rel: "noopener", text: label });
    a.addEventListener("click", function () { a.href = href(); }); btns.insertBefore(a, copy); }
  if (K.whatsapp) addBtn("WhatsApp ↗", function () { return "https://wa.me/" + K.whatsapp + "?text=" + encodeURIComponent(text()); });
  if (K.email) addBtn("Email ↗", function () { return "mailto:" + K.email + "?subject=" + encodeURIComponent("Hello from " + (P.name || "your page")) + "&body=" + encodeURIComponent(text()); });
  copy.addEventListener("click", function () { copyText(text(), copy); });
  /* groups of 3 buttons: let the last one span the row */
  if (btns.children.length % 2) btns.lastElementChild.style.gridColumn = "1 / -1";

  if (!tear) return;
  var torn = false, sx = 0, dx = 0, moving = false;
  function rip(dir) {
    if (torn) return; torn = true;
    tear.style.transform = ""; tear.style.setProperty("--dx", dir || 1);
    tear.classList.add("gone"); tear.setAttribute("aria-expanded", "true");
    wrap.classList.add("open"); wrap.removeAttribute("inert");
    var reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
    var fin = function () { tear.style.display = "none"; };
    if (reduce) fin(); else tear.addEventListener("animationend", function (e) { if (e.animationName === "fall") fin(); });
    setTimeout(function () { try { nm.focus({ preventScroll: true }); wrap.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "end" }); } catch (e) {} }, 700);
  }
  tear.addEventListener("pointerdown", function (e) { if (torn) return; moving = true; sx = e.clientX; dx = 0; tear.classList.remove("back"); try { tear.setPointerCapture(e.pointerId); } catch (_) {} });
  tear.addEventListener("pointermove", function (e) { if (!moving) return; dx = e.clientX - sx; tear.style.transform = "translateX(" + dx + "px) rotate(" + dx / 45 + "deg)"; });
  tear.addEventListener("pointerup", function () {
    if (!moving) return; moving = false;
    if (Math.abs(dx) > 70 || Math.abs(dx) < 6) rip(dx < 0 ? -1 : 1); else { tear.classList.add("back"); tear.style.transform = ""; }
  });
  tear.addEventListener("pointercancel", function () { moving = false; tear.classList.add("back"); tear.style.transform = ""; });
  tear.addEventListener("click", function (e) { if (e.detail === 0) rip(1); });
})();
