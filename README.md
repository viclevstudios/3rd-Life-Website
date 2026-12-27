# 3rd Life

Statische Infoseite zum Minecraft-Projekt 3rd Life. Öffne `index.html` direkt im Browser. Die Website benötigt keinen Build und keine Paketinstallation.

## Inhalte pflegen

Die fünf Seiten liegen als HTML-Dateien im Stammverzeichnis. `style.css` enthält das Layout und `site.js` steuert die interaktiven Elemente. Bilder, Schriften, Lizenzhinweise und der Trailer liegen unter `assets/`. Verwende relative Links, damit die Seite auch unter einem GitHub-Projektpfad funktioniert.

## Später auf GitHub Pages veröffentlichen

1. Übertrage dieses Website-Repository mit dem Branch `main` auf GitHub. Halte die Serveradresse, Zugangsdaten und private Einladungen außerhalb des Repositories.
2. Öffne im GitHub-Repository **Settings → Pages**.
3. Wähle unter **Build and deployment** die Quelle **Deploy from a branch**, den Branch **main** und den Ordner **/ (root)**. Speichere die Einstellungen.

Die Datei `.nojekyll` lässt die statischen Dateien unverändert. Weitere Details stehen in der [Anleitung von GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
