# Learnings

## Resolved Errors

2026-12-22 [seen:1] In a walk or script, serve the built site with `node_modules/.bin/astro preview --ignore-lock --port <free port>` as a child and kill it by its PID; `python3 -m http.server <port> --bind 127.0.0.1 -d dist` works too. Without the flag, Astro 7.5.3 run by an agent puts preview in the background and allows one per project: killing the shell's child leaves it running, and a later run says "Preview server already running" and never opens its port (`npx astro preview stop` ends it). — home-page: `accept` failed twice, "the walk did not run: exit 2".
2026-12-22 [seen:1] In a page's keyboard check, Tab forwards and then Shift+Tab back, and confirm no focused item sits under the sticky header. The room for the header is `scroll-padding-top` on `html` in `src/site.css`; keep it there, not as `scroll-margin-top` on sections. — home-page: the width checks passed and forward tabbing showed nothing, while Shift+Tab put focused items under the header.
