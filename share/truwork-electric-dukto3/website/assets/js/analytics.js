/*
 * TruWork Electric: Google Analytics 4, only with the visitor's OK.
 * ------------------------------------------------------------
 * Off until GA_MEASUREMENT_ID is set in site.config.js (e.g. "G-ABC123XYZ").
 * With an id: a small notice asks Accept / Decline. Google's script (gtag.js) is
 * loaded ONLY after Accept. Consent Mode v2 starts with everything denied; Accept
 * grants analytics_storage only. Ads storage, ad user data and ad personalization
 * stay denied. The choice is remembered on this device (localStorage).
 * Events carry no personal details (no names, numbers, emails or message text).
 * Used by every page and by the share card (card/).
 */
(function () {
  "use strict";
  var KEY = "tw_analytics_consent";
  var cfg = window.SITE_CONFIG || {};
  var ID = String(cfg.GA_MEASUREMENT_ID || "").trim();
  if (!/^G-[A-Z0-9]{4,20}$/i.test(ID)) return; // no id: no notice, no Google, nothing

  var ROOT = (function () {
    var s = document.currentScript || document.querySelector('script[src*="analytics.js"]');
    return s ? s.getAttribute("src").replace(/assets\/js\/analytics\.js.*$/, "") : "";
  })();

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  var gtag = window.gtag;
  gtag("consent", "default", {
    ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
    analytics_storage: "denied", wait_for_update: 500
  });
  gtag("set", "ads_data_redaction", true);

  function getChoice() { try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } }
  function setChoice(v) { try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch (e) {} }

  var on = false, loaded = false;
  function start() {
    on = true;
    gtag("consent", "update", { analytics_storage: "granted" });
    if (loaded) return;
    loaded = true;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ID);
    document.head.appendChild(s);
    gtag("js", new Date());
    gtag("config", ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  }
  function track(name, params) {
    if (!on) return;
    gtag("event", name, params || {});
  }
  window.twTrack = track;

  /* ---------- the notice ---------- */
  var css = ".tw-consent{position:fixed;left:12px;right:12px;bottom:calc(var(--mobilebar-h,0px) + 12px);z-index:90;" +
    "max-width:440px;margin:0 auto;padding:14px 16px;border-radius:10px;background:#fff;color:#14213D;" +
    "border:1px solid rgba(20,33,61,.18);box-shadow:0 8px 28px rgba(0,0,0,.22);font:400 15px/1.45 system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif}" +
    ".tw-consent p{margin:0 0 10px}.tw-consent a{color:inherit;text-decoration:underline;text-underline-offset:2px}" +
    ".tw-consent-row{display:flex;gap:8px;flex-wrap:wrap}" +
    ".tw-consent button{flex:1 1 120px;min-height:44px;border-radius:6px;font-family:inherit;font-size:15px;font-weight:700;line-height:1;cursor:pointer;" +
    "border:1.5px solid #14213D;background:transparent;color:#14213D}" +
    ".tw-consent button.tw-yes{background:#14213D;color:#fff}" +
    ".tw-consent button:focus-visible,.tw-consent a:focus-visible{outline:3px solid #FFC300;outline-offset:2px}" +
    "@media (min-width:1024px){.tw-consent{left:20px;right:auto;margin:0}}" +
    "@media (prefers-color-scheme:dark){.tw-consent{background:#0E1830;color:#F4F6FA;border-color:rgba(255,255,255,.2)}" +
    ".tw-consent button{border-color:#F4F6FA;color:#F4F6FA}.tw-consent button.tw-yes{background:#FFC300;border-color:#FFC300;color:#14213D}}" +
    "@media print{.tw-consent{display:none}}";

  var box = null;
  function showNotice() {
    if (box || !document.body) return;
    if (!document.getElementById("tw-consent-css")) {
      var st = document.createElement("style"); st.id = "tw-consent-css"; st.textContent = css;
      document.head.appendChild(st);
    }
    box = document.createElement("section");
    box.className = "tw-consent";
    box.setAttribute("aria-label", "Analytics choice");
    box.innerHTML = '<p id="tw-consent-text">Analytics cookies, only with your OK. No ads, never sold. ' +
      '<a href="' + ROOT + 'privacy.html">Privacy</a></p>' +
      '<div class="tw-consent-row"><button type="button" class="tw-yes" data-consent="granted">Accept</button>' +
      '<button type="button" data-consent="denied">Decline</button></div>';
    box.setAttribute("aria-describedby", "tw-consent-text");
    box.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-consent]");
      if (!b) return;
      var v = b.getAttribute("data-consent");
      setChoice(v);
      box.remove(); box = null;
      if (v === "granted") start();
    });
    document.body.appendChild(box);
  }

  var choice = getChoice();
  if (choice === "granted") start();

  function ready(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }
  ready(function () {
    if (choice !== "granted" && choice !== "denied") showNotice();
    /* "Change my analytics choice" (privacy page) */
    document.querySelectorAll("[data-consent-reset]").forEach(function (b) {
      b.hidden = false;
      b.addEventListener("click", function () {
        setChoice("");
        if (on) { gtag("consent", "update", { analytics_storage: "denied" }); on = false; }
        showNotice();
        var first = box && box.querySelector("button"); if (first) first.focus();
      });
    });
    document.querySelectorAll("[data-consent-status]").forEach(function (el) {
      var c = getChoice();
      el.textContent = c === "granted" ? "You chose Accept on this device." : c === "denied" ? "You chose Decline on this device." : "You haven't chosen yet on this device.";
    });
  });

  /* ---------- events (no personal details) ---------- */
  var isCard = /\/card\/(index\.html)?$/.test(location.pathname);
  function where(el) {
    var map = [[".tw-consent", "consent"], [".mobilebar", "mobile_bar"], [".quote-tab", "quote_tab"], [".topbar", "top_bar"],
      [".site-header", "header"], [".site-footer", "footer"], [".cta-band", "cta_band"], [".hero", "hero"],
      [".page-hero", "page_hero"], [".post-aside", "post_aside"], [".post-cta", "post_cta"], [".info-card", "contact_card"],
      [".faq", "faq"], ["#service-areas", "service_areas"]];
    if (isCard) return "share_card";
    for (var i = 0; i < map.length; i++) if (el.closest(map[i][0])) return map[i][1];
    var sec = el.closest("section[id], section[aria-labelledby]");
    return sec ? (sec.id || sec.getAttribute("aria-labelledby")) : "page";
  }
  document.addEventListener("click", function (e) {
    if (!on) return;
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    if (t.closest("#qr-open")) { track("card_qr_open", { page_type: "share_card" }); return; }
    if (t.closest("#share")) { track("card_share", { page_type: "share_card" }); return; }
    if (t.closest(".quote-tab-btn")) { track("quote_click", { cta_location: "quote_tab" }); return; }
    var a = t.closest("a[href]");
    if (!a) return;
    var href = a.getAttribute("href") || "", loc = where(a);
    if (/^tel:/i.test(href)) return track("call_click", { link_location: loc });
    if (/^sms:/i.test(href)) return track("text_click", { link_location: loc });
    if (/^mailto:/i.test(href)) return track("email_click", { link_location: loc });
    if (/\.vcf($|\?)/i.test(href) || a.id === "save" || /^blob:/.test(href) && a.hasAttribute("download"))
      return track("save_contact", { link_location: isCard ? "share_card" : loc });
    if (a.classList.contains("gal-link")) {
      var items = Array.prototype.slice.call(document.querySelectorAll(".gal-link"));
      return track("gallery_view", { photo_number: items.indexOf(a) + 1 });
    }
    var url; try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (/^https?:$/.test(url.protocol) && url.host !== location.host)
      return track("outbound_click", { link_domain: url.hostname, link_url: url.origin + url.pathname, link_location: loc });
    if (/(^|\/)contact\.html$/.test(url.pathname) && url.host === location.host && !/(^|\/)contact\.html$/.test(location.pathname))
      return track("quote_click", { cta_location: loc });
  }, true);

  /* Estimate form sent (site.js fires this after the form passes its checks) */
  document.addEventListener("tw:lead", function (e) {
    var d = (e && e.detail) || {};
    track("generate_lead", { service: d.service || "not chosen", property_type: d.property_type || "not chosen", method: d.method || "" });
  });

  /* Scroll depth 50% and 90%, once each per page */
  var hit = {};
  function onScroll() {
    if (!on) return;
    var h = document.documentElement, max = h.scrollHeight - window.innerHeight;
    var pct = max > 0 ? (window.scrollY || h.scrollTop) / max * 100 : 100;
    [50, 90].forEach(function (p) { if (pct >= p && !hit[p]) { hit[p] = 1; track("scroll_depth", { percent_scrolled: p }); } });
  }
  window.addEventListener("scroll", function () { if (window.requestAnimationFrame) requestAnimationFrame(onScroll); else onScroll(); }, { passive: true });
})();
