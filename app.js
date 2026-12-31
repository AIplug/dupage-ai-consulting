(function () {
  "use strict";

  var LEAD_URL =
    window.DUPAGE_AI_LEAD_URL ||
    "https://script.google.com/macros/s/AKfycbwLhi8NfgxaZcyortgbsihMDLQr0jlr-P9nAbm6IwifZS6dfMD1kt_XG5dRCuMkPrmaog/exec";
  var PIXEL_ID = window.DUPAGE_AI_PIXEL_ID || "1132900752840165";
  var BIZ_PHONE = "+18159052898";
  var BIZ_PHONE_DISPLAY = "(815) 905-2898";

  var $ = function (s) {
    return document.querySelector(s);
  };
  var $$ = function (s) {
    return Array.prototype.slice.call(document.querySelectorAll(s));
  };

  /* --------------------------------------------------------------------------
     All 37 DuPage County ZIP Codes
     -------------------------------------------------------------------------- */
  var DUPAGE_ZIPS = [
    ["60101", "Addison"],
    ["60103", "Bartlett"],
    ["60106", "Bensenville"],
    ["60108", "Bloomingdale"],
    ["60126", "Elmhurst"],
    ["60133", "Hanover Park"],
    ["60137", "Glen Ellyn"],
    ["60139", "Glendale Heights"],
    ["60143", "Itasca"],
    ["60148", "Lombard"],
    ["60157", "Medinah"],
    ["60172", "Roselle"],
    ["60181", "Villa Park"],
    ["60185", "West Chicago"],
    ["60187", "Wheaton"],
    ["60188", "Carol Stream"],
    ["60189", "Wheaton"],
    ["60190", "Winfield"],
    ["60191", "Wood Dale"],
    ["60439", "Lemont"],
    ["60502", "Aurora"],
    ["60504", "Aurora"],
    ["60514", "Clarendon Hills"],
    ["60515", "Downers Grove"],
    ["60516", "Downers Grove"],
    ["60517", "Woodridge"],
    ["60519", "Eola"],
    ["60521", "Hinsdale"],
    ["60523", "Oak Brook"],
    ["60527", "Willowbrook"],
    ["60532", "Lisle"],
    ["60540", "Naperville"],
    ["60555", "Warrenville"],
    ["60559", "Westmont"],
    ["60561", "Darien"],
    ["60563", "Naperville"],
    ["60565", "Naperville"]
  ];

  var ZIP_MAP = {};
  var TOWN_TO_ZIP = {};
  DUPAGE_ZIPS.forEach(function (pair) {
    ZIP_MAP[pair[0]] = pair[1];
    var key = pair[1].toLowerCase();
    if (!TOWN_TO_ZIP[key]) TOWN_TO_ZIP[key] = pair[0];
  });

  function detectDuPage(raw) {
    var text = (raw || "").trim();
    if (!text) return { match: false, zip: "", town: "" };
    var zipMatch = text.match(/\b(\d{5})\b/);
    if (zipMatch && ZIP_MAP[zipMatch[1]]) {
      return { match: true, zip: zipMatch[1], town: ZIP_MAP[zipMatch[1]] };
    }
    var lower = text.toLowerCase();
    for (var townKey in TOWN_TO_ZIP) {
      if (Object.prototype.hasOwnProperty.call(TOWN_TO_ZIP, townKey)) {
        if (lower.indexOf(townKey) !== -1) {
          var z = TOWN_TO_ZIP[townKey];
          return { match: true, zip: z, town: ZIP_MAP[z] };
        }
      }
    }
    return { match: false, zip: zipMatch ? zipMatch[1] : "", town: "" };
  }

  /* --------------------------------------------------------------------------
     Attribution Capture (sessionStorage) + Meta Pixel 1132900752840165
     -------------------------------------------------------------------------- */
  var ATTR_KEY = "dupage_ai_attr";
  function readAttr() {
    var stored = {};
    try {
      var prev = sessionStorage.getItem(ATTR_KEY);
      if (prev) stored = JSON.parse(prev) || {};
    } catch (e) {}
    try {
      var sp = new URLSearchParams(window.location.search);
      var keys = ["fbclid", "utm_source", "utm_medium", "utm_campaign", "utm_content"];
      var changed = false;
      keys.forEach(function (k) {
        var v = sp.get(k);
        if (v) {
          stored[k] = v;
          changed = true;
        }
      });
      if (changed) sessionStorage.setItem(ATTR_KEY, JSON.stringify(stored));
    } catch (e) {}
    return stored;
  }
  var capturedAttr = readAttr();

  function track(ev, params) {
    if (typeof window.fbq === "function") {
      window.fbq("track", ev, params || {});
    }
  }

  if (PIXEL_ID) {
    (function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      if (s && s.parentNode) s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", PIXEL_ID);
    track("PageView");
  }

  if ("IntersectionObserver" in window && $("#systems")) {
    var seenSystems = false;
    var sysObserver = new IntersectionObserver(
      function (entries) {
        if (
          !seenSystems &&
          entries.some(function (e) {
            return e.isIntersecting;
          })
        ) {
          seenSystems = true;
          track("ViewContent", { content_name: "Core B2B Systems" });
          sysObserver.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    sysObserver.observe($("#systems"));
  }

  /* --------------------------------------------------------------------------
     Reduced Motion + Save-Data Flags
     -------------------------------------------------------------------------- */
  var prefersReduced = function () {
    return !!(
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  };
  var isSaveData = function () {
    return !!(navigator.connection && navigator.connection.saveData);
  };
  var isMotionOff = function () {
    return prefersReduced() || isSaveData();
  };
  if (isSaveData()) document.documentElement.classList.add("save-data");

  /* --------------------------------------------------------------------------
     Full-Viewport Living Twilight Canvas (#bg-flow)
     -------------------------------------------------------------------------- */
  (function initTwilightCanvas() {
    var cvs = $("#bg-flow");
    var ctx = cvs && cvs.getContext ? cvs.getContext("2d", { alpha: false }) : null;
    if (!cvs || !ctx) return;

    var w = 0;
    var h = 0;
    var dpr = 1;
    var raf = 0;
    var lastTs = 0;
    var elapsed = 0;
    var lastScroll = window.scrollY || 0;
    var scrollVel = 0;

    var clouds = [
      { bx: 0.22, by: 0.24, rx: 0.22, ry: 0.18, sx: 0.00027, sy: 0.00033, px: 0.4, py: 1.1, rad: 0.62, c0: "rgba(15,89,105,.72)", c1: "rgba(15,89,105,.24)", c2: "rgba(15,89,105,0)" },
      { bx: 0.78, by: 0.30, rx: 0.20, ry: 0.20, sx: 0.00031, sy: 0.00025, px: 2.1, py: 0.6, rad: 0.58, c0: "rgba(19,104,120,.68)", c1: "rgba(19,104,120,.22)", c2: "rgba(19,104,120,0)" },
      { bx: 0.52, by: 0.68, rx: 0.26, ry: 0.18, sx: 0.00038, sy: 0.00029, px: 4.2, py: 2.5, rad: 0.56, c0: "rgba(255,125,42,.42)", c1: "rgba(255,125,42,.14)", c2: "rgba(255,125,42,0)" },
      { bx: 0.18, by: 0.76, rx: 0.18, ry: 0.22, sx: 0.00043, sy: 0.00036, px: 1.3, py: 3.9, rad: 0.48, c0: "rgba(255,180,105,.34)", c1: "rgba(255,180,105,.11)", c2: "rgba(255,180,105,0)" },
      { bx: 0.84, by: 0.74, rx: 0.22, ry: 0.19, sx: 0.00029, sy: 0.00041, px: 5.1, py: 1.8, rad: 0.54, c0: "rgba(19,104,120,.62)", c1: "rgba(255,125,42,.16)", c2: "rgba(15,89,105,0)" }
    ];

    var bokeh = [];
    for (var i = 0; i < 28; i++) {
      var s1 = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
      var r1 = s1 - Math.floor(s1);
      var s2 = Math.sin(i * 39.346 + 11.135) * 43758.5453;
      var r2 = s2 - Math.floor(s2);
      var s3 = Math.sin(i * 73.156 + 52.719) * 43758.5453;
      var r3 = s3 - Math.floor(s3);
      var depth = 0.35 + r3 * 0.85;
      bokeh.push({
        x: r1,
        y: r2,
        depth: depth,
        r: 2.4 + r3 * 7.5,
        vx: (r1 - 0.5) * 0.000018 * depth,
        vy: -(0.000014 + r2 * 0.000026) * depth,
        twinkleFreq: 0.0012 + r1 * 0.0018,
        phase: r2 * Math.PI * 2,
        warm: i % 4 !== 0
      });
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = Math.max(1, window.innerWidth || 1280);
      h = Math.max(1, window.innerHeight || 800);
      cvs.width = Math.round(w * dpr);
      cvs.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function render(t) {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#04171b";
      ctx.fillRect(0, 0, w, h);

      var dim = Math.max(w, h);
      var scrollShift = (lastScroll % Math.max(1, h * 3)) / (h * 3);

      ctx.globalCompositeOperation = "screen";
      for (var cIdx = 0; cIdx < clouds.length; cIdx++) {
        var c = clouds[cIdx];
        var cx = (c.bx + Math.sin(t * c.sx + c.px) * c.rx) * w;
        var cy = (c.by + Math.cos(t * c.sy + c.py) * c.ry + Math.sin(scrollShift * Math.PI * 2 + cIdx) * 0.05) * h;
        var rr = dim * c.rad;
        var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr);
        g.addColorStop(0, c.c0);
        g.addColorStop(0.48, c.c1);
        g.addColorStop(1, c.c2);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }

      ctx.globalCompositeOperation = "lighter";
      for (var bIdx = 0; bIdx < bokeh.length; bIdx++) {
        var p = bokeh[bIdx];
        var tw = 0.52 + 0.48 * Math.sin(t * p.twinkleFreq + p.phase);
        var alpha = (0.16 + 0.34 * p.depth) * tw;
        var px = p.x * w;
        var py = p.y * h;
        var pr = p.r * (0.85 + 0.25 * tw);
        var bg = ctx.createRadialGradient(px, py, 0, px, py, pr * 2.8);
        if (p.warm) {
          bg.addColorStop(0, "rgba(255,212,158," + alpha.toFixed(3) + ")");
          bg.addColorStop(0.4, "rgba(255,125,42," + (alpha * 0.58).toFixed(3) + ")");
          bg.addColorStop(1, "rgba(255,125,42,0)");
        } else {
          bg.addColorStop(0, "rgba(130,224,238," + (alpha * 0.75).toFixed(3) + ")");
          bg.addColorStop(0.45, "rgba(19,104,120," + (alpha * 0.42).toFixed(3) + ")");
          bg.addColorStop(1, "rgba(19,104,120,0)");
        }
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(px, py, pr * 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    }

    function step(ts) {
      raf = 0;
      if (document.hidden || isMotionOff()) {
        lastTs = 0;
        return;
      }
      if (!lastTs) lastTs = ts;
      var dt = Math.min(50, ts - lastTs);
      lastTs = ts;
      elapsed += dt;

      var sy = window.scrollY || 0;
      var dy = sy - lastScroll;
      lastScroll = sy;
      scrollVel = scrollVel * 0.88 + Math.max(-40, Math.min(40, dy)) * 0.12;

      for (var j = 0; j < bokeh.length; j++) {
        var p = bokeh[j];
        p.x += p.vx * dt;
        p.y += p.vy * dt - scrollVel * 0.00055 * p.depth * dt * 0.06;
        if (p.x < -0.05) p.x += 1.1;
        else if (p.x > 1.05) p.x -= 1.1;
        if (p.y < -0.05) p.y += 1.1;
        else if (p.y > 1.05) p.y -= 1.1;
      }
      render(elapsed);
      raf = requestAnimationFrame(step);
    }

    function sync() {
      if (isMotionOff()) {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
        lastTs = 0;
        render(elapsed || 12000);
        return;
      }
      if (document.hidden) {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
        lastTs = 0;
        return;
      }
      if (!raf) raf = requestAnimationFrame(step);
    }

    resize();
    render(12000);
    if (!isMotionOff() && !document.hidden) raf = requestAnimationFrame(step);
    window.addEventListener(
      "resize",
      function () {
        resize();
        if (isMotionOff()) render(elapsed || 12000);
      },
      { passive: true }
    );
    document.addEventListener("visibilitychange", sync);
    if (window.matchMedia) {
      var mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      if (mq.addEventListener) mq.addEventListener("change", sync);
    }
  })();

  /* --------------------------------------------------------------------------
     Sticky Header (Glass -> Solid) + #scroll-bar
     -------------------------------------------------------------------------- */
  (function initHeaderScroll() {
    var hdr = $("header");
    var bar = $("#scroll-bar");
    var ticking = false;

    function syncScroll() {
      ticking = false;
      var y = window.scrollY || document.documentElement.scrollTop || 0;
      if (hdr) hdr.classList.toggle("is-solid", y > 24);
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (bar) bar.style.transform = "scaleX(" + Math.min(1, Math.max(0, y / max)) + ")";
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(syncScroll);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    syncScroll();
  })();

  /* --------------------------------------------------------------------------
     Fail-Safe Scroll Reveals
     -------------------------------------------------------------------------- */
  (function initReveals() {
    var els = $$("[data-reveal]");
    if (!els.length) return;
    if (!prefersReduced() && "IntersectionObserver" in window) {
      document.documentElement.classList.add("has-reveal");
      var show = function (el) {
        el.classList.add("is-in");
      };
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              show(entry.target);
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
      );
      els.forEach(function (el) {
        io.observe(el);
      });
      var sweep = function () {
        var vh = window.innerHeight || 800;
        var atBottom = window.scrollY + vh >= document.documentElement.scrollHeight - 40;
        els.forEach(function (el) {
          if (!el.classList.contains("is-in")) {
            var r = el.getBoundingClientRect();
            if (atBottom || r.top < vh * 1.02) {
              show(el);
              io.unobserve(el);
            }
          }
        });
      };
      window.addEventListener("scroll", sweep, { passive: true });
      setTimeout(sweep, 600);
      setTimeout(sweep, 1800);
    } else {
      els.forEach(function (el) {
        el.classList.add("is-in");
      });
    }
  })();

  /* --------------------------------------------------------------------------
     Interactive 37-ZIP DuPage County Grid & Instant Checker (#area)
     -------------------------------------------------------------------------- */
  var onTownSelectedFromArea = null;

  (function initZipArea() {
    var grid = $("#zip-grid");
    var form = $("#zip-check-form");
    var input = $("#zip-input");
    var status = $("#zip-status");
    if (!grid) return;

    var pills = [];
    DUPAGE_ZIPS.forEach(function (pair) {
      var zip = pair[0];
      var town = pair[1];
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "zip-pill";
      btn.setAttribute("role", "listitem");
      btn.dataset.zip = zip;
      btn.dataset.town = town;
      btn.innerHTML = "<b>" + zip + "</b><span>" + town + "</span>";
      btn.addEventListener("click", function () {
        if (input) input.value = zip;
        checkZip(zip, true);
        if (typeof onTownSelectedFromArea === "function") {
          onTownSelectedFromArea(town + " " + zip);
        }
      });
      grid.appendChild(btn);
      pills.push(btn);
    });

    function clearHighlight() {
      pills.forEach(function (p) {
        p.classList.remove("is-match");
      });
    }

    function checkZip(val, fromClick) {
      var cleaned = (val || "").replace(/\D/g, "").slice(0, 5);
      clearHighlight();
      if (!cleaned) {
        status.className = "zip-status";
        status.textContent = "Enter any 5-digit ZIP to verify DuPage Core in-person coverage.";
        return;
      }
      if (cleaned.length < 5) {
        status.className = "zip-status";
        status.textContent = "Keep typing — enter all 5 digits.";
        return;
      }
      if (ZIP_MAP[cleaned]) {
        status.className = "zip-status is-hit";
        status.textContent =
          "DuPage Core Confirmed — " +
          ZIP_MAP[cleaned] +
          " (" +
          cleaned +
          ") qualifies for free in-person & Zoom 15-min live demos." +
          (fromClick ? " Town pre-filled in the demo form below." : "");
        var hit = pills.find(function (p) {
          return p.dataset.zip === cleaned;
        });
        if (hit) hit.classList.add("is-match");
      } else {
        status.className = "zip-status is-miss";
        status.textContent =
          cleaned +
          " is outside our 37-ZIP DuPage Core ring — you can still book the same free 15-min live demo over Zoom.";
      }
    }

    if (input) {
      input.addEventListener("input", function () {
        var digitsOnly = input.value.replace(/\D/g, "").slice(0, 5);
        if (input.value !== digitsOnly) input.value = digitsOnly;
        if (digitsOnly.length === 5 || digitsOnly.length === 0) checkZip(digitsOnly, false);
      });
    }

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        checkZip(input ? input.value : "", false);
      });
    }
  })();

  /* --------------------------------------------------------------------------
     Multi-Step B2B Lead Form (#quiz in #book)
     -------------------------------------------------------------------------- */
  (function initQuiz() {
    var box = $("#quiz");
    if (!box) return;

    var BUSINESS_TYPES = [
      "Personal / Home Computer Setup",
      "Home Service / Trade",
      "Salon / Local Shop",
      "Medical / Dental / Office",
      "E-com / Wholesale",
      "Other Local Business"
    ];

    var BOTTLENECKS = [
      "1-on-1 AI Setup on my computer & phone ($175 / 90 min)",
      "Missed calls & slow lead follow-up",
      "Website + CRM & Google reviews",
      "Manual spreadsheets & daily ops",
      "Custom AI workflow for team"
    ];

    var tick =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>';

    var visitId = "";
    try {
      var bytes = new Uint8Array(12);
      window.crypto.getRandomValues(bytes);
      visitId = Array.prototype.map
        .call(bytes, function (b) {
          return b.toString(16).padStart(2, "0");
        })
        .join("");
    } catch (e) {
      visitId = String(Date.now()) + Math.random().toString(16).slice(2, 10);
    }

    var state = {
      id: visitId,
      brand: "dupage-ai-consulting",
      business_type: "",
      town: "",
      in_dupage_zip: false,
      matched_zip: "",
      bottleneck: "",
      name: "",
      company: "",
      phone: "",
      email: "",
      time: "",
      time_label: "",
      day: null,
      hp_x7: ""
    };

    var step = 0; // 0, 1, 2, 3, or "end"
    var sending = false;
    var slowSend = false;
    var lastResult = null; // { how: 'saved'|'failed', sent }

    /* Validation helpers (1:1 with Packed Calendar Ads) */
    function digits(v) {
      if (!/^[\d\s().+-]+$/.test(v)) return "";
      var d = v.replace(/\D/g, "");
      if (d.length === 11 && d[0] === "1") return d.slice(1);
      return d.length === 10 ? d : "";
    }
    function realPhone(d) {
      return /^[2-9]\d\d[2-9]\d{6}$/.test(d) && !/^(\d)\1{9}$/.test(d);
    }
    function validEmail(v) {
      return /^[^\s@,]+@[^\s@,]+\.[^\s@,]{2,}$/.test(v);
    }

    /* America/Chicago next 3 open days slot generator */
    var ZONE = "America/Chicago";
    var HOURS = [10, 12, 15, 17, 19];
    var clock = new Intl.DateTimeFormat("en-US", {
      timeZone: ZONE,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric"
    });
    var dayName = new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      weekday: "short",
      month: "short",
      day: "numeric"
    });

    function hoursOn(dayMs) {
      var dow = new Date(dayMs).getUTCDay();
      if (dow === 0 || dow === 6) return HOURS;
      return HOURS.filter(function (h) {
        return h < 17;
      });
    }
    function wall(ms) {
      var p = {};
      clock.formatToParts(ms).forEach(function (x) {
        p[x.type] = +x.value;
      });
      return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
    }
    function momentMs(w) {
      return w - (wall(w) - w);
    }
    function hourName(h) {
      return (h % 12 || 12) + " " + (h < 12 ? "AM" : "PM");
    }
    function slotLabel(day, h) {
      return dayName.format(day) + " at " + hourName(h) + " CT";
    }
    function openDays() {
      var now = Date.now();
      var today = new Date(wall(now)).setUTCHours(0, 0, 0, 0);
      var list = [];
      for (var i = 0; list.length < 3 && i < 7; i++) {
        var day = today + i * 864e5;
        var md = dayName.format(day).slice(5);
        var base = /^(Jan 1|Dec 25)$/.test(md) ? [] : hoursOn(day);
        var avail = base.filter(function (h) {
          return momentMs(day + h * 36e5) - now >= 72e5;
        });
        if (avail.length) list.push({ day: day, hours: avail });
      }
      return list;
    }

    function el(tag, props) {
      var node = document.createElement(tag);
      if (props) {
        for (var k in props) {
          if (Object.prototype.hasOwnProperty.call(props, k)) {
            node[k] = props[k];
          }
        }
      }
      function appendKid(kid) {
        if (kid === null || kid === undefined || kid === false || kid === "") return;
        if (Array.isArray(kid)) {
          kid.forEach(appendKid);
        } else {
          node.append(kid);
        }
      }
      for (var i = 2; i < arguments.length; i++) {
        appendKid(arguments[i]);
      }
      return node;
    }

    function smsFallbackLink(sent) {
      var msg =
        "Hi Sebastian, I'd like a 15-min DuPage AI Consulting live demo. " +
        "Name: " + sent.name +
        " (" + sent.company + "). " +
        "Business: " + sent.business_type + ". " +
        "Town/ZIP: " + sent.town + ". " +
        "Bottleneck: " + sent.bottleneck + ". " +
        (sent.time_label ? "Preferred slot: " + sent.time_label + ". " : "") +
        "Phone: " + sent.phone + ". Email: " + sent.email + ".";
      return el("a", {
        className: "btn",
        textContent: "Text Request to " + BIZ_PHONE_DISPLAY,
        href: "sms:" + BIZ_PHONE + "?&body=" + encodeURIComponent(msg)
      });
    }

    function postLead(payload) {
      if (!LEAD_URL) return Promise.reject(new Error("Missing LEAD_URL"));
      var ctrl = typeof AbortController === "function" ? new AbortController() : null;
      var timer = setTimeout(function () {
        if (ctrl) ctrl.abort();
      }, 10000);

      return fetch(LEAD_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
        signal: ctrl ? ctrl.signal : undefined
      })
        .then(function (r) {
          return r.ok ? r.json() : Promise.reject(new Error("HTTP " + r.status));
        })
        .then(function (j) {
          if (!j || j.ok !== true) throw new Error("Not ok");
          return j;
        })
        .finally(function () {
          clearTimeout(timer);
        });
    }

    function submitLead() {
      var attr = readAttr();
      var dp = detectDuPage(state.town);
      state.in_dupage_zip = dp.match;
      state.matched_zip = dp.zip;

      var payload = {
        id: state.id,
        brand: "dupage-ai-consulting",
        business_type: state.business_type,
        town: state.town,
        in_dupage_zip: state.in_dupage_zip,
        matched_zip: state.matched_zip,
        bottleneck: state.bottleneck,
        name: state.name,
        company: state.company,
        phone: state.phone,
        email: state.email,
        time: state.time,
        preferred_slot: state.time_label,
        hp_x7: state.hp_x7,
        fbclid: attr.fbclid || "",
        utm_source: attr.utm_source || "",
        utm_medium: attr.utm_medium || "",
        utm_campaign: attr.utm_campaign || "",
        utm_content: attr.utm_content || ""
      };

      sending = true;
      slowSend = false;
      render(false);

      var hint = setTimeout(function () {
        slowSend = true;
        var w = $("#quiz .wait");
        if (w) w.textContent = "Still sending, hang on...";
      }, 3000);

      postLead(payload)
        .then(
          function () {
            track("Lead", { content_name: payload.business_type });
            return "saved";
          },
          function () {
            return "failed";
          }
        )
        .then(function (how) {
          clearTimeout(hint);
          sending = false;
          slowSend = false;
          lastResult = { how: how, sent: payload };
          step = "end";
          render(true);
        });
    }

    function render(shouldFocus) {
      box.textContent = "";
      var h = el("h3", { tabIndex: -1 });

      var backBtn = function (toStep) {
        return el("button", {
          type: "button",
          className: "undo",
          textContent: "Back",
          disabled: sending,
          onclick: function () {
            if (sending) return;
            step = toStep;
            render(true);
          }
        });
      };

      if (step === "end" && lastResult) {
        var sent = lastResult.sent;
        if (lastResult.how === "saved") {
          h.textContent = "Demo requested, " + sent.name + ".";
          box.append(
            h,
            el("p", {
              textContent:
                "Got it. I will text " +
                sent.phone +
                " personally to confirm your 15-minute live demo" +
                (sent.preferred_slot ? " for " + sent.preferred_slot : "") +
                "."
            }),
            el(
              "dl",
              {},
              el("div", {}, el("dt", { textContent: "Business" }), el("dd", { textContent: sent.company + " (" + sent.business_type + ")" })),
              el("div", {}, el("dt", { textContent: "Location" }), el("dd", { textContent: sent.town + (sent.in_dupage_zip ? " — DuPage Core" : " — Zoom Demo") })),
              el("div", {}, el("dt", { textContent: "Focus" }), el("dd", { textContent: sent.bottleneck })),
              sent.preferred_slot
                ? el("div", {}, el("dt", { textContent: "Preferred Slot" }), el("dd", { textContent: sent.preferred_slot }))
                : ""
            ),
            el("p", {}, "Save our business line: ", el("strong", { textContent: BIZ_PHONE_DISPLAY }), ".")
          );
        } else {
          h.textContent = "Connection hiccup — send by text in 1 tap.";
          box.append(
            h,
            el("p", {
              textContent:
                "Your details are saved below. Tap the button to text them straight to Sebastian at " +
                BIZ_PHONE_DISPLAY +
                "."
            }),
            smsFallbackLink(sent),
            backBtn(3)
          );
        }
      } else {
        var dots = el("div", {
          className: "five",
          innerHTML: [0, 1, 2, 3]
            .map(function (i) {
              var cls = i < step ? "did" : i === step ? "now" : "";
              return '<i class="' + cls + '">' + (i < step ? tick : i + 1) + "</i>";
            })
            .join("")
        });
        dots.setAttribute("role", "img");
        dots.setAttribute("aria-label", "Step " + (step + 1) + " of 4");
        box.append(dots);

        if (step === 0) {
          h.textContent = "Who is this for?";
          var list0 = el(
            "div",
            { className: "pickone" },
            BUSINESS_TYPES.map(function (t) {
              var b = el("button", {
                type: "button",
                textContent: t,
                onclick: function () {
                  state.business_type = t;
                  step = 1;
                  render(true);
                }
              });
              if (state.business_type === t) b.setAttribute("aria-pressed", "true");
              return b;
            })
          );
          box.append(h, el("small", { textContent: "Step 1 of 4 — Takes 30 seconds." }), list0);
        } else if (step === 1) {
          h.textContent = "What town or 5-digit ZIP are you in?";
          var miss1 = el("small", { className: "oops", id: "q-town-miss" });
          miss1.setAttribute("role", "alert");
          var badge = el("div", { className: "dupage-badge", hidden: true });
          var townInput = el("input", {
            id: "q-town",
            type: "text",
            maxLength: 60,
            autocomplete: "postal-code",
            placeholder: "e.g. Woodridge 60517 or Naperville",
            value: state.town
          });
          townInput.setAttribute("aria-describedby", "q-town-miss");
          townInput.setAttribute("aria-required", "true");

          function syncTownBadge() {
            var dp = detectDuPage(townInput.value);
            state.in_dupage_zip = dp.match;
            state.matched_zip = dp.zip;
            if (dp.match) {
              badge.hidden = false;
              badge.className = "dupage-badge";
              badge.textContent = "DuPage Core (" + dp.town + " " + dp.zip + ") — In-person & Zoom available";
            } else if (townInput.value.trim().length >= 5) {
              badge.hidden = false;
              badge.className = "dupage-badge is-zoom";
              badge.textContent = "Outside DuPage Core — 15-min Zoom live demo available";
            } else {
              badge.hidden = true;
            }
          }

          townInput.addEventListener("input", function () {
            state.town = townInput.value;
            miss1.textContent = "";
            townInput.removeAttribute("aria-invalid");
            syncTownBadge();
          });
          syncTownBadge();

          var form1 = el(
            "form",
            {
              noValidate: true,
              onsubmit: function (e) {
                e.preventDefault();
                state.town = townInput.value.trim();
                if (!state.town) {
                  miss1.textContent = "Enter your town or 5-digit ZIP code.";
                  townInput.setAttribute("aria-invalid", "true");
                  townInput.focus();
                  return;
                }
                var dp = detectDuPage(state.town);
                state.in_dupage_zip = dp.match;
                state.matched_zip = dp.zip;
                step = 2;
                render(true);
              }
            },
            el("div", { className: "field" }, el("label", { htmlFor: "q-town", textContent: "Town or 5-digit ZIP" }), townInput, miss1),
            badge,
            el("button", { className: "btn", type: "submit", textContent: "Next" })
          );
          box.append(h, form1, backBtn(0));
        } else if (step === 2) {
          h.textContent = "What do you want help with first?";
          var list2 = el(
            "div",
            { className: "pickone" },
            BOTTLENECKS.map(function (bText) {
              var b = el("button", {
                type: "button",
                textContent: bText,
                onclick: function () {
                  state.bottleneck = bText;
                  step = 3;
                  render(true);
                }
              });
              if (state.bottleneck === bText) b.setAttribute("aria-pressed", "true");
              return b;
            })
          );
          box.append(h, list2, backBtn(1));
        } else if (step === 3) {
          h.textContent = "Where should I send your demo confirmation?";

          function makeField(key, labelText, props) {
            var err = el("small", { className: "oops", id: "q-" + key + "-miss" });
            err.setAttribute("role", "alert");
            var inp = el(
              "input",
              Object.assign(
                {
                  id: "q-" + key,
                  value: state[key] || "",
                  readOnly: sending,
                  oninput: function () {
                    state[key] = inp.value;
                    err.textContent = "";
                    inp.removeAttribute("aria-invalid");
                  }
                },
                props
              )
            );
            inp.setAttribute("aria-describedby", err.id);
            inp.setAttribute("aria-required", "true");
            return {
              input: inp,
              err: err,
              wrap: el("div", { className: "field" }, el("label", { htmlFor: inp.id, textContent: labelText }), inp, err),
              bad: function (msg) {
                err.textContent = msg;
                inp.setAttribute("aria-invalid", "true");
              }
            };
          }

          var isPersonal = state.business_type === "Personal / Home Computer Setup";
          var fName = makeField("name", "Your name", { type: "text", maxLength: 50, autocomplete: "name", placeholder: "First & last name" });
          var fCompany = makeField("company", isPersonal ? "Company or role (optional)" : "Business name", { type: "text", maxLength: 60, autocomplete: "organization", placeholder: isPersonal ? "Optional — e.g. Personal / Home" : "Company or shop name" });
          if (isPersonal) fCompany.input.removeAttribute("aria-required");
          var fPhone = makeField("phone", "Cell phone (US 10-digit)", { type: "tel", maxLength: 24, autocomplete: "tel", placeholder: "(630) 555-0199" });
          var fEmail = makeField("email", "Email address", { type: "email", maxLength: 100, autocomplete: "email", placeholder: "you@company.com" });

          /* Preferred Demo Day / Time Picker (America/Chicago, next 3 open days) */
          var days = openDays();
          if (!state.day && days.length) state.day = days[0].day;
          var slotBox = el("div", { className: "slot-box" });
          var slotMiss = el("small", { className: "oops", id: "q-slot-miss" });
          slotMiss.setAttribute("role", "alert");
          var dayRow = el("div", { className: "picks" });
          dayRow.setAttribute("role", "group");
          dayRow.setAttribute("aria-label", "Preferred day");
          var timeRow = el("div", { className: "picks" });
          timeRow.setAttribute("role", "group");
          timeRow.setAttribute("aria-label", "Preferred time, Central time");

          function renderTimes(selectedDay) {
            timeRow.textContent = "";
            var found = days.find(function (d) {
              return d.day === selectedDay;
            });
            if (!found) return;
            Array.prototype.forEach.call(dayRow.children, function (btn) {
              btn.setAttribute("aria-pressed", String(+btn.dataset.day === selectedDay));
            });
            found.hours.forEach(function (hr) {
              var code = new Date(selectedDay + hr * 36e5).toISOString().slice(0, 13);
              var lbl = slotLabel(selectedDay, hr);
              var tb = el("button", {
                type: "button",
                disabled: sending,
                textContent: hourName(hr),
                onclick: function () {
                  if (sending) return;
                  state.time = code;
                  state.time_label = lbl;
                  slotMiss.textContent = "";
                  Array.prototype.forEach.call(timeRow.children, function (x) {
                    x.setAttribute("aria-pressed", String(x.dataset.code === code));
                  });
                }
              });
              tb.dataset.code = code;
              tb.setAttribute("aria-pressed", String(state.time === code));
              timeRow.appendChild(tb);
            });
          }

          days.forEach(function (dObj) {
            var db = el("button", {
              type: "button",
              disabled: sending,
              textContent: dayName.format(dObj.day),
              onclick: function () {
                if (sending) return;
                state.day = dObj.day;
                renderTimes(dObj.day);
              }
            });
            db.dataset.day = String(dObj.day);
            db.setAttribute("aria-pressed", String(state.day === dObj.day));
            dayRow.appendChild(db);
          });
          if (state.day) renderTimes(state.day);

          slotBox.append(
            el("strong", { textContent: "Preferred 15-min demo slot (Central Time)" }),
            dayRow,
            timeRow,
            slotMiss
          );

          /* Honeypot */
          var trapInput = el("input", {
            type: "text",
            name: "hp_x7",
            tabIndex: -1,
            autocomplete: "off",
            value: state.hp_x7,
            oninput: function () {
              state.hp_x7 = trapInput.value;
            }
          });
          var trapWrap = el("div", { className: "trap" }, el("label", {}, "Leave empty", trapInput));
          trapWrap.setAttribute("aria-hidden", "true");

          var submitBtn = el("button", {
            className: "btn",
            type: "submit",
            disabled: sending,
            textContent: sending ? "Sending..." : "Book My Free 15-Min Live Demo"
          });
          var waitEl = el("div", { className: "wait", textContent: slowSend ? "Still sending, hang on..." : "" });
          waitEl.setAttribute("role", "status");
          waitEl.setAttribute("aria-live", "polite");

          var form3 = el(
            "form",
            {
              noValidate: true,
              onsubmit: function (e) {
                e.preventDefault();
                if (sending) return;
                state.name = fName.input.value.trim();
                state.company = fCompany.input.value.trim();
                state.phone = fPhone.input.value.trim();
                state.email = fEmail.input.value.trim();
                state.hp_x7 = trapInput.value;

                var d = digits(state.phone);
                var badEl = null;

                if (!state.name) {
                  fName.bad("Enter your name.");
                  if (!badEl) badEl = fName.input;
                }
                if (!state.company && !isPersonal) {
                  fCompany.bad("Enter your business name.");
                  if (!badEl) badEl = fCompany.input;
                }
                if (isPersonal && !state.company) state.company = "Personal Setup";
                if (!state.phone) {
                  fPhone.bad("Enter your cell phone number.");
                  if (!badEl) badEl = fPhone.input;
                } else if (!d) {
                  fPhone.bad("Enter a 10-digit US phone number.");
                  if (!badEl) badEl = fPhone.input;
                } else if (!realPhone(d)) {
                  fPhone.bad("Check that phone number.");
                  if (!badEl) badEl = fPhone.input;
                }
                if (!state.email) {
                  fEmail.bad("Enter your email address.");
                  if (!badEl) badEl = fEmail.input;
                } else if (!validEmail(state.email)) {
                  fEmail.bad("Check that email address.");
                  if (!badEl) badEl = fEmail.input;
                }
                if (!state.time) {
                  slotMiss.textContent = "Pick a preferred day and time slot.";
                  if (!badEl) badEl = timeRow.querySelector("button") || dayRow.querySelector("button");
                }

                if (badEl) {
                  badEl.focus();
                  return;
                }

                state.phone = fPhone.input.value =
                  "(" + d.slice(0, 3) + ") " + d.slice(3, 6) + "-" + d.slice(6);
                submitLead();
              }
            },
            el("div", { className: "field-row" }, fName.wrap, fCompany.wrap),
            el("div", { className: "field-row" }, fPhone.wrap, fEmail.wrap),
            slotBox,
            trapWrap,
            submitBtn,
            waitEl,
            el("small", {
              textContent:
                "By submitting, you agree DuPage AI Consulting may call, text, or email you about your 15-minute live demo. Message rates may apply. Reply STOP to opt out."
            })
          );

          box.append(h, form3, backBtn(2));
        }
      }

      var footerLinks = el(
        "div",
        { className: "also2" },
        el("a", { href: "sms:" + BIZ_PHONE, textContent: "Text " + BIZ_PHONE_DISPLAY }),
        el("a", { href: "tel:" + BIZ_PHONE, textContent: "Call " + BIZ_PHONE_DISPLAY }),
        el("a", { href: "./privacy.html", textContent: "Privacy Policy" })
      );
      box.append(footerLinks);

      if (shouldFocus) {
        h.focus({ preventScroll: true });
      }
    }

    /* Wire up system card deep-links to pre-select bottleneck */
    $$("[data-pick-bottleneck]").forEach(function (link) {
      link.addEventListener("click", function () {
        var val = link.getAttribute("data-pick-bottleneck");
        if (val) state.bottleneck = val;
      });
    });

    /* Wire up ZIP pill clicks to pre-fill town */
    onTownSelectedFromArea = function (townZip) {
      state.town = townZip;
      var dp = detectDuPage(townZip);
      state.in_dupage_zip = dp.match;
      state.matched_zip = dp.zip;
      if (step === 1) render(false);
    };

    render(false);
  })();
})();
