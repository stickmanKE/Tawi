/* setup.js: the form behind setup.html. Runs entirely in the browser; nothing is uploaded anywhere. */
(function () {
  var THEMES = {   /* used for the theme buttons and the share picture */
    receipt: { bg: "#ece3d0", ink: "#1b211d", hl: "#ffd24a", accent: "#c8553d", font: "800 {}px 'Bricolage Grotesque','Arial Black',sans-serif", body: "'IBM Plex Mono',monospace" },
    terminal: { bg: "#04100d", ink: "#7dffd8", hl: "#0f3a30", accent: "#ffd24a", font: "800 {}px 'JetBrains Mono',monospace", body: "'JetBrains Mono',monospace" },
    dark: { bg: "#131110", ink: "#f3eee5", hl: "#2a2623", accent: "#ff6b57", font: "500 {}px Newsreader,Georgia,serif", body: "Inter,system-ui,sans-serif" },
    library: { bg: "#f1e8d6", ink: "#2a2118", hl: "#e6d8b8", accent: "#7a4a1e", font: "600 {}px 'Cormorant Garamond',Georgia,serif", body: "'IBM Plex Mono',monospace" },
    starter: { bg: "#f5f3ee", ink: "#1a1a1a", hl: "#fff3bf", accent: "#d9480f", font: "800 {}px system-ui,sans-serif", body: "system-ui,sans-serif" }
  };
  var KEY = "tawi-draft:" + location.pathname, PLACEHOLDER = "254700000000";
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var $ = function (id) { return document.getElementById(id); };
  function h(tag, attrs, kids) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) { var v = attrs[k]; if (v == null || v === false) continue;
      if (k === "class") e.className = v; else if (k === "text") e.textContent = v; else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? "" : v); }
    (kids || []).forEach(function (c) { if (c) e.append(c); });
    return e;
  }

  /* ---------- files we write ---------- */
  function js(v, pad) {   /* tidy JavaScript, readable enough to edit by hand later */
    var p = pad || "", q = p + "  ";
    if (Array.isArray(v)) return v.length ? "[\n" + v.map(function (x) { return q + js(x, q); }).join(",\n") + "\n" + p + "]" : "[]";
    if (v && typeof v === "object") { var ks = Object.keys(v).filter(function (k) { return v[k] !== undefined; });
      return ks.length ? "{\n" + ks.map(function (k) { return q + (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)) + ": " + js(v[k], q); }).join(",\n") + "\n" + p + "}" : "{}"; }
    return JSON.stringify(v).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  }
  function configFile(c) {
    return "/* Your page. Written by setup.html: open that again to change it, or edit here.\n   Every setting is explained in the README. */\nwindow.LINKTREE = " + js(c) + ";\n";
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]; }); }
  function web(u) { return /^(https?:|mailto:|tel:)/i.test(u || ""); }
  function address(c) { var u = (c.url || "").trim(); if (!u) return ""; if (!/^https?:/i.test(u)) u = "https://" + u; return /\/$|\.\w+$/.test(u.replace(/^https?:\/\/[^/]+$/i, "$&/")) ? u : u + "/"; }
  /* index.html carries the title, share preview and a plain-HTML copy of the links,
     because WhatsApp, X and some search engines never run the page's JavaScript */
  function indexFile(c, opt) {
    opt = opt || {};
    var P = c.profile || {}, S = c.seo || {}, url = address(c);
    var title = S.title || [P.owner && P.owner !== P.name ? P.owner : P.name, P.owner && P.owner !== P.name ? P.name : (P.tagline || "").split(" · ")[0]].filter(Boolean).join(" | ");
    var desc = S.description || P.intro || P.tagline || "", theme = THEMES[c.theme] || THEMES.starter;
    var person = { "@context": "https://schema.org", "@type": "Person", name: P.owner || P.name, description: desc, url: url || undefined,
      sameAs: ((c.connect || {}).socials || []).map(function (s) { return s.url; }).filter(web) };
    var list = (c.projects || []).concat(c.links || [], (c.connect || {}).socials || []).map(function (l) {
      var t = esc(l.title || l.label), d = l.desc ? ": " + esc(l.desc) : ""; return "<li>" + (web(l.url) ? '<a href="' + esc(l.url) + '">' + t + "</a>" : t) + d + "</li>"; });
    return ["<!DOCTYPE html>", '<html lang="en">', "<head>", '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">', opt.head || "",
      "<!-- Search and share previews must be plain HTML (crawlers don't run JS). setup.html writes these for you. -->",
      "<title>" + esc(title) + "</title>", '<meta name="description" content="' + esc(desc) + '">',
      '<meta property="og:title" content="' + esc(title) + '">', '<meta property="og:description" content="' + esc(desc) + '">', '<meta property="og:type" content="website">',
      url && '<meta property="og:url" content="' + esc(url) + '">', url && '<link rel="canonical" href="' + esc(url) + '">',
      url && '<meta property="og:image" content="' + esc(url) + 'assets/share.png">', url && '<meta property="og:image:width" content="1200">', url && '<meta property="og:image:height" content="630">',
      url && '<meta name="twitter:card" content="summary_large_image">',
      '<meta name="theme-color" content="' + theme.bg + '">',
      P.avatar && !opt.head ? '<link rel="icon" href="' + esc(P.avatar) + '">' : "",
      '<script type="application/ld+json">' + JSON.stringify(person).replace(/</g, "\\u003c") + "<\/script>",
      '<link rel="stylesheet" href="core.css">', '<link rel="stylesheet" id="theme-css">',
      "<noscript><style>html:not(.ready) body{visibility:visible}</style></noscript>", "</head>", "<body>",
      '<div class="deco-top" aria-hidden="true"></div>', '<main id="app"></main>',
      "<noscript><h1>" + esc(P.name) + "</h1><p>" + esc(desc) + "</p><ul>" + list.join("") + "</ul></noscript>",
      opt.config || '<script src="config.js"><\/script>', '<script src="app.js"><\/script>', "</body>", "</html>", ""].filter(function (l, i, a) { return l || i === a.length - 1; }).join("\n");
  }

  /* smallest useful zip: files stored as they are */
  var TABLE = null;
  function crc(b) {
    if (!TABLE) { TABLE = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; TABLE[n] = c >>> 0; } }
    var r = 0xffffffff; for (var i = 0; i < b.length; i++) r = TABLE[(r ^ b[i]) & 255] ^ (r >>> 8); return (r ^ 0xffffffff) >>> 0;
  }
  function zip(files) {
    var out = [], dir = [], at = 0, d = new Date();
    var time = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, date = (d.getFullYear() - 1980) << 9 | (d.getMonth() + 1) << 5 | d.getDate();
    var rec = function (parts) { var b = []; parts.forEach(function (p) { for (var i = 0; i < p[1]; i++) b.push(p[0] >>> (8 * i) & 255); }); return new Uint8Array(b); };
    files.forEach(function (f) {
      var name = new TextEncoder().encode(f.name), sum = crc(f.data), n = f.data.length;
      var common = [[20, 2], [0x800, 2], [0, 2], [time, 2], [date, 2], [sum, 4], [n, 4], [n, 4], [name.length, 2], [0, 2]];
      out.push(rec([[0x04034b50, 4]].concat(common)), name, f.data);
      dir.push(rec([[0x02014b50, 4], [20, 2]].concat(common, [[0, 2], [0, 2], [0, 2], [0, 4], [at, 4]])), name);
      at += 30 + name.length + n;
    });
    var size = dir.reduce(function (a, b) { return a + b.length; }, 0);
    return new Blob(out.concat(dir, [rec([[0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2], [size, 4], [at, 4], [0, 2]])]), { type: "application/zip" });
  }
  function bytes(dataUrl) { var s = atob(dataUrl.split(",")[1]), b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }

  /* ---------- the 1200x630 picture people see when the link is shared ---------- */
  function loadImg(src) { return new Promise(function (ok) { if (!src) return ok(null); var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; }); }
  function wrapText(g, text, width, max) {
    var lines = [], line = "", words = String(text || "").split(/\s+/);
    words.forEach(function (w) { var t = line ? line + " " + w : w; if (line && g.measureText(t).width > width) { lines.push(line); line = w; } else line = t; });
    if (line) lines.push(line);
    if (lines.length > max) { lines = lines.slice(0, max); lines[max - 1] = lines[max - 1].replace(/[\s,.;:]*\S*$/, "") + "…"; }
    return lines;
  }
  async function shareImage(c, images) {
    var P = c.profile || {}, T = THEMES[c.theme] || THEMES.starter, find = function (p) { return p && (images[p] || p); };
    /* borrow the theme's own web font for the picture, without restyling this page */
    if (!$("font-" + c.theme)) try {
      var css = await (await fetch("themes/" + c.theme + ".css")).text(), m = css.match(/@import url\(["']?([^"')]+)/);
      if (m) { var l = h("link", { rel: "stylesheet", id: "font-" + c.theme, href: m[1] });
        await new Promise(function (ok) { l.onload = l.onerror = ok; setTimeout(ok, 4000); document.head.append(l); }); }
    } catch (e) {}
    try { await Promise.race([Promise.all([document.fonts.load(T.font.replace("{}", 80)), document.fonts.load("400 30px " + T.body)]), new Promise(function (r) { setTimeout(r, 4000); })]); } catch (e) {}
    var cv = h("canvas", { width: 1200, height: 630 }), g = cv.getContext("2d");
    g.fillStyle = T.bg; g.fillRect(0, 0, 1200, 630); g.fillStyle = T.accent; g.fillRect(0, 0, 1200, 16);
    var shots = (await Promise.all((c.projects || []).map(function (p) { return loadImg(find(p.image)); }))).filter(Boolean).slice(0, 2);
    var fit = function (im, x, y, w, ht) { var iw = im.naturalWidth || 1200, ih = im.naturalHeight || 750, s = Math.max(w / iw, ht / ih); g.drawImage(im, (iw - w / s) / 2, (ih - ht / s) / 2, w / s, ht / s, x, y, w, ht); };
    var tiles = shots.length ? [] : (c.projects || []).slice(0, 4);   /* no pictures yet: use the lettered covers */
    var W = shots.length || tiles.length ? 610 : 1060, y = 90, av = await loadImg(find(P.avatar));
    if (shots.length === 1) fit(shots[0], 740, 16, 460, 614);
    if (shots.length === 2) { fit(shots[0], 740, 16, 460, 303); fit(shots[1], 740, 327, 460, 303); }
    tiles.forEach(function (p, i) {
      var solo = tiles.length === 1, tw = solo ? 460 : 226, th = tiles.length < 3 ? 614 : 303, x = 740 + (i % 2) * 234, ty = 16 + (i > 1 ? 311 : 0);
      g.globalAlpha = .25; g.fillStyle = p.color || T.accent; g.fillRect(x, ty, tw, th); g.globalAlpha = 1;
      g.font = T.font.replace("{}", 150); g.textAlign = "center"; g.fillStyle = p.color || T.accent; g.fillText((p.title || "?").charAt(0), x + tw / 2, ty + th / 2 + 52); g.textAlign = "left";
    });
    if (av) { g.save(); g.beginPath(); g.arc(130, y + 50, 60, 0, 7); g.clip(); fit(av, 70, y - 10, 120, 120); g.restore(); }
    y += av ? 215 : 120;
    var size = 92; g.textBaseline = "alphabetic";
    do { g.font = T.font.replace("{}", size); size -= 4; } while (g.measureText(P.name || "").width > W && size > 40);
    if (P.highlight && (P.name || "").indexOf(P.highlight) === 0) { g.fillStyle = T.hl; g.fillRect(64, y - size * .86, g.measureText(P.highlight).width + 12, size * 1.14); }
    g.fillStyle = T.ink; g.fillText(P.name || "", 70, y);
    g.font = "400 28px " + T.body; g.fillStyle = T.ink; y += 58; wrapText(g, P.tagline, W, 2).forEach(function (t) { g.fillText(t, 70, y); y += 38; });
    g.globalAlpha = .75; y += 16; wrapText(g, (c.seo || {}).description || P.intro, W, 3).forEach(function (t) { g.fillText(t, 70, y); y += 38; }); g.globalAlpha = 1;
    return cv.toDataURL("image/png");
  }

  window.TAWI_SETUP = { indexFile: indexFile, configFile: configFile, shareImage: shareImage, zip: zip };

  /* ---------- state ---------- */
  var draft = null; try { draft = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  var original = clone(window.LINKTREE || {});
  var C = draft && draft.config || clone(original), IMG = draft && draft.images || {};
  function shape() {   /* make sure every part the form edits exists */
    ["profile", "contact", "connect", "features", "headings", "seo"].forEach(function (k) { C[k] = C[k] || {}; });
    ["projects", "services", "testimonials", "links"].forEach(function (k) { C[k] = C[k] || []; });
    C.connect.socials = C.connect.socials || [];
  }
  /* parts left empty stay out of the file */
  function clean() {
    var c = clone(C); if (c.url) c.url = address(c);
    if (!Object.keys(c.headings).length) delete c.headings;
    if (!c.seo.title && !c.seo.description) delete c.seo;
    var sweep = function (o) { Object.keys(o).forEach(function (k) { if (o[k] === "") delete o[k]; }); };
    ["projects", "services", "testimonials", "links"].forEach(function (k) { c[k].forEach(sweep); });
    var p = c.profile; if (p.available && typeof p.available === "object" && !p.available.label) delete p.available;
    return c;
  }
  var timer = 0;
  function changed() { clearTimeout(timer); timer = setTimeout(function () { save(); draw(); }, 350); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ config: C, images: IMG })); } catch (e) { try { localStorage.setItem(KEY, JSON.stringify({ config: C, images: {} })); } catch (_) {} } }

  /* ---------- form ---------- */
  var ids = 0;
  function field(o, key, label, opt) {
    opt = opt || {};
    var el, v = o[key];
    if (opt.type === "check") { el = h("input", { type: "checkbox", onchange: function () { o[key] = el.checked; changed(); } }); el.checked = !!v; return h("label", { "class": "chk" }, [el, label]); }
    var read = opt.list ? (v || []).join("\n") : v == null ? "" : v;
    el = h(opt.area || opt.list ? "textarea" : "input", { type: opt.area || opt.list ? null : opt.type || "text", placeholder: opt.hint, inputmode: opt.mode, rows: opt.area || opt.list ? 3 : null });
    el.value = opt.type === "color" ? read || "#1f6f60" : read;
    el.addEventListener("input", function () {
      o[key] = opt.list ? el.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean) : opt.fix ? opt.fix(el.value) : el.value;
      if (opt.after) opt.after(el.value); changed();
    });
    return h("label", { "class": "f" }, [h("span", { text: label }), el, opt.help && h("small", { text: opt.help })]);
  }
  function link(v) { v = v.trim(); return v && !/^([a-z][a-z0-9+.-]*:|#|\/|\.)/i.test(v) && /\.[a-z]{2,}/i.test(v) ? "https://" + v : v; }
  function phone(v) { v = v.replace(/\D/g, ""); return /^0[17]\d{8}$/.test(v) ? "254" + v.slice(1) : v; }

  /* pictures are shrunk here so the page stays quick on mobile data */
  async function takePicture(file, square) {
    var url = await new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = no; r.readAsDataURL(file); });
    var im = await loadImg(url); if (!im) throw new Error("not a picture");
    var w = im.naturalWidth, t = im.naturalHeight, x = 0, y = 0, max = square ? 480 : 1400, cw = w, ch = t;
    if (square) { cw = ch = Math.min(w, t); x = (w - cw) / 2; y = (t - ch) / 2; }
    var s = Math.min(1, max / Math.max(cw, ch)), cv = h("canvas", { width: Math.round(cw * s), height: Math.round(ch * s) }), g = cv.getContext("2d");
    g.drawImage(im, x, y, cw, ch, 0, 0, cv.width, cv.height);
    var data = cv.toDataURL("image/webp", .84);
    if (data.indexOf("data:image/webp") !== 0) { g.globalCompositeOperation = "destination-over"; g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); data = cv.toDataURL("image/jpeg", .84); }
    var base = file.name.replace(/\.[^.]*$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "picture", ext = data.indexOf("webp") > 0 ? ".webp" : ".jpg", path = "assets/" + base + ext;
    for (var i = 2; IMG[path] && IMG[path] !== data; i++) path = "assets/" + base + "-" + i + ext;
    IMG[path] = data; return path;
  }
  function picture(o, key, label, square) {
    var box = h("div", { "class": "img" });
    var show = function (err) {
      var input = h("input", { type: "file", accept: "image/*", onchange: async function () {
        if (!input.files[0]) return;
        try { o[key] = await takePicture(input.files[0], square); show(); changed(); } catch (e) { show("That file couldn’t be read as a picture. Try a JPG or PNG."); } } });
      box.replaceChildren(o[key] ? h("img", { src: IMG[o[key]] || o[key], alt: "" }) : "",
        h("label", { "class": "f" }, [h("span", { text: label }), input, err && h("small", { role: "alert", text: err })]),
        o[key] ? h("button", { type: "button", "class": "btn small", text: "Remove", onclick: function () { o[key] = ""; show(); changed(); } }) : "");
    };
    show(); return box;
  }
  /* several extra pictures on one project */
  function gallery(o) {
    var box = h("div");
    var show = function () {
      var input = h("input", { type: "file", accept: "image/*", multiple: true, onchange: async function () {
        for (var f of input.files) try { var p = await takePicture(f); (o.gallery = o.gallery || []).push(p); } catch (e) {}
        show(); changed(); } });
      box.replaceChildren.apply(box, (o.gallery || []).map(function (p, i) {
        return h("div", { "class": "img" }, [h("img", { src: IMG[p] || p, alt: "" }), h("button", { type: "button", "class": "btn small", text: "Remove", onclick: function () { o.gallery.splice(i, 1); show(); changed(); } })]);
      }).concat(h("label", { "class": "f" }, [h("span", { text: "More pictures for the story" }), input])));
    };
    show(); return box;
  }
  /* a list of things: add, remove, move up */
  function list(arr, noun, nameKey, make, build) {
    var box = h("div");
    var show = function (open) {
      box.replaceChildren.apply(box, arr.map(function (o, i) {
        var sum = h("summary", { text: o[nameKey] || "New " + noun });
        return h("details", { "class": "entry", open: open === i }, [sum, h("div", {}, build(o, function (v) { sum.textContent = v || "New " + noun; }).concat(h("div", { "class": "row" }, [
          i > 0 && h("button", { type: "button", "class": "btn small", text: "Move up", onclick: function () { arr.splice(i - 1, 0, arr.splice(i, 1)[0]); show(); changed(); } }),
          h("button", { type: "button", "class": "btn small", text: "Remove " + noun, onclick: function () { arr.splice(i, 1); show(); changed(); } })])))]);
      }).concat(h("button", { type: "button", "class": "btn", text: "Add " + noun, onclick: function () { arr.push(make()); show(arr.length - 1); changed(); var f = box.querySelector("details[open] input"); if (f) f.focus(); } })));
    };
    show(); return box;
  }
  function step(title, help, kids, open) { return h("details", { "class": "step", open: open }, [h("summary", { text: title }), h("div", {}, [help && h("p", { "class": "help", text: help })].concat(kids))]); }

  function build() {
    shape(); var P = C.profile, K = C.contact, F = C.features;
    var av = typeof P.available === "string" ? P.available = { label: P.available } : P.available = P.available || { label: "" };
    var names = Array.from(new Set(Object.keys(THEMES).concat(C.themes || [], C.theme || [])));
    var looks = h("div", { "class": "looks" }, names.map(function (t) {
      var T = THEMES[t] || THEMES.starter;
      return h("button", { type: "button", text: t, style: "background:" + T.bg + ";color:" + T.ink, "aria-pressed": String(C.theme === t), onclick: function () {
        C.theme = t; looks.childNodes.forEach(function (b) { b.setAttribute("aria-pressed", String(b.textContent === t)); }); changed(); } });
    }));
    var start = h("div", { "class": "row" }, Object.keys(window.TAWI_SAMPLES || {}).map(function (k) {
      return h("button", { type: "button", "class": "btn small", text: k.charAt(0).toUpperCase() + k.slice(1), onclick: function () { replaceAll(window.TAWI_SAMPLES[k], "the " + k + " sample"); } });
    }).concat(h("button", { type: "button", "class": "btn small", text: "What’s on the page now", onclick: function () { replaceAll(original, "the current page"); } })));
    $("form").replaceChildren(
      step("Look", "", [looks, h("p", { "class": "help", text: "Start from a sample and swap in your own details:" }), start], true),
      step("You", "", [
        field(P, "name", "Name on the page", { help: "Your own name, or your business name." }),
        field(P, "highlight", "Part of the name to highlight", { help: "Must be the beginning of the name. Leave empty for none." }),
        field(P, "owner", "Your full name", { help: "Used when people save your contact." }),
        field(P, "tagline", "What you do, and where", { hint: "Wedding photographer · Kisumu" }),
        field(P, "intro", "One or two sentences about you", { area: true }),
        picture(P, "avatar", "Your picture", true),
        field(av, "label", "Availability", { hint: "Taking new projects", help: "Leave empty to hide it." }),
        field(av, "busy", "Show it in amber (busy) instead of green", { type: "check" })], true),
      step("Your work", "Your best three to six projects beat a long list.", [list(C.projects, "project", "title", function () { return { title: "", color: "#1f6f60" }; }, function (o, name) { return [
        field(o, "title", "Project name", { after: name }), field(o, "desc", "One line about it"), picture(o, "image", "Picture"),
        field(o, "type", "Kind of work", { hint: "Branding", help: "Becomes a filter when you have three or more projects." }),
        field(o, "client", "Client"), field(o, "role", "What you were responsible for"), field(o, "year", "Year"),
        field(o, "problem", "The problem", { area: true }), field(o, "approach", "What you did", { area: true }), field(o, "result", "The result", { area: true, help: "Numbers help: time saved, sales, bookings." }),
        gallery(o), field(o, "url", "Link to see it", { fix: link, mode: "url" }), field(o, "cta", "Words on that link", { hint: "See it live ↗" }), field(o, "color", "Colour", { type: "color" })]; })]),
      step("Services and prices", "", [list(C.services, "service", "title", function () { return { title: "" }; }, function (o, name) { return [
        field(o, "title", "Service", { after: name }), field(o, "price", "Price", { hint: "from KSh 25,000", help: "Leave empty to hide it." }), field(o, "desc", "What the client gets", { area: true })]; })]),
      step("Testimonials", "Only use words a real client gave you permission to share.", [list(C.testimonials, "testimonial", "name", function () { return { quote: "", name: "" }; }, function (o, name) { return [
        field(o, "quote", "What they said", { area: true }), field(o, "name", "Their name", { after: name }), field(o, "role", "Their business or job")]; })]),
      step("Links", "Anything that isn’t a project: a shop, a price list, a blog.", [list(C.links, "link", "title", function () { return { title: "", url: "", color: "#1f6f60" }; }, function (o, name) { return [
        field(o, "title", "Link name", { after: name }), field(o, "url", "Address", { fix: link, mode: "url" }), field(o, "desc", "Short description"), field(o, "tag", "Small label", { hint: "NEW" }), field(o, "color", "Colour", { type: "color" })]; }),
        h("h3", { text: "Social buttons" }), list(C.connect.socials, "social button", "label", function () { return { label: "", url: "" }; }, function (o, name) { return [
          field(o, "label", "Words on the button", { after: name, hint: "Instagram ↗" }), field(o, "url", "Address", { fix: link, mode: "url" })]; })]),
      step("Contact", "Messages go straight to your WhatsApp or email.", [
        field(K, "whatsapp", "WhatsApp number", { fix: phone, mode: "tel", help: "With the country code, like 254712345678." }), field(K, "email", "Email", { mode: "email" }),
        field(K, "button", "Words on the main button", { hint: "Hire me" }), field(K, "heading", "Form heading"), field(K, "recipient", "First name used in the greeting"),
        field(K, "types", "What people can ask for", { list: true, help: "One per line. Leave empty to skip the question." }),
        field(K, "budgets", "Budget choices", { list: true, help: "One per line. Leave empty to skip the question." }),
        field(F, "hire", "Keep the main button in view while people scroll", { type: "check" }), field(F, "save", "Let people save my contact", { type: "check" }),
        field(F, "share", "Show a share button with a QR code", { type: "check" }), field(F, "tear", "Hide the form behind a tear-off strip", { type: "check" }), field(F, "picker", "Show the theme switcher to visitors", { type: "check" })]),
      step("Sharing and address", "", [
        field(C, "url", "Your page’s address", { mode: "url", hint: "https://yourname.github.io/tawi/", help: "On GitHub Pages it is your username, then .github.io, then the repository name. Needed for the picture people see when your link is shared." }),
        field(C.seo, "title", "Title on Google and shared links", { help: "Leave empty to use your name and what you do." }),
        field(C.seo, "description", "Description on Google and shared links", { area: true, help: "Leave empty to use the sentences about you." }),
        field(C, "footer", "Small print at the bottom")]));
  }
  function replaceAll(src, what) {
    if (!confirm("Replace everything in this form with " + what + "?")) return;
    C = clone(src); IMG = {}; build(); save(); draw();
  }

  /* ---------- preview ---------- */
  var width = 390, live = null, drawing = 0;
  function place() {
    var st = $("stage"); if (!st.clientWidth) return;
    var s = Math.min(1, st.clientWidth / width);
    st.querySelectorAll("iframe").forEach(function (f) { f.style.width = width + "px"; f.style.height = st.clientHeight / s + "px"; f.style.transform = "scale(" + s + ") translateX(-50%)"; });
  }
  function draw() {
    var me = ++drawing, c = clean(), cfg = js(c);
    Object.keys(IMG).forEach(function (p) { cfg = cfg.split(JSON.stringify(p)).join(JSON.stringify(IMG[p])); });
    var f = h("iframe", { "class": "wait", title: "Preview of your page" });
    f.srcdoc = indexFile(c, { head: '<base href="' + esc(location.href.split(/[?#]/)[0]) + '"><style>.line{animation:none!important;opacity:1!important;transform:none!important}</style>', config: "<script>window.LINKTREE=" + cfg + "<\/script>" });
    f.onload = function () {
      if (me !== drawing) return f.remove();
      try { if (live) f.contentWindow.scrollTo(0, live.contentWindow.scrollY); } catch (e) {}
      setTimeout(function () { if (me !== drawing) return f.remove(); if (live) live.remove(); live = f; f.classList.remove("wait"); }, live ? 120 : 0);
    };
    $("stage").append(f); place();
  }
  new ResizeObserver(place).observe($("stage"));
  document.querySelectorAll(".size button").forEach(function (b) { b.addEventListener("click", function () {
    width = +b.dataset.w; document.querySelectorAll(".size button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); place(); }); });
  [["see-form", "form"], ["see-page", "page"]].forEach(function (p, i, all) { $(p[0]).addEventListener("click", function () {
    document.querySelector(".panes").dataset.view = p[1]; all.forEach(function (q) { $(q[0]).setAttribute("aria-pressed", String(q === p)); }); place(); }); });

  /* ---------- download ---------- */
  function problems(c) {
    var out = [], P = c.profile, K = c.contact, n = (K.whatsapp || "").length;
    if (!P.name) out.push("Your name is empty.");
    if (!K.whatsapp && !K.email && !K.dm) out.push("There is no WhatsApp number or email, so nobody can contact you.");
    if (K.whatsapp === PLACEHOLDER) out.push("The WhatsApp number is still the sample one.");
    else if (n && (n < 10 || n > 15 || K.whatsapp.charAt(0) === "0")) out.push("The WhatsApp number needs its country code, like 254712345678.");
    if (!c.url) out.push("Your page’s address is empty, so shared links won’t show a picture.");
    if (c.testimonials.some(function (t) { return /^Replace this/.test(t.quote || ""); })) out.push("A testimonial still has the sample words.");
    if (c.projects.some(function (p) { return p.client === "Sample client" || /^Say what changed/.test(p.result || ""); })) out.push("Some projects still have sample details.");
    if (c.links.concat(c.connect.socials).some(function (l) { return !l.url || /^https:\/\/(example\.com|www\.instagram\.com|www\.linkedin\.com|github\.com)\/?$/.test(l.url); })) out.push("Some links are empty or still point to a sample address.");
    return out;
  }
  function get(blob, name) { var u = URL.createObjectURL(blob), a = h("a", { href: u, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000); }
  $("finish").addEventListener("click", async function () {
    var btn = this; btn.disabled = true; btn.textContent = "Preparing…"; save();
    try {
      var c = clean(), bad = problems(c), used = JSON.stringify(c), text = new TextEncoder();
      var pic = null; try { pic = await shareImage(c, IMG); } catch (e) { bad.push("The share picture couldn’t be made in this browser. Everything else is ready. (If you opened this page as a file, use your online copy instead.)"); }
      var files = [{ name: "config.js", data: text.encode(configFile(c)) }, { name: "index.html", data: text.encode(indexFile(c)) }];
      if (pic) files.push({ name: "assets/share.png", data: bytes(pic) });
      Object.keys(IMG).forEach(function (p) { if (used.indexOf(JSON.stringify(p)) >= 0) files.push({ name: p, data: bytes(IMG[p]) }); });
      var m = address(c).match(/^https?:\/\/([\w-]+)\.github\.io\/([\w.-]+)?/i);
      var up = m && "https://github.com/" + m[1] + "/" + (m[2] || m[1] + ".github.io") + "/upload/main";
      var done = $("done");
      done.replaceChildren(h("h2", { id: "done-h", text: bad.length ? "Almost ready" : "Your page is ready" }),
        bad.length ? h("div", { "class": "check" }, [h("h3", { text: "Worth fixing first" }), h("ul", {}, bad.map(function (b) { return h("li", { text: b }); }))]) : "",
        h("h3", { text: "Put it online" }),
        h("ol", {}, [h("li", { text: "Download the zip and unzip it." }),
          h("li", {}, up ? [h("a", { href: up, target: "_blank", rel: "noopener", text: "Open the upload page of your repository" }), "."] : ["In your GitHub repository choose Add file, then Upload files."]),
          h("li", { text: "Drag in everything from the unzipped folder, including the assets folder, and press Commit changes. Your page updates in about a minute." })]),
        pic ? h("h3", { text: "How your link will look when shared" }) : "", pic ? h("img", { src: pic, alt: "Share picture" }) : "",
        h("div", { "class": "row", style: "margin-top:18px" }, [
          h("button", { type: "button", "class": "go", text: bad.length ? "Download anyway" : "Download zip", onclick: function () { get(zip(files), "my-tawi-page.zip"); } }),
          h("button", { type: "button", "class": "btn", text: "Keep editing", onclick: function () { done.close(); } })]));
      done.showModal();
    } finally { btn.disabled = false; btn.textContent = "Download my page"; }
  });

  build(); draw();
})();
