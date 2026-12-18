/* Schreinerei Vogler — Skript
   Navigation, Einwilligung für externe Inhalte, Öffnungszeiten. */

(function () {
  "use strict";

  /* ---------- Navigation ---------- */
  var toggle = document.querySelector("[data-nav-toggle]");
  var nav = document.getElementById("hauptnavigation");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "Schließen" : "Menü";
    });
  }

  /* ---------- Einwilligung ---------- */
  var KEY = "sv-einwilligung";
  var banner = document.querySelector("[data-consent]");
  var settingsBox = document.querySelector("[data-consent-settings]");
  var mapBox = document.querySelector("[data-map]");
  var mapCheckbox = document.querySelector("[data-consent-map]");
  var saved = null;

  function read() {
    try {
      var raw = window.localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function write(state) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      /* Speichern nicht möglich: Einwilligung gilt für diese Seite. */
    }
    saved = state;
  }

  function current() {
    return saved || read();
  }

  function allowsMap() {
    var state = current();
    return !!(state && state.karte === true);
  }

  function loadMap() {
    if (!mapBox) return;
    var frame = mapBox.querySelector("iframe");
    if (frame) return;
    var src = mapBox.getAttribute("data-map-src");
    if (!src) return;
    var iframe = document.createElement("iframe");
    iframe.setAttribute("src", src);
    iframe.setAttribute("title", "Anfahrtskarte: Industriestraße 12, 88400 Biberach an der Riß (OpenStreetMap)");
    iframe.setAttribute("loading", "lazy");
    iframe.setAttribute("referrerpolicy", "no-referrer");
    mapBox.innerHTML = "";
    mapBox.appendChild(iframe);
  }

  function unloadMap() {
    if (!mapBox) return;
    var frame = mapBox.querySelector("iframe");
    if (frame) frame.parentNode.removeChild(frame);
    renderMapPlaceholder();
  }

  function renderMapPlaceholder() {
    if (!mapBox) return;
    if (mapBox.querySelector("iframe")) return;
    mapBox.innerHTML =
      '<div class="map__blocked">' +
      "<p><strong>Karte nicht geladen.</strong> Die Anfahrtskarte wird von OpenStreetMap eingebunden. " +
      "Dabei wird Ihre IP-Adresse an die OpenStreetMap Foundation übertragen. Wir laden die Karte erst, " +
      "wenn Sie zustimmen.</p>" +
      '<p class="btn-row" style="margin-top:16px"><button class="btn btn--ghost" type="button" data-map-load>Karte laden</button>' +
      '<a class="btn btn--ghost" href="datenschutz.html#karte">Mehr im Datenschutz</a></p>' +
      "</div>";
  }

  function showBanner(expandSettings) {
    if (!banner) return;
    banner.hidden = false;
    if (settingsBox) {
      settingsBox.hidden = !expandSettings;
    }
    if (mapCheckbox) {
      mapCheckbox.checked = allowsMap();
    }
    var first = banner.querySelector("button");
    if (first) first.focus();
  }

  function hideBanner() {
    if (banner) banner.hidden = true;
  }

  function decide(karte) {
    write({ karte: karte === true, zeitpunkt: new Date().toISOString() });
    hideBanner();
    if (allowsMap()) {
      loadMap();
    } else {
      unloadMap();
    }
  }

  if (banner) {
    banner.addEventListener("click", function (event) {
      var target = event.target;
      if (!(target instanceof Element)) return;

      if (target.closest("[data-consent-accept]")) {
        decide(true);
        return;
      }
      if (target.closest("[data-consent-essential]")) {
        decide(false);
        return;
      }
      if (target.closest("[data-consent-open]")) {
        if (settingsBox) settingsBox.hidden = false;
        return;
      }
      if (target.closest("[data-consent-save]")) {
        decide(!!(mapCheckbox && mapCheckbox.checked));
      }
    });
  }

  document.addEventListener("click", function (event) {
    var target = event.target;
    if (!(target instanceof Element)) return;

    if (target.closest("[data-consent-reopen]")) {
      event.preventDefault();
      showBanner(true);
      return;
    }

    var load = target.closest("[data-map-load]");
    if (load) {
      event.preventDefault();
      decide(true);
    }
  });

  if (mapBox) {
    if (allowsMap()) {
      loadMap();
    } else {
      renderMapPlaceholder();
    }
  }

  if (banner && !current()) {
    showBanner(false);
  }

  /* ---------- Öffnungszeiten ---------- */
  /* 0 = Sonntag … 6 = Samstag */
  var ZEITEN = {
    0: null,
    1: ["07:00", "16:30"],
    2: ["07:00", "16:30"],
    3: ["07:00", "16:30"],
    4: ["07:00", "16:30"],
    5: ["07:00", "12:00"],
    6: null
  };
  var TAGE = {
    0: "Sonntag",
    1: "Montag",
    2: "Dienstag",
    3: "Mittwoch",
    4: "Donnerstag",
    5: "Freitag",
    6: "Samstag"
  };

  var todayOut = document.querySelector("[data-today]");

  if (todayOut) {
    try {
      var now = new Date();
      var parts = new Intl.DateTimeFormat("de-DE", {
        timeZone: "Europe/Berlin",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).formatToParts(now);
      var map = {};
      parts.forEach(function (part) {
        map[part.type] = part.value;
      });

      var wochentag = { So: 0, Mo: 1, Di: 2, Mi: 3, Do: 4, Fr: 5, Sa: 6 }[map.weekday];
      var jetzt = parseInt(map.hour, 10) * 60 + parseInt(map.minute, 10);
      var zeiten = ZEITEN[wochentag];
      var text;

      if (!zeiten) {
        text = "Heute " + TAGE[wochentag] + ": Ruhetag";
      } else {
        var von = parseInt(zeiten[0].slice(0, 2), 10) * 60 + parseInt(zeiten[0].slice(3), 10);
        var bis = parseInt(zeiten[1].slice(0, 2), 10) * 60 + parseInt(zeiten[1].slice(3), 10);
        if (jetzt < von) {
          text = "Heute geöffnet von " + zeiten[0] + " bis " + zeiten[1];
        } else if (jetzt < bis) {
          text = "Heute geöffnet, bis " + zeiten[1] + " Uhr";
        } else {
          text = "Heute geschlossen, " + TAGE[wochentag] + " ab " + zeiten[0] + " Uhr wieder da";
        }
      }

      todayOut.textContent = text;

      var row = document.querySelector('[data-day="' + wochentag + '"]');
      if (row) row.classList.add("is-today");
    } catch (e) {
      todayOut.textContent = "";
    }
  }

  /* ---------- Jahr ---------- */
  var yearOut = document.querySelector("[data-year]");
  if (yearOut) {
    yearOut.textContent = String(new Date().getFullYear());
  }
})();
