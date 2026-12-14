# Days left (Jours restants)

A test repository for **Claude widgets**: Home Screen widgets that run inside the Claude app for Android. The goal is to try out what the Claude widget engine can do, using a small but real example.

The widget shows up to 6 countdowns as tear-off calendar sheets, in a fixed grid of 3 columns by 2 rows. Countdowns are sorted by date, nearest first, filling the grid left to right, one row after the other. The style is modern and minimal, in white and grey. The widget's own text is in French.

## Usage

- **Add a countdown:** tap **+** and type a name followed by a date, e.g. `Vacances 14/02/2027`, `Noël 25/12` or `Bac 2027-06-15`. Without a year, the countdown restarts every year.
- **Remove a countdown:** tap **+** and type only its name.
- Each sheet shows the number of days left. In larger sizes it also shows the date, the number of weeks and one dot per remaining day.
- Past dates move to the end of the grid.

## Files

- `widget.js`: the widget code (Claude app widget engine, Jetpack Compose–style layout).
- `widget.json`: name, input settings and update schedule.

This code runs inside the Claude app for Android. It is not a standalone Android app.
