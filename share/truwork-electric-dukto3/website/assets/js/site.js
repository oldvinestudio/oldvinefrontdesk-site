/* TruWork Electric: site behavior. No libraries, no build step.
 * 1) Fills name, phone, email, license, cities, hours and domain from site.config.js
 * 2) Header: Services dropdown and mobile menu
 * 3) Gallery: reads images/gallery/gallery.json (written by the photo upload Action)
 * 4) Contact page: estimate form that opens a pre-filled email, or a text when no email is set
 * 5) Floating "Free estimate" tab (desktop), optional social links, and reviews (only when real ones are added)
 * The share card (card/) has its own script, card/card.js, and reads the same site.config.js.
 */
(function () {
  "use strict";

  var DEFAULTS = {
    BUSINESS_NAME: "TruWork Electric",
    PHONE_NUMBER: "(951) 553-6695",
    TEXT_NUMBER: "(951) 553-6695",
    EMAIL: "",
    LICENSE_NUMBER: "",
    LICENSE_CLASS: "C-10",
    SERVICE_FEE: "",
    SERVICE_CITIES: ["Temecula", "Murrieta", "Menifee", "Lake Elsinore", "Wildomar"],
    ALSO_SERVING: ["Orange County", "San Diego County"],
    HOURS: "",
    DOMAIN: "",
    FACEBOOK_URL: "",
    INSTAGRAM_URL: "",
    LINKEDIN_URL: "",
    REVIEWS: [],
    SHOW_STUDIO_CREDIT: true,
    DRAFT: true
  };
  /* What visitors see while a value is still empty */
  var PLACEHOLDER_TEXT = {
    EMAIL: "Email coming soon",
    LICENSE_NUMBER: "[pending]",
    HOURS: "Hours coming soon",
    DOMAIN: "DOMAIN"
  };

  var user = window.SITE_CONFIG || {};
  var C = {};
  Object.keys(DEFAULTS).forEach(function (k) {
    C[k] = Object.prototype.hasOwnProperty.call(user, k) ? user[k] : DEFAULTS[k];
  });

  function digits(s) { return String(s || "").replace(/\D/g, ""); }
  function isPlaceholder(key, value) {
    var v = String(value == null ? "" : value).trim();
    switch (key) {
      case "PHONE_NUMBER":
      case "TEXT_NUMBER": return digits(v).length < 10 || /000-?0000$/.test(v);
      case "EMAIL": return !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) || /@example\.(com|org|net)$/i.test(v);
      case "LICENSE_NUMBER": return !/^\d{5,8}$/.test(v);
      case "HOURS": return v === "" || /to be confirmed/i.test(v);
      case "DOMAIN": return v === "" || v === "DOMAIN";
      default: return false;
    }
  }
  function e164(s) {
    var d = digits(s);
    if (d.length === 10) return "+1" + d;
    if (d.length === 11 && d.charAt(0) === "1") return "+" + d;
    return d;
  }
  function cityText(list) {
    if (!list.length) return "";
    if (list.length === 1) return list[0];
    return list.slice(0, -1).join(", ") + " and " + list[list.length - 1];
  }
  function siteUrl(path) {
    var host = String(C.DOMAIN).replace(/^https?:\/\//, "").replace(/\/+$/, "");
    return "https://" + host + "/" + (path || "");
  }
  function shown(key) {
    if (key === "SERVICE_CITIES") return cityText(C.SERVICE_CITIES);
    if (key === "ALSO_SERVING") return C.ALSO_SERVING.join(" and ");
    return isPlaceholder(key, C[key]) && PLACEHOLDER_TEXT[key] ? PLACEHOLDER_TEXT[key] : String(C[key]);
  }

  if (!Array.isArray(C.SERVICE_CITIES)) C.SERVICE_CITIES = DEFAULTS.SERVICE_CITIES;
  if (!Array.isArray(C.ALSO_SERVING)) C.ALSO_SERVING = [];
  if (!Array.isArray(C.REVIEWS)) C.REVIEWS = [];
  var HAS_EMAIL = !isPlaceholder("EMAIL", C.EMAIL);
  C.TEL_HREF = "tel:" + e164(C.PHONE_NUMBER);
  C.SMS_HREF = "sms:" + e164(C.TEXT_NUMBER);
  function smsWithBody(text) { return C.SMS_HREF + "?&body=" + encodeURIComponent(text); }

  /* ---------- 1. Fill values ---------- */
  function applyConfig() {
    document.querySelectorAll("[data-cfg]").forEach(function (el) {
      var key = el.getAttribute("data-cfg");
      if (!(key in C)) return;
      el.textContent = shown(key);
      var ph = isPlaceholder(key, C[key]);
      el.classList.toggle("ph", ph);
      if (ph) el.title = "Placeholder: set " + key + " in site.config.js";
      else el.removeAttribute("title");
    });
    document.querySelectorAll("[data-href]").forEach(function (el) {
      var kind = el.getAttribute("data-href");
      if (kind === "tel") el.href = C.TEL_HREF;
      if (kind === "sms") el.href = C.SMS_HREF;
      if (kind === "mail") {
        if (HAS_EMAIL) el.href = "mailto:" + C.EMAIL;
        else el.removeAttribute("href");
      }
    });
    document.querySelectorAll("[data-if-email]").forEach(function (el) { el.hidden = !HAS_EMAIL; });
    document.querySelectorAll("[data-if-noemail]").forEach(function (el) { el.hidden = HAS_EMAIL; });
    /* Optional values: an element marked data-if-cfg="KEY" hides while that value is empty */
    document.querySelectorAll("[data-if-cfg]").forEach(function (el) {
      el.hidden = String(C[el.getAttribute("data-if-cfg")] || "").trim() === "";
    });
    document.querySelectorAll("[data-also-wrap]").forEach(function (el) { el.hidden = !C.ALSO_SERVING.length; });
    /* "Website by Old Vine Studio" footer line: SHOW_STUDIO_CREDIT: false removes it */
    document.querySelectorAll("[data-studio-credit]").forEach(function (el) { el.hidden = C.SHOW_STUDIO_CREDIT === false; });

    document.querySelectorAll("[data-cfg-list='SERVICE_CITIES']").forEach(function (ul) {
      var tpl = ul.querySelector("li");
      var icon = tpl ? tpl.querySelector("svg") : null;
      ul.innerHTML = "";
      C.SERVICE_CITIES.forEach(function (c) {
        var li = document.createElement("li");
        if (icon) li.appendChild(icon.cloneNode(true));
        li.appendChild(document.createTextNode(c));
        ul.appendChild(li);
      });
    });
    document.querySelectorAll("select[data-cfg-options='SERVICE_CITIES']").forEach(function (sel) {
      var first = sel.options[0], last = sel.options[sel.options.length - 1];
      sel.innerHTML = "";
      sel.appendChild(first);
      C.SERVICE_CITIES.concat(C.ALSO_SERVING).forEach(function (c) {
        var o = document.createElement("option"); o.value = c; o.textContent = c; sel.appendChild(o);
      });
      sel.appendChild(last);
    });

    // Domain-based tags once a real domain is set
    if (!isPlaceholder("DOMAIN", C.DOMAIN)) {
      document.querySelectorAll("link[rel='canonical'], meta[property='og:url'], meta[property='og:image']").forEach(function (el) {
        var attr = el.tagName === "LINK" ? "href" : "content";
        el.setAttribute(attr, el.getAttribute(attr).replace(/^https:\/\/DOMAIN\//, siteUrl("")));
      });
    }
    var ld = document.getElementById("ld-business");
    if (ld) {
      try {
        var data = JSON.parse(ld.textContent);
        data.name = C.BUSINESS_NAME;
        data.areaServed = C.SERVICE_CITIES.map(function (c) { return { "@type": "City", "name": c + ", CA" }; })
          .concat(C.ALSO_SERVING.map(function (a) { return { "@type": "AdministrativeArea", "name": a + ", CA" }; }));
        if (!isPlaceholder("PHONE_NUMBER", C.PHONE_NUMBER)) data.telephone = e164(C.PHONE_NUMBER);
        if (HAS_EMAIL) data.email = C.EMAIL;
        var same = ["FACEBOOK_URL", "INSTAGRAM_URL", "TIKTOK_URL", "YELP_URL", "NEXTDOOR_URL", "LINKEDIN_URL"]
          .map(function (k) { return String(user[k] || "").trim(); })
          .filter(function (u) { return /^https:\/\/[^\s"<>]+$/i.test(u); });
        if (same.length) data.sameAs = same; else delete data.sameAs;
        if (!isPlaceholder("DOMAIN", C.DOMAIN)) {
          data.url = siteUrl("");
          data["@id"] = siteUrl("#business");
          data.image = siteUrl("images/og-image.png");
          data.logo = siteUrl("brand/logo-navy.svg");
        }
        ld.textContent = JSON.stringify(data);
      } catch (err) { /* keep the static JSON-LD */ }
    }

    if (!C.DRAFT) {
      /* Draft-only notes (e.g. "Draft: confirm main cities") disappear at launch */
      document.querySelectorAll("[data-draft-only]").forEach(function (el) { el.remove(); });
    }
    if (C.DRAFT) {
      var tag = document.createElement("div");
      tag.className = "draft-tag";
      tag.textContent = "DRAFT";
      tag.setAttribute("aria-hidden", "true");
      document.body.appendChild(tag);
    }
    initSocial();
    initReviews();
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* Social links: each icon shows only when its URL is set in site.config.js */
  function initSocial() {
    var any = false;
    document.querySelectorAll("[data-social]").forEach(function (a) {
      var url = String(C[a.getAttribute("data-social")] || "").trim();
      var ok = /^https:\/\/[^\s"<>]+$/i.test(url);
      if (ok) { a.href = url; any = true; } else { a.removeAttribute("href"); }
      a.parentNode.hidden = !ok;
    });
    document.querySelectorAll("[data-social-list]").forEach(function (ul) { ul.hidden = !any; });
  }

  /* Reviews: nothing renders until REVIEWS in site.config.js has real entries */
  function initReviews() {
    var tpl = document.getElementById("reviews-template");
    var list = C.REVIEWS.filter(function (r) { return r && String(r.text || "").trim() && String(r.name || "").trim(); });
    if (!tpl || !list.length || !tpl.content || document.getElementById("reviews")) return;
    var frag = tpl.content.cloneNode(true);
    var ul = frag.querySelector(".review-list");
    list.forEach(function (r) {
      var li = document.createElement("li");
      var fig = document.createElement("figure"); fig.className = "review";
      var rating = parseInt(r.rating, 10);
      if (rating >= 1 && rating <= 5) {
        var stars = document.createElement("p"); stars.className = "review-stars";
        var vis = document.createElement("span"); vis.setAttribute("aria-hidden", "true");
        vis.textContent = "★★★★★".slice(0, rating) + "☆☆☆☆☆".slice(0, 5 - rating);
        var sr = document.createElement("span"); sr.className = "sr-only"; sr.textContent = rating + " out of 5 stars";
        stars.appendChild(vis); stars.appendChild(sr); fig.appendChild(stars);
      }
      var q = document.createElement("blockquote"); q.textContent = String(r.text).trim(); fig.appendChild(q);
      var cap = document.createElement("figcaption");
      cap.textContent = String(r.name).trim() + " · Google review" + (r.date ? " · " + String(r.date) : "");
      fig.appendChild(cap); li.appendChild(fig); ul.appendChild(li);
    });
    tpl.parentNode.insertBefore(frag, tpl);
  }

  /* ---------- 2. Header navigation ---------- */
  function initNav() {
    var desktop = window.matchMedia("(min-width: 1024px)");
    var hoverable = window.matchMedia("(hover: hover)");
    var dd = document.querySelector(".has-dropdown");
    var ddBtn = dd ? dd.querySelector("button") : null;
    var closeTimer = null;
    var openedByHover = false;

    function setDropdown(open) {
      if (!dd) return;
      if (!open) openedByHover = false;
      dd.classList.toggle("is-open", open);
      ddBtn.setAttribute("aria-expanded", open ? "true" : "false");
    }
    if (dd && ddBtn) {
      ddBtn.addEventListener("click", function () {
        // A mouse user hovers first (menu opens), then clicks: keep it open instead of toggling shut.
        if (openedByHover) { openedByHover = false; setDropdown(true); return; }
        setDropdown(ddBtn.getAttribute("aria-expanded") !== "true");
      });
      dd.addEventListener("mouseenter", function () {
        if (!desktop.matches || !hoverable.matches) return;
        clearTimeout(closeTimer);
        if (ddBtn.getAttribute("aria-expanded") !== "true") { setDropdown(true); openedByHover = true; }
      });
      dd.addEventListener("mouseleave", function () {
        if (!desktop.matches || !hoverable.matches) return;
        closeTimer = setTimeout(function () { setDropdown(false); }, 180);
      });
      dd.addEventListener("focusout", function (e) {
        if (desktop.matches && !dd.contains(e.relatedTarget)) setDropdown(false);
      });
      dd.addEventListener("keydown", function (e) {
        var links = Array.prototype.slice.call(dd.querySelectorAll(".dropdown a"));
        var i = links.indexOf(document.activeElement);
        if (e.key === "ArrowDown") {
          e.preventDefault(); setDropdown(true);
          (links[i + 1] || links[0]).focus();
        } else if (e.key === "ArrowUp" && i > -1) {
          e.preventDefault();
          (links[i - 1] || ddBtn).focus();
        }
      });
      document.addEventListener("click", function (e) {
        if (desktop.matches && !dd.contains(e.target)) setDropdown(false);
      });
    }

    var toggle = document.querySelector(".menu-toggle");
    var nav = document.getElementById("site-nav");
    function setMenu(open) {
      if (!toggle || !nav) return;
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-open", open);
    }
    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        setMenu(toggle.getAttribute("aria-expanded") !== "true");
      });
      nav.addEventListener("click", function (e) {
        if (e.target.closest("a")) setMenu(false);
      });
    }
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      if (ddBtn && ddBtn.getAttribute("aria-expanded") === "true") { setDropdown(false); ddBtn.focus(); return; }
      if (toggle && toggle.getAttribute("aria-expanded") === "true") { setMenu(false); toggle.focus(); }
    });
    desktop.addEventListener("change", function () { setMenu(false); setDropdown(false); });
  }

  /* ---------- 3. Gallery from gallery.json ---------- */
  function initGallery() {
    var grids = document.querySelectorAll("[data-gallery]");
    if (!grids.length || !window.fetch) return;
    var src = grids[0].getAttribute("data-gallery");
    fetch(src, { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : { photos: [] }; })
      .then(function (data) {
        var photos = (data && data.photos) || [];
        if (!photos.length) return; // keep the "Photo coming soon" placeholders
        grids.forEach(function (grid) {
          var limit = parseInt(grid.getAttribute("data-limit") || "0", 10);
          var list = limit ? photos.slice(0, limit) : photos;
          grid.innerHTML = "";
          list.forEach(function (p, i) {
            var li = document.createElement("li");
            var fig = document.createElement("figure");
            var a = document.createElement("a");
            a.href = p.src; a.className = "gal-link";
            a.setAttribute("aria-label", "View larger: " + (p.alt || p.caption || "project photo " + (i + 1)));
            var img = document.createElement("img");
            img.src = p.thumb || p.src;
            if (p.thumb) img.srcset = p.thumb + " " + (p.thumb_width || 600) + "w, " + p.src + " " + (p.width || 1600) + "w";
            img.sizes = "(max-width: 420px) 100vw, (max-width: 900px) 50vw, 400px";
            img.width = p.thumb_width || p.width || 600;
            img.height = p.thumb_height || p.height || 450;
            img.alt = p.alt || p.caption || "Project photo " + (i + 1);
            img.loading = "lazy"; img.decoding = "async";
            a.appendChild(img); fig.appendChild(a);
            if (p.caption && grid.hasAttribute("data-captions")) {
              var cap = document.createElement("figcaption"); cap.textContent = p.caption; fig.appendChild(cap);
            }
            li.appendChild(fig); grid.appendChild(li);
          });
          grid.classList.add("has-photos");
        });
        document.querySelectorAll("[data-gallery-empty]").forEach(function (el) { el.hidden = true; });
        initLightbox();
      })
      .catch(function () { /* offline or opened from a file: placeholders stay */ });
  }
  function initLightbox() {
    var dlg = document.getElementById("lightbox");
    if (!dlg || !dlg.showModal) return;
    var img = dlg.querySelector("img"), cap = dlg.querySelector("figcaption");
    document.querySelectorAll(".gal-link").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var t = a.querySelector("img");
        img.src = a.href; img.alt = t.alt;
        cap.textContent = (a.parentNode.querySelector("figcaption") || {}).textContent || "";
        dlg.showModal();
      });
    });
    dlg.querySelector("button").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  }

  /* ---------- 4. Estimate form ---------- */
  function initForm() {
    var form = document.getElementById("estimate-form");
    if (!form) return;
    var result = document.getElementById("estimate-result");
    var pre = document.getElementById("estimate-text");
    var status = document.getElementById("copy-status");
    var mailLink = document.getElementById("open-email");
    var smsLink = document.getElementById("send-text");

    function val(name) {
      var el = form.elements[name];
      if (!el) return "";
      if (el.length && el[0] && el[0].type === "radio") {
        for (var i = 0; i < el.length; i++) if (el[i].checked) return el[i].value;
        return "";
      }
      return String(el.value || "").trim();
    }
    function showError(name, msg) {
      var el = form.elements[name];
      var err = document.getElementById("err-" + name);
      if (el && el.setAttribute) el.setAttribute("aria-invalid", msg ? "true" : "false");
      if (err) err.textContent = msg || "";
    }
    function validate() {
      var ok = true, first = null;
      function need(name, cond, msg) {
        showError(name, cond ? "" : msg);
        if (!cond) { ok = false; if (!first) first = name; }
      }
      need("name", val("name").length > 1, "Enter your name.");
      var phone = digits(val("phone")), email = val("email");
      need("phone", phone.length >= 10 || /\S+@\S+\.\S+/.test(email), "Enter a phone number or an email so I can reply.");
      if (email) need("email", /\S+@\S+\.\S+/.test(email), "Check the email address.");
      else showError("email", "");
      need("details", val("details").length > 5, "Tell me a little about the job.");
      if (!ok && first) form.elements[first].focus();
      return ok;
    }
    function niceDay(iso) {
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
      if (!m) return "";
      var d = new Date(+m[1], +m[2] - 1, +m[3]);
      try { return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" }); }
      catch (err) { return iso; }
    }
    function timeLine() {
      if (val("visit") !== "Request a time") return "Requested time: none (estimate only)";
      return "Requested time: " + (niceDay(val("day")) || "any day") + ", " + (val("window") || "any time") +
        " (a request, not yet confirmed)";
    }
    function buildText() {
      return [
        "Estimate request for " + C.BUSINESS_NAME,
        "",
        "Name: " + val("name"),
        "Phone: " + (val("phone") || "(not given)"),
        "Email: " + (val("email") || "(not given)"),
        "City: " + (val("city") || "(not given)"),
        "Property: " + (val("type") || "(not given)"),
        "Service: " + (val("service") || "(not given)"),
        "Best way to reach me: " + (val("contact_pref") || "(no preference)"),
        timeLine(),
        "",
        "About the job:",
        val("details")
      ].join("\n");
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate()) return;
      var text = buildText();
      var sms = smsWithBody(text);
      pre.textContent = text;
      smsLink.href = sms;
      var target = sms;
      if (HAS_EMAIL) {
        var subject = "Estimate request: " + (val("service") || "electrical work") + (val("city") ? " in " + val("city") : "");
        target = "mailto:" + C.EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(text);
        mailLink.href = target;
      }
      result.hidden = false;
      status.textContent = "";
      form.setAttribute("data-last-href", target);
      /* For analytics.js (only counts with the visitor's OK): service and property type only, no personal details */
      try {
        document.dispatchEvent(new CustomEvent("tw:lead", { detail: { service: val("service"), property_type: val("type"), method: HAS_EMAIL ? "email" : "text" } }));
      } catch (err) {}
      result.scrollIntoView({ behavior: "smooth", block: "start" });
      window.location.href = target;
    });

    document.getElementById("copy-details").addEventListener("click", function () {
      var text = pre.textContent;
      function done(ok) {
        status.textContent = ok ? "Copied. Paste it into a text to " + shown("TEXT_NUMBER") + (HAS_EMAIL ? " or an email to " + C.EMAIL : "") + "."
          : "Copy didn't work in this browser. Select the text above and copy it.";
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
      } else { done(fallbackCopy(text)); }
    });
    function fallbackCopy(text) {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.top = "-1000px";
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }
    var timeFields = document.getElementById("time-fields");
    var dayInput = form.elements.day;
    if (dayInput) {
      var t = new Date();
      dayInput.min = t.getFullYear() + "-" + ("0" + (t.getMonth() + 1)).slice(-2) + "-" + ("0" + t.getDate()).slice(-2);
    }
    function syncTime() { if (timeFields) timeFields.hidden = val("visit") !== "Request a time"; }
    Array.prototype.forEach.call(form.querySelectorAll("input[name=visit]"), function (r) { r.addEventListener("change", syncTime); });
    syncTime();
    var m = /[?&]service=([^&]+)/.exec(window.location.search);
    if (m && form.elements.service) {
      var want = decodeURIComponent(m[1].replace(/\+/g, " "));
      Array.prototype.forEach.call(form.elements.service.options, function (o) { if (o.value === want) o.selected = true; });
    }
  }

  /* ---------- 5. Floating "Free estimate" tab (desktop only, via CSS) ---------- */
  function initQuoteTab() {
    var wrap = document.querySelector("[data-quote-tab]");
    if (!wrap) return;
    var btn = wrap.querySelector(".quote-tab-btn");
    var panel = document.getElementById("quote-panel");
    function setOpen(open, returnFocus) {
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      panel.hidden = !open;
      wrap.classList.toggle("is-open", open);
      if (!open && returnFocus) btn.focus();
    }
    btn.addEventListener("click", function () { setOpen(btn.getAttribute("aria-expanded") !== "true"); });
    wrap.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") { e.stopPropagation(); setOpen(false, true); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") setOpen(false, false);
    });
    document.addEventListener("click", function (e) { if (!wrap.contains(e.target)) setOpen(false); });
    wrap.addEventListener("focusout", function (e) { if (e.relatedTarget && !wrap.contains(e.relatedTarget)) setOpen(false); });
    panel.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    wrap.setAttribute("data-ready", "");
  }

  function ready(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }
  ready(function () { applyConfig(); initNav(); initGallery(); initForm(); initQuoteTab(); });
})();
