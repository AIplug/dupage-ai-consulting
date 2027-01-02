(function () {
  "use strict";

  document.documentElement.classList.add("js-ready");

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
     Attribution Capture (sessionStorage) + Meta Pixel (Live Host Only + Local Spy)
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
  readAttr();

  function track(ev, params) {
    if (typeof window.fbq === "function") {
      window.fbq("track", ev, params || {});
    }
  }

  var isLocalHost = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|)$/.test(window.location.hostname);
  if (PIXEL_ID && !isLocalHost) {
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
  } else if (PIXEL_ID && isLocalHost) {
    window.__fbqCalls = window.__fbqCalls || [];
    window.fbq = window.fbq || function () {
      window.__fbqCalls.push(Array.prototype.slice.call(arguments));
    };
    window.fbq("init", PIXEL_ID);
    track("PageView");
  }

  var prefersReduced = function () {
    return !!(
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  };

  /* --------------------------------------------------------------------------
     Interactive 4-Room Cutaway Modal (Keyboard-Trapped, Escape Restores Focus)
     -------------------------------------------------------------------------- */
  var ROOMS = {
    prices: {
      kicker: "Room 01 — Prices",
      title: "Fast quotes & supplier price checks",
      desc: "Stops you from spending nights updating spreadsheets or typing the same estimates by hand.",
      bullets: [
        "Drafts clean customer estimates from your real price list in seconds",
        "Flags supplier cost jumps before they eat your margin",
        "Runs under your own logins with zero monthly lock-in"
      ],
      bottleneck: "Quote drafting & supplier price updates"
    },
    books: {
      kicker: "Room 02 — Books",
      title: "Daily profit, receipts & inbox triage",
      desc: "Sorts vendor emails, organizes receipts, and sends a plain-English daily snapshot.",
      bullets: [
        "Replaces bloated monthly tools with lean custom helpers",
        "Pulls orders, expenses, and inbox tasks into one clear morning view",
        "See it work on your real files before you pay a dollar"
      ],
      bottleneck: "Automating 1 repetitive daily task"
    },
    leads: {
      kicker: "Room 03 — New leads",
      title: "Instant missed-call text-back & follow-up",
      desc: "When you miss a call on a job or with a customer, an AI helper texts them back in seconds.",
      bullets: [
        "Replies immediately asking what they need and their ZIP code",
        "Logs every caller cleanly into your sheet and inbox",
        "Stops warm local buyers from calling the next business on Google"
      ],
      bottleneck: "Missed calls & slow lead follow-up"
    },
    owed: {
      kicker: "Room 04 — Money owed",
      title: "Polite overdue invoice & old-quote follow-up",
      desc: "Follows up automatically on unpaid invoices and quiet estimates without awkward chasing.",
      bullets: [
        "Sends polite, human-sounding reminders on overdue balances",
        "Re-engages past estimates that never said yes or no",
        "Brings cash in faster with zero extra desk hours"
      ],
      bottleneck: "Overdue invoices & old quote follow-up"
    }
  };

  (function initRoomModal() {
    var btns = $$(".room-btn");
    var backdrop = $("#room-modal-backdrop");
    var modal = $("#room-modal");
    var closeBtn = $("#modal-close");
    var kicker = $("#modal-kicker");
    var title = $("#modal-title");
    var desc = $("#modal-desc");
    var bullets = $("#modal-bullets");
    var cta = $("#modal-cta");
    if (!btns.length || !backdrop || !modal) return;

    var lastTrigger = null;

    function closeModal() {
      backdrop.hidden = true;
      document.body.style.overflow = "";
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus();
      }
    }

    function openModal(key, trigger) {
      var data = ROOMS[key];
      if (!data) return;
      lastTrigger = trigger;
      if (kicker) kicker.textContent = data.kicker;
      if (title) title.textContent = data.title;
      if (desc) desc.textContent = data.desc;
      if (bullets) {
        bullets.textContent = "";
        data.bullets.forEach(function (txt) {
          var li = document.createElement("li");
          li.textContent = txt;
          bullets.appendChild(li);
        });
      }
      if (cta) cta.setAttribute("data-pick-bottleneck", data.bottleneck);
      backdrop.hidden = false;
      document.body.style.overflow = "hidden";
      if (closeBtn) closeBtn.focus();
      track("ViewContent", { content_name: "room_" + key });
    }

    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        openModal(btn.getAttribute("data-room"), btn);
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    if (cta) cta.addEventListener("click", closeModal);
    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) closeModal();
    });
    document.addEventListener("keydown", function (e) {
      if (backdrop.hidden) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
      } else if (e.key === "Tab") {
        var focusables = modal.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])');
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  })();

  /* --------------------------------------------------------------------------
     Floating Header + Scroll Progress + Scroll-Scrubbed Manifesto
     -------------------------------------------------------------------------- */
  (function initScrollMotion() {
    var header = $("#site-header");
    var bar = $("#scroll-progress");
    var manifestoEl = $("#manifesto-text");
    var wordSpans = [];

    if (manifestoEl) {
      var rawText = (manifestoEl.textContent || "").trim();
      var words = rawText.split(/\s+/);
      manifestoEl.textContent = "";
      words.forEach(function (w, idx) {
        var sp = document.createElement("span");
        sp.className = "manifesto-word";
        sp.textContent = idx === words.length - 1 ? w : w + " ";
        manifestoEl.appendChild(sp);
        wordSpans.push(sp);
      });
    }

    var ticking = false;
    function update() {
      ticking = false;
      var sy = window.scrollY || 0;
      if (header) {
        header.classList.toggle("is-scrolled", sy > 36);
      }
      if (bar) {
        var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        var pct = Math.max(0, Math.min(1, sy / maxScroll));
        bar.style.transform = "scaleX(" + pct.toFixed(4) + ")";
      }
      if (manifestoEl && wordSpans.length) {
        if (prefersReduced()) {
          wordSpans.forEach(function (sp) {
            sp.classList.add("is-lit");
          });
        } else {
          var rect = manifestoEl.getBoundingClientRect();
          var vh = window.innerHeight || 800;
          var start = vh * 0.86;
          var end = vh * 0.24;
          var progress = Math.max(0, Math.min(1, (start - rect.top) / Math.max(1, start - end + rect.height * 0.45)));
          var litCount = Math.floor(progress * (wordSpans.length + 2));
          for (var i = 0; i < wordSpans.length; i++) {
            if (i < litCount) {
              wordSpans[i].classList.add("is-lit");
            } else {
              wordSpans[i].classList.remove("is-lit");
            }
          }
        }
      }
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    update();
  })();

  /* --------------------------------------------------------------------------
     Scroll Reveal Observer
     -------------------------------------------------------------------------- */
  (function initReveal() {
    var nodes = $$("[data-reveal]");
    if (!nodes.length) return;
    if (prefersReduced() || !("IntersectionObserver" in window)) {
      nodes.forEach(function (n) {
        n.classList.add("is-in");
      });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "60px 0px" }
    );
    nodes.forEach(function (n) {
      io.observe(n);
    });
  })();

  /* --------------------------------------------------------------------------
     Interactive Higgsfield V9 Reel Controls + System Tabs
     -------------------------------------------------------------------------- */
  (function initDemoStage() {
    var vid = $("#demo-video");
    var playBtn = $("#reel-play");
    var muteBtn = $("#reel-mute");

    if (vid && playBtn && muteBtn) {
      playBtn.addEventListener("click", function () {
        if (vid.paused) {
          var p = vid.play();
          if (p && typeof p.catch === "function") p.catch(function () {});
          playBtn.textContent = "Pause";
          playBtn.setAttribute("aria-pressed", "true");
        } else {
          vid.pause();
          playBtn.textContent = "Play Preview";
          playBtn.setAttribute("aria-pressed", "false");
        }
      });

      muteBtn.addEventListener("click", function () {
        vid.muted = !vid.muted;
        muteBtn.textContent = vid.muted ? "Sound Off" : "Sound On";
        muteBtn.setAttribute("aria-pressed", String(vid.muted));
      });
    }

    var tabs = $$('[role="tab"]');
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var targetId = tab.getAttribute("aria-controls");
        tabs.forEach(function (t) {
          var active = t === tab;
          t.setAttribute("aria-selected", String(active));
          var panel = document.getElementById(t.getAttribute("aria-controls"));
          if (panel) panel.hidden = !active;
        });
        if (targetId) {
          track("ViewContent", { content_name: targetId });
        }
      });
    });
  })();

  /* --------------------------------------------------------------------------
     Interactive 37-ZIP Checker & Clickable Grid
     -------------------------------------------------------------------------- */
  var onTownSelectedFromArea = null;

  (function initZipChecker() {
    var grid = $("#zip-grid");
    var form = $("#zip-check-form");
    var input = $("#zip-input");
    var status = $("#zip-status");
    if (!grid) return;

    DUPAGE_ZIPS.forEach(function (pair) {
      var zip = pair[0];
      var town = pair[1];
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "zip-chip";
      btn.dataset.zip = zip;
      btn.setAttribute("role", "listitem");
      btn.innerHTML = "<strong>" + town + "</strong><span>" + zip + "</span>";
      btn.addEventListener("click", function () {
        $$(".zip-chip.is-active").forEach(function (c) {
          c.classList.remove("is-active");
        });
        btn.classList.add("is-active");
        if (input) input.value = zip;
        if (status) {
          status.className = "zip-status is-hit";
          status.textContent = "Covered for free visit — " + town + " (" + zip + ") is in DuPage Core. Pre-filled below.";
        }
        if (typeof onTownSelectedFromArea === "function") {
          onTownSelectedFromArea(town + " " + zip);
        }
        var book = $("#book");
        if (book) book.scrollIntoView({ behavior: prefersReduced() ? "auto" : "smooth" });
      });
      grid.appendChild(btn);
    });

    if (form && input && status) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var raw = input.value.trim();
        var dp = detectDuPage(raw);
        $$(".zip-chip.is-active").forEach(function (c) {
          c.classList.remove("is-active");
        });
        if (dp.match) {
          var chip = grid.querySelector('[data-zip="' + dp.zip + '"]');
          if (chip) chip.classList.add("is-active");
          status.className = "zip-status is-hit";
          status.textContent = "Yes — " + dp.town + " (" + dp.zip + ") is covered for a free local visit and working sample.";
          if (typeof onTownSelectedFromArea === "function") {
            onTownSelectedFromArea(dp.town + " " + dp.zip);
          }
        } else if (raw.length >= 5) {
          status.className = "zip-status is-miss";
          status.textContent = "Outside DuPage Core — free 20-min Zoom visit and working sample are still available.";
          if (typeof onTownSelectedFromArea === "function") {
            onTownSelectedFromArea(raw);
          }
        } else {
          status.className = "zip-status is-miss";
          status.textContent = "Enter a 5-digit ZIP code (for example, 60517 for Woodridge).";
        }
      });
    }
  })();

  /* --------------------------------------------------------------------------
     4-Step Free Visit Booking Quiz (Preserves Live Google Apps Script Payload)
     -------------------------------------------------------------------------- */
  (function initQuiz() {
    var box = $("#quiz");
    if (!box) return;

    var BUSINESS_TYPES = [
      "Contractor / Home Services",
      "Small Store / Local Shop",
      "Salon, Spa or Studio",
      "Medical, Dental or Office",
      "Real Estate, Legal or Consulting",
      "Other Local Business"
    ];

    var BOTTLENECKS = [
      "Missed calls & slow lead follow-up",
      "Quote drafting & supplier price updates",
      "Overdue invoices & old quote follow-up",
      "Website, QR Google reviews & booking",
      "Automating 1 repetitive daily task"
    ];

    var state = {
      id: "dai-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6),
      business_type: "",
      town: "",
      in_dupage_zip: false,
      matched_zip: "",
      bottleneck: "",
      name: "",
      company: "",
      phone: "",
      email: "",
      day: 0,
      time: "",
      time_label: "",
      hp_x7: ""
    };

    var step = 0;
    var sending = false;
    var slowSend = false;
    var lastResult = null;
    var tick = "✓";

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
        "Hi Sebastian, I'd like a free visit & sample from DuPage AI Help. " +
        "Name: " + sent.name +
        " (" + sent.company + "). " +
        "Business: " + sent.business_type + ". " +
        "Town/ZIP: " + sent.town + ". " +
        "Focus: " + sent.bottleneck + ". " +
        (sent.preferred_slot ? "Preferred slot: " + sent.preferred_slot + ". " : "") +
        "Phone: " + sent.phone + ". Email: " + sent.email + ".";
      return el("a", {
        className: "btn btn-primary",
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
          h.textContent = "Free visit requested, " + sent.name + ".";
          box.append(
            h,
            el("p", {
              textContent:
                "Got it. I will text " +
                sent.phone +
                " personally to confirm your free visit and working sample" +
                (sent.preferred_slot ? " for " + sent.preferred_slot : "") +
                "."
            }),
            el(
              "dl",
              {},
              el("div", {}, el("dt", { textContent: "Business" }), el("dd", { textContent: sent.company + " (" + sent.business_type + ")" })),
              el("div", {}, el("dt", { textContent: "Location" }), el("dd", { textContent: sent.town + (sent.in_dupage_zip ? " — DuPage Free Visit" : " — Zoom") })),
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
          className: "quiz-steps",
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
          h.textContent = "What kind of business do you run?";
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
          box.append(h, el("small", { textContent: "Step 1 of 4 — Free visit, free estimate, free working sample." }), list0);
        } else if (step === 1) {
          h.textContent = "What town or 5-digit ZIP is your shop or office in?";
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
              badge.textContent = "DuPage Core (" + dp.town + " " + dp.zip + ") — Free in-person visit available";
            } else if (townInput.value.trim().length >= 5) {
              badge.hidden = false;
              badge.className = "dupage-badge is-zoom";
              badge.textContent = "Outside DuPage Core — Free 20-min Zoom visit & sample available";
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
            el("button", { className: "btn btn-primary", type: "submit", textContent: "Next" })
          );
          box.append(h, form1, backBtn(0));
        } else if (step === 2) {
          h.textContent = "Which AI employee do you want to see work first?";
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
          h.textContent = "Where should I send your free visit confirmation?";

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

          var fName = makeField("name", "Your name", { type: "text", maxLength: 50, autocomplete: "name", placeholder: "First & last name" });
          var fCompany = makeField("company", "Business name", { type: "text", maxLength: 60, autocomplete: "organization", placeholder: "Company or shop name" });
          var fPhone = makeField("phone", "Cell phone (US 10-digit)", { type: "tel", maxLength: 24, autocomplete: "tel", placeholder: "(630) 555-0199" });
          var fEmail = makeField("email", "Email address", { type: "email", maxLength: 100, autocomplete: "email", placeholder: "you@company.com" });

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
            el("strong", { textContent: "Preferred free-visit slot (Central Time)" }),
            dayRow,
            timeRow,
            slotMiss
          );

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
            className: "btn btn-primary",
            type: "submit",
            disabled: sending,
            textContent: sending ? "Sending..." : "Get My Free Visit & Sample"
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
                if (!state.company) {
                  fCompany.bad("Enter your business name.");
                  if (!badEl) badEl = fCompany.input;
                }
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
                "By submitting, you agree DuPage AI Help may call, text, or email you about your free visit and sample. Message rates may apply. Reply STOP to opt out."
            })
          );

          box.append(h, form3, backBtn(2));
        }
      }

      var footerLinks = el(
        "div",
        { className: "quiz-links" },
        el("a", { href: "sms:" + BIZ_PHONE, textContent: "Text " + BIZ_PHONE_DISPLAY }),
        el("a", { href: "tel:" + BIZ_PHONE, textContent: "Call " + BIZ_PHONE_DISPLAY }),
        el("a", { href: "./privacy.html", textContent: "Privacy Policy" })
      );
      box.append(footerLinks);

      if (shouldFocus) {
        h.focus({ preventScroll: true });
      }
    }

    $$("[data-pick-bottleneck]").forEach(function (link) {
      link.addEventListener("click", function () {
        var bVal = link.getAttribute("data-pick-bottleneck");
        if (bVal) state.bottleneck = bVal;
      });
    });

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
