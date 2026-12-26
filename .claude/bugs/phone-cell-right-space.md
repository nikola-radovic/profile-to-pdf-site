# Cells in one phone card keep 18 px of empty space on the right

**What you see.** Up to 640 px, the cells of "What can leave your computer" on /about/ end 18 px before the right edge of the card's content. The row name above them and the cells of the other tables use the whole width. At 375 px (measured 2026-12-26) no cell gets an extra line from it, so it hardly shows.

**Reproduce.** Open /about/#leaves at 375 px and read the computed `padding-right` of the `td` elements: 18 px. In the permissions table it is 0.

**Cause.** In src/site.css, `.c4 td{padding-right:18px}` is more specific than the phone rule `td{padding:10px 0 0}`.

**Where to look.** src/site.css, the line that starts with `.c4 td`. It could move into the query from 641 px above it, like the row-name widths.

**Before fixing.** It changes the look, so this is the owner's call.
