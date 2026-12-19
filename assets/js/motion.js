/* Schreinerei Vogler — Bewegung
   Grundsatz: Bewegung zeigt Arbeit, nicht Technik.
   Alles hier ist abschaltbar, nichts blockiert Scrollen oder Lesen. */

(function () {
  "use strict";

  var docEl = document.documentElement;
  var reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduce = reduceQuery.matches;
  var hasIO = "IntersectionObserver" in window;

  docEl.classList.add("js");

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function raf(fn) {
    var queued = false;
    return function () {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(function () {
        queued = false;
        fn();
      });
    };
  }

  /* ---------- Lesefortschritt ---------- */
  var bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);

  /* ---------- Kopfzeile: beim Hochscrollen zurück ---------- */
  var header = document.querySelector(".site-header");
  var lastY = window.pageYOffset;
  var tuckLimit = 140;

  function headerState() {
    if (!header) return;
    var y = window.pageYOffset;
    if (y > tuckLimit && y > lastY + 4) {
      header.classList.add("is-tucked");
    } else if (y < lastY - 4 || y < tuckLimit) {
      header.classList.remove("is-tucked");
    }
    lastY = y;
  }

  /* ---------- Überschriften in Wörter zerlegen ---------- */
  function splitWords(el) {
    if (!el || el.dataset.splitDone) return;
    var text = el.textContent.replace(/\s+/g, " ").trim();
    if (!text) return;
    var words = text.split(" ");
    el.textContent = "";
    words.forEach(function (word, i) {
      var outer = document.createElement("span");
      outer.className = "split-word";
      outer.style.setProperty("--d", i * 55 + "ms");
      var inner = document.createElement("span");
      inner.textContent = word;
      outer.appendChild(inner);
      el.appendChild(outer);
      if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
    el.dataset.splitDone = "1";
  }

  /* ---------- Einblenden ---------- */
  var groups = [
    ".hero__text > *",
    ".section__head > div",
    ".row-item",
    ".card",
    ".quellen li",
    ".steps > div",
    ".contact-band > div",
    ".facts__list li",
    ".craft__list li"
  ];

  function collectReveals() {
    var nodes = [];
    document.querySelectorAll("[data-reveal]").forEach(function (n) {
      nodes.push(n);
    });
    if (!reduce) {
      groups.forEach(function (sel) {
        document.querySelectorAll(sel).forEach(function (n, i) {
          if (n.closest(".hero") || n.closest("[data-craft]")) return;
          if (n.hasAttribute("data-reveal")) return;
          n.setAttribute("data-reveal", "");
          n.style.setProperty("--d", Math.min(i, 5) * 70 + "ms");
          nodes.push(n);
        });
      });
      document.querySelectorAll(".section figure:not(.hero__figure)").forEach(function (n) {
        if (n.closest("[data-craft]")) return;
        if (n.hasAttribute("data-reveal")) return;
        n.setAttribute("data-reveal", "media");
        nodes.push(n);
      });
    }
    return nodes;
  }

  var revealNodes = collectReveals();

  if (hasIO && !reduce) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealNodes.forEach(function (n) {
      io.observe(n);
    });
  } else {
    revealNodes.forEach(function (n) {
      n.classList.add("is-in");
    });
  }

  /* ---------- Zahlen hochzählen ---------- */
  function formatNumber(value, decimals, group) {
    var s = value.toFixed(decimals);
    if (group) {
      var parts = s.split(",");
      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      s = parts.join(",");
    }
    return s.replace(".", ",");
  }

  function countUp(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    if (isNaN(target)) return;
    var decimals = parseInt(el.getAttribute("data-count-decimals") || "0", 10);
    var group = el.getAttribute("data-count-group") === "true";
    if (reduce) {
      el.textContent = formatNumber(target, decimals, group);
      return;
    }
    var start = null;
    var dur = 1100;
    function step(ts) {
      if (start === null) start = ts;
      var p = clamp((ts - start) / dur, 0, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = formatNumber(target * eased, decimals, group);
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  var counters = document.querySelectorAll("[data-count]");
  if (hasIO && !reduce) {
    var cio = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          countUp(entry.target);
          cio.unobserve(entry.target);
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach(function (c) {
      cio.observe(c);
    });
  } else {
    counters.forEach(countUp);
  }

  /* ---------- Hero: ruhiger Tiefgang ---------- */
  var hero = document.querySelector(".hero");
  var heroImg = hero ? hero.querySelector(".hero__figure img") : null;
  var wide = window.matchMedia("(min-width: 900px)");

  function heroParallax() {
    if (!hero || !heroImg || reduce || !wide.matches) {
      if (heroImg) heroImg.style.transform = "";
      return;
    }
    var rect = hero.getBoundingClientRect();
    if (rect.bottom < 0) return;
    var p = clamp(-rect.top / rect.height, 0, 1);
    heroImg.style.transform = "translate3d(0," + (p * 34).toFixed(1) + "px,0) scale(" + (1.06 - p * 0.05).toFixed(3) + ")";
  }

  /* ---------- Sägespäne ---------- */
  var canvas = document.querySelector(".hero__dust");

  function startDust() {
    if (!canvas || reduce || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var motes = [];
    var running = false;
    var frame = 0;
    var width = 0;
    var height = 0;

    function resize() {
      var rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = clamp(Math.round((width * height) / 26000), 18, 64);
      motes = [];
      for (var i = 0; i < count; i++) {
        motes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.5 + Math.random() * 1.5,
          vx: -0.06 - Math.random() * 0.22,
          vy: 0.1 + Math.random() * 0.34,
          a: 0.12 + Math.random() * 0.34,
          tone: Math.random() > 0.55 ? "138,58,30" : "27,26,22"
        });
      }
    }

    function draw() {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);
      for (var i = 0; i < motes.length; i++) {
        var m = motes[i];
        m.x += m.vx;
        m.y += m.vy;
        if (m.y > height + 4) {
          m.y = -4;
          m.x = Math.random() * width;
        }
        if (m.x < -4) m.x = width + 4;
        ctx.beginPath();
        ctx.fillStyle = "rgba(" + m.tone + "," + m.a.toFixed(2) + ")";
        ctx.ellipse(m.x, m.y, m.r, m.r * 0.7, 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      frame++;
      window.requestAnimationFrame(draw);
    }

    function play() {
      if (running) return;
      running = true;
      window.requestAnimationFrame(draw);
    }

    function pause() {
      running = false;
    }

    resize();
    window.addEventListener("resize", raf(resize));
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) pause();
      else if (canvas.getBoundingClientRect().bottom > 0) play();
    });

    if (hasIO) {
      new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) play();
            else pause();
          });
        },
        { threshold: 0 }
      ).observe(hero || canvas);
    } else {
      play();
    }
  }

  /* ---------- Fertigung: angeheftete Folge ---------- */
  var craft = document.querySelector("[data-craft]");
  var craftSteps = craft ? craft.querySelectorAll(".craft__list li") : [];
  var craftImgs = craft ? craft.querySelectorAll(".craft__media img") : [];
  var craftCount = craft ? craft.querySelector(".craft__count") : null;
  var activeIndex = -1;

  function setCraftStep(i) {
    if (i === activeIndex) return;
    activeIndex = i;
    for (var s = 0; s < craftSteps.length; s++) {
      craftSteps[s].classList.toggle("is-active", s === i);
    }
    for (var m = 0; m < craftImgs.length; m++) {
      craftImgs[m].classList.toggle("is-active", m === i);
    }
    if (craftCount) {
      craftCount.textContent = ("0" + (i + 1)).slice(-2) + " / " + ("0" + craftSteps.length).slice(-2);
    }
  }

  function craftState() {
    if (!craft || !craftSteps.length) return;
    if (reduce || !wide.matches) {
      setCraftStep(0);
      return;
    }
    var rect = craft.getBoundingClientRect();
    var travel = craft.offsetHeight - window.innerHeight;
    if (travel <= 0) {
      setCraftStep(0);
      return;
    }
    var p = clamp(-rect.top / travel, 0, 0.9999);
    var i = Math.min(craftSteps.length - 1, Math.floor(p * craftSteps.length));
    setCraftStep(i);
  }

  /* ---------- Scrollschleife ---------- */
  var onScroll = raf(function () {
    var max = docEl.scrollHeight - window.innerHeight;
    var p = max > 0 ? clamp(window.pageYOffset / max, 0, 1) : 0;
    bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    headerState();
    heroParallax();
    craftState();
  });

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  /* ---------- Start ---------- */
  document.querySelectorAll("[data-split]").forEach(splitWords);
  window.requestAnimationFrame(function () {
    docEl.classList.add("is-ready");
  });

  onScroll();
  startDust();
  craftState();

  reduceQuery.addEventListener("change", function (e) {
    reduce = e.matches;
    if (reduce) {
      document.querySelectorAll("[data-reveal]").forEach(function (n) {
        n.classList.add("is-in");
      });
    }
    onScroll();
  });
})();
