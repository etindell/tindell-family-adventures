# Family Photo Website

Unified static travel journal for family trips.

## Local Preview

From this folder:

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Then open:

```text
http://127.0.0.1:8765/
```

Homepage password: `TindellTrips`

## Structure

```text
index.html
trips/
  scotland/
  cdmx/
  colombia/
```

The homepage has the casual password gate. Trip pages do not have separate password prompts.

## Comments

The homepage and each trip page include a comments section powered by `assets/comments.js`.

Comments are saved in the visitor's browser with `localStorage`, so they work on a static GitHub Pages site without a backend. They are private to that browser/device and do not sync across visitors. Use the section's `Export` button to download a JSON copy of the notes for that page.

## Adding A Trip

Invoke the Codex skill:

```text
Use $family-photo-trip-blog to turn this folder of JPG trip photos into a new trip page.
```

Codex should analyze EXIF/GPS, make contact sheets, use outside research for places and clues, draft the day-by-day story for review, then add the approved trip under `trips/<slug>/`.
