# The breadcrumb's link is marked by color alone

**What you see.** In "Home / LinkedIn Save to PDF", the link "Home" has no underline. Its color differs from the text beside it by 1.35:1 in light and 1.37:1 in dark; the accessibility guideline asks for 3:1 when color is the only mark. axe reports `link-in-text-block`, serious.

**Reproduce.** Open /linkedin-save-to-pdf/ and run axe, or look at the line above the headline.

**Cause.** In src/site.css, `nav a:not(.btn)` removes the underline, and `.crumb a:not(.btn)` only sets the color.

**Where to look.** `.crumb a:not(.btn)` in src/site.css: `text-decoration:underline` would settle it, for every page with a breadcrumb.

**Before fixing.** The approved design does the same, so this is the owner's call.

**Settled, 2026-12-26.** The link is underlined on the five pages with a breadcrumb, and its underline is 2 px under the pointer, like the site's other links in text. axe 4.14.1 finds no violation on any of the seven pages, in light and dark, at 390 and 1280 px. A test holds the underline.
