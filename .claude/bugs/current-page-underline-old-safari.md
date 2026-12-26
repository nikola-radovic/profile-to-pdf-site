# Older Safari may not underline the current page in the header

**What you see.** The header underlines the page you are on, such as "About" on /about/. Safari before 26.2 should show no underline there, on a Mac and on an iPhone. Not tried in one: this comes from the built CSS and from MDN's compatibility data. A screen reader still hears which page is the current one.

**Reproduce.** Open /about/ in Safari 26.1 or older, in a window wider than 1020 px. On a narrower one, open "Menu".

**Cause.** In src/site.css, `nav a[aria-current]` sets `text-decoration:underline` and `text-decoration-thickness:2px`. The build merges them into `text-decoration:underline 2px`. Safari knows a thickness in that place only from 26.2 on, and ignores the whole value.

**Where to look.** The line `nav a[aria-current]` in src/site.css. With `text-decoration-line:underline` in place of `text-decoration:underline` the build's minifier leaves the two apart (tried on 2026-12-26), and Safari knows both on their own since 12.1. Then try it in an older Safari.

**Before fixing.** In Chrome nothing should change.
