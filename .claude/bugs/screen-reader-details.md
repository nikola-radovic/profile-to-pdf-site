# Column names in phone tables may be read twice

**What you see.** Up to 640 px each cell shows its column's name through `td::before`, and the real column headings stay in the page, hidden from view only. Chrome's accessibility tree names a cell "When On by default" and still holds the heading "When". A screen reader may say the column's name twice. Not tried with a real one.

**Reproduce.** Read the accessible names of the cells under /about/#leaves at 390 px. Then listen to the same table with VoiceOver on a phone.

**Where to look.** `td::before` in src/site.css. An empty alternative (`content:attr(data-l) / ""`) would silence the label, but only helps if the screen reader still ties the cell to its heading while the table is drawn as cards. That is what the listening has to show.

**Update, 2026-12-24.** The two other points of this ticket are fixed: a question's name no longer ends in its sign, and the closing band is a named part of the page. A test holds each.
