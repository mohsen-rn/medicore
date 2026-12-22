/* MediCore — منطق التطبيق (بدون مكتبات خارجية) */
(function () {
  "use strict";

  var DATA = window.MEDICORE || { diseases: [], skills: [], symptoms: [], sources: {} };
  var app = document.getElementById("app");
  var tabs = document.getElementById("tabs");
  var THEME_KEY = "medicore.theme";
  var FAV_KEY = "medicore.favs";
  var CHECK_KEY = "medicore.checks";

  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "html") n.innerHTML = attrs[k];
      else if (k.indexOf("on") === 0) n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  function readLS(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function writeLS(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  function byId(id) {
    var all = DATA.diseases.concat(DATA.skills);
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }
  function srcLine(srcId) {
    var s = srcId && DATA.sources[srcId];
    if (!s) return el("span", { class: "src", text: "مهارة عملية — راجع بروتوكول مكانك" });
    return el("span", { class: "src", html:
      "المصدر: <a href=\"" + esc(s.url) + "\" target=\"_blank\" rel=\"noopener\">" +
      esc(s.org + " — " + s.title + " (" + s.year + ")") + "</a>" });
  }
  function stmtList(items, emptyText) {
    if (!items || !items.length) return el("p", { class: "muted", text: emptyText || "لا يوجد محتوى بعد." });
    var ul = el("ul", { class: "clean" });
    items.forEach(function (it) {
      ul.appendChild(el("li", null, [ el("div", { text: it.t }), srcLine(it.src) ]));
    });
    return ul;
  }
  function favs() { return readLS(FAV_KEY, []); }
  function isFav(id) { return favs().indexOf(id) !== -1; }
  function toggleFav(id) {
    var list = favs(), i = list.indexOf(id);
    if (i === -1) list.push(id); else list.splice(i, 1);
    writeLS(FAV_KEY, list);
  }

  function plural(n, one, few) {
    return (n >= 2 && n <= 10) ? few : one;
  }
  function card(href, title, sub) {
    return el("a", { class: "card link", href: href }, [
      el("p", { class: "card-title", text: title }),
      el("p", { class: "card-sub", text: sub || "" })
    ]);
  }

  function viewHome() {
    var frag = document.createDocumentFragment();
    frag.appendChild(el("h1", { text: "MediCore" }));
    frag.appendChild(el("p", { class: "muted", text: "مرجع تمريضي سريع، شغّال أوفلاين: أمراض القلب والأجهزة والمهارات." }));
    frag.appendChild(el("div", { class: "grid two" }, [
      card("#/diseases", "أمراض القلب", DATA.diseases.length + " " + plural(DATA.diseases.length, "حالة", "حالات") + " — أعراض، تطور، بروتوكول تمريضي، وعلامات خطر"),
      card("#/skills", "الأجهزة والمهارات", DATA.skills.length + " " + plural(DATA.skills.length, "مهارة", "مهارات") + " — خطوات عملية بالترتيب"),
      card("#/check", "ابدأ من الأعراض", "اختار الأعراض اللي شايفها والتطبيق يرتب الاحتمالات"),
      card("#/search", "بحث", "دوّر في الأمراض والمهارات والمعلومات")
    ]));
    var f = favs();
    if (f.length) {
      frag.appendChild(el("h2", { text: "المحفوظات" }));
      f.forEach(function (id) {
        var item = byId(id);
        if (item) frag.appendChild(card("#/disease/" + id, item.name, item.tagline || item.nameEn || ""));
      });
    }
    frag.appendChild(el("h2", { text: "علامات خطر — لازم تعرفها" }));
    frag.appendChild(el("div", { class: "alert", text: "ألم صدر مستمر + عرق بارد + ضيق نفس = اطلب مساعدة فورًا. متستناش." }));
    frag.appendChild(el("p", { class: "muted", text: "نسخة المحتوى " + DATA.meta.version + " — آخر تحديث " + DATA.meta.updated }));
    return frag;
  }

  function viewDiseases() {
    var frag = document.createDocumentFragment();
    frag.appendChild(el("h1", { text: "أمراض القلب" }));
    frag.appendChild(el("p", { class: "muted", text: "كل حالة فيها الأعراض، مراحل التطور، البروتوكول التمريضي، وعلامات الخطر." }));
    DATA.diseases.forEach(function (d) { frag.appendChild(card("#/disease/" + d.id, d.name, d.tagline + " · " + d.nameEn)); });
    return frag;
  }

  function viewDisease(id) {
    var d = byId(id);
    if (!d) return el("p", { text: "الحالة غير موجودة." });
    var frag = document.createDocumentFragment();
    frag.appendChild(el("a", { class: "back", href: "#/diseases", text: "← كل الأمراض" }));
    frag.appendChild(el("h1", { text: d.name }));
    frag.appendChild(el("p", { class: "muted", text: d.nameEn + " — " + d.tagline }));
    frag.appendChild(el("div", { class: "chips" }, [ el("button", {
      class: "chip", type: "button",
      text: isFav(d.id) ? "★ محفوظة" : "☆ احفظ الحالة",
      onclick: function () { toggleFav(d.id); render(); }
    }) ]));
    frag.appendChild(el("h2", { text: "الأعراض" }));
    frag.appendChild(stmtList(d.symptoms));
    frag.appendChild(el("h2", { text: "مراحل التطور" }));
    (d.stages || []).forEach(function (s) {
      var box = el("div", { class: "stage" }, [el("h4", { text: s.label })]);
      box.appendChild(stmtList(s.items));
      frag.appendChild(box);
    });
    frag.appendChild(el("h2", { text: "إزاي بتتطور" }));
    frag.appendChild(stmtList(d.progression));
    frag.appendChild(el("h2", { text: "البروتوكول التمريضي" }));
    frag.appendChild(stmtList(d.protocol));
    frag.appendChild(el("h2", { text: "علامات الخطر" }));
    frag.appendChild(stmtList(d.redFlags));
    if (d.compare) {
      frag.appendChild(el("h2", { text: "الطبيعي مقابل غير الطبيعي" }));
      frag.appendChild(el("dl", { class: "kv" }, [
        el("dt", { text: "الطبيعي" }), el("dd", { text: d.compare.normal }),
        el("dt", { text: "غير الطبيعي" }), el("dd", { text: d.compare.abnormal })
      ]));
    }
    return frag;
  }

  function viewSkills() {
    var frag = document.createDocumentFragment();
    frag.appendChild(el("h1", { text: "الأجهزة والمهارات" }));
    DATA.skills.forEach(function (s) { frag.appendChild(card("#/skill/" + s.id, s.name, s.nameEn + " · " + s.category)); });
    return frag;
  }

  function viewSkill(id) {
    var s = byId(id);
    if (!s) return el("p", { text: "المهارة غير موجودة." });
    var frag = document.createDocumentFragment();
    frag.appendChild(el("a", { class: "back", href: "#/skills", text: "← كل المهارات" }));
    frag.appendChild(el("h1", { text: s.name }));
    frag.appendChild(el("p", { class: "muted", text: s.nameEn + " · " + s.category }));
    frag.appendChild(el("h2", { text: "الخطوات" }));
    frag.appendChild(stmtList(s.steps));
    if (s.tips && s.tips.length) {
      frag.appendChild(el("h2", { text: "نقاط مهمة" }));
      var ul = el("ul", { class: "clean" });
      s.tips.forEach(function (t) { ul.appendChild(el("li", { text: t })); });
      frag.appendChild(ul);
    }
    return frag;
  }

  function viewCheck() {
    var selected = readLS(CHECK_KEY, []);
    var frag = document.createDocumentFragment();
    frag.appendChild(el("h1", { text: "ابدأ من الأعراض" }));
    frag.appendChild(el("p", { class: "muted", text: "اختار الأعراض اللي موجودة عند المريض. التطبيق يرتب الاحتمالات تعليميًا — النتيجة مش تشخيص." }));
    var chips = el("div", { class: "chips" });
    DATA.symptoms.forEach(function (sym) {
      var on = selected.indexOf(sym.id) !== -1;
      chips.appendChild(el("button", {
        class: "chip", type: "button", "aria-pressed": on ? "true" : "false", text: sym.ar,
        onclick: function () {
          var i = selected.indexOf(sym.id);
          if (i === -1) selected.push(sym.id); else selected.splice(i, 1);
          writeLS(CHECK_KEY, selected);
          render();
        }
      }));
    });
    frag.appendChild(chips);
    if (selected.length) {
      var ranked = DATA.diseases.map(function (d) {
        var ids = d.symptomIds || [];
        var hits = ids.filter(function (i) { return selected.indexOf(i) !== -1; });
        return { d: d, hits: hits.length, total: ids.length };
      }).filter(function (r) { return r.hits > 0; })
        .sort(function (a, b) { return b.hits - a.hits || a.total - b.total; });
      frag.appendChild(el("h2", { text: "الاحتمالات المرتبة" }));
      if (!ranked.length) frag.appendChild(el("p", { class: "muted", text: "مفيش تطابق — جرّب أعراض تانية." }));
      ranked.slice(0, 5).forEach(function (r) {
        var pct = Math.round((r.hits / r.total) * 100);
        frag.appendChild(el("a", { class: "card link", href: "#/disease/" + r.d.id }, [
          el("p", { class: "card-title", text: r.d.name }),
          el("p", { class: "card-sub", text: r.hits + " من " + r.total + " أعراض مطابقة — تطابق " + pct + "%" })
        ]));
      });
      frag.appendChild(el("div", { class: "alert", text: "ترتيب تعليمي مش تشخيص. أي علامة خطر = تدخل فوري." }));
      frag.appendChild(el("button", { class: "chip", type: "button", text: "مسح الاختيار",
        onclick: function () { writeLS(CHECK_KEY, []); render(); } }));
    }
    return frag;
  }

  function allStatements() {
    var out = [];
    DATA.diseases.forEach(function (d) {
      (d.symptoms || []).forEach(function (x) { out.push({ owner: d, text: x.t, src: x.src }); });
      (d.progression || []).forEach(function (x) { out.push({ owner: d, text: x.t, src: x.src }); });
      (d.protocol || []).forEach(function (x) { out.push({ owner: d, text: x.t, src: x.src }); });
      (d.redFlags || []).forEach(function (x) { out.push({ owner: d, text: x.t, src: x.src }); });
      (d.stages || []).forEach(function (s) { (s.items || []).forEach(function (x) { out.push({ owner: d, text: x.t, src: x.src }); }); });
    });
    DATA.skills.forEach(function (s) {
      (s.steps || []).forEach(function (x) { out.push({ owner: s, text: x.t, src: x.src }); });
      (s.tips || []).forEach(function (t) { out.push({ owner: s, text: t, src: null }); });
    });
    return out;
  }

  function viewSearch() {
    var frag = document.createDocumentFragment();
    frag.appendChild(el("h1", { text: "بحث" }));
    var input = el("input", { type: "search", placeholder: "اكتب اسم مرض أو عرض أو مهارة…", "aria-label": "بحث" });
    var out = el("div");
    frag.appendChild(input);
    frag.appendChild(out);
    function run() {
      out.innerHTML = "";
      var q = input.value.trim();
      if (q.length < 2) { out.appendChild(el("p", { class: "muted", text: "اكتب حرفين على الأقل." })); return; }
      var lower = q.toLowerCase();
      var hits = allStatements().filter(function (s) {
        return s.text.toLowerCase().indexOf(lower) !== -1 || (s.owner.name && s.owner.name.toLowerCase().indexOf(lower) !== -1);
      }).slice(0, 40);
      out.appendChild(el("p", { class: "muted", text: hits.length + " نتيجة" }));
      hits.forEach(function (h) {
        var href = h.owner.symptomIds ? "#/disease/" + h.owner.id : "#/skill/" + h.owner.id;
        out.appendChild(el("a", { class: "card link", href: href }, [
          el("p", { class: "card-sub", text: h.owner.name }),
          el("p", { text: h.text })
        ]));
      });
    }
    input.addEventListener("input", run);
    run();
    return frag;
  }

  function parseHash() {
    var h = (location.hash || "#/").replace(/^#/, "");
    if (!h) h = "/";
    return h.split("/").filter(Boolean);
  }
  function setActiveTab(parts) {
    var root = "/" + (parts[0] || "");
    Array.prototype.forEach.call(tabs.querySelectorAll("a"), function (a) {
      a.classList.toggle("active", a.getAttribute("data-route") === root);
    });
  }
  function render() {
    var parts = parseHash();
    var view;
    if (!parts.length) view = viewHome();
    else if (parts[0] === "diseases") view = viewDiseases();
    else if (parts[0] === "disease") view = viewDisease(parts[1]);
    else if (parts[0] === "skills") view = viewSkills();
    else if (parts[0] === "skill") view = viewSkill(parts[1]);
    else if (parts[0] === "check") view = viewCheck();
    else if (parts[0] === "search") view = viewSearch();
    else view = viewHome();
    app.innerHTML = "";
    app.appendChild(view);
    setActiveTab(parts);
    window.scrollTo(0, 0);
  }

  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    var btn = document.getElementById("themeBtn");
    if (btn) btn.textContent = t === "dark" ? "☀" : "◐";
  }
  document.getElementById("themeBtn").addEventListener("click", function () {
    var next = (readLS(THEME_KEY, "light") === "dark") ? "light" : "dark";
    writeLS(THEME_KEY, next);
    applyTheme(next);
  });

  function net() {
    var n = document.getElementById("netStatus");
    if (!n) return;
    n.textContent = navigator.onLine ? "متصل — المحتوى بيتحدث لو فيه نسخة جديدة." : "أوفلاين — التطبيق شغّال من الكاش.";
  }

  applyTheme(readLS(THEME_KEY, "light"));
  window.addEventListener("hashchange", render);
  window.addEventListener("online", net);
  window.addEventListener("offline", net);
  net();
  render();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js").catch(function () {});
    });
  }
})();
