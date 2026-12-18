# Schreinerei Vogler — Gestaltungsprojekt

Statische Website für einen erfundenen Schreinerei-Meisterbetrieb in Biberach an der Riß.
Kein Build-Schritt, kein Framework: reines HTML, CSS und etwas JavaScript.

## Veröffentlichen über GitHub Pages

1. Neues Repository anlegen, zum Beispiel `schreinerei-vogler`.
2. Den gesamten Inhalt dieses Ordners in das Repository legen (nicht den Ordner selbst).
3. Im Repository: Settings → Pages → Source: „Deploy from a branch“, Branch `main`, Ordner `/ (root)`.
4. Die Seite erscheint unter `https://<benutzername>.github.io/schreinerei-vogler/`.

Alle Pfade sind relativ (`assets/…`, `leistungen.html`), deshalb funktioniert die Seite auch im Unterpfad.
Die Datei `.nojekyll` verhindert, dass GitHub Pages Dateien mit Unterstrich herausfiltert.

## Aufbau

```
index.html          Startseite
leistungen.html     Aufmaß, Beratung, Fertigung, Montage, Arbeitsschwerpunkte
referenzen.html     Ausgeführte Arbeiten und weitere Projekte
betrieb.html        Geschichte, Team, Werkstatt, Meisterbetrieb, Ausbildung
kontakt.html        Kontakt, Öffnungszeiten, Anfahrt (Karte nur nach Einwilligung)
impressum.html      Angaben nach § 5 DDG
datenschutz.html    Datenschutzerklärung
quellen.html        Quellenverzeichnis und Bildnachweise
404.html            Fehlerseite
assets/css          Stylesheet
assets/js           Navigation, Einwilligung, Öffnungszeiten
assets/fonts        Inter und IBM Plex Mono (lokal, keine Google-Fonts-Verbindung)
assets/img          Fotografien (Pexels) und Favicon
```

## Wichtig

- **Alle Firmenangaben sind erfunden**: Name, Anschrift, Telefonnummer, E-Mail-Adresse und USt-IdNr.
  Das steht auch im Impressum und im Fußbereich jeder Seite. Vor einer echten Nutzung müssten diese
  Angaben ersetzt werden.
- **Fotografien**: alle von Pexels, Lizenz erlaubt die kommerzielle Nutzung ohne Namensnennung.
  Vollständige Liste in `quellen.html`.
- **Karte**: OpenStreetMap wird erst nach Einwilligung geladen; die Einwilligung liegt im localStorage
  (`sv-einwilligung`) und lässt sich über „Cookie-Einstellungen“ im Fußbereich ändern.
- **Schriften**: lokal eingebunden, keine Verbindung zu Google Fonts.
