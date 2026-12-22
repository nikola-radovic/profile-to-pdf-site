# Decisions

`date | area | decision | why | alternative rejected`

2026-12-22 | pages | The home page is "planned" while it is a placeholder | It keeps an unfinished page out of the sitemap and out of Google | Marking it live from the start
2026-12-22 | pages | A planned page also gets noindex | The sitemap and noindex then follow one rule, `inSearch` | noindex on the not-found page only
2026-12-22 | links | A link to a planned page is an `<a>` without an address | It is plain text to a browser and needs no extra CSS in the menu | A `<span>` with its own menu styles
2026-12-22 | phone button | It sends the address of the current page. The not-found page sends the home page | The visitor picks up where they stopped, and the page has the store button | Sending the store address
2026-12-22 | phone button | When copying is refused too, the browser's own dialog shows the address | The visitor still gets the link, with no new wording | A button that does nothing
2026-12-22 | phone button | With scripts off, a phone shows the store link instead | "Send this to my computer" can't work without a script | A dead button
2026-12-22 | header | A tablet's header has no "Add to Chrome" | It can't install the extension | Showing a button that leads nowhere useful
2026-12-22 | footer | The version line links to the store without a tag | It gives the plain store link a place without new words | A separate line of text
2026-12-22 | previews | The link-preview picture tags appear once a page has a `preview` in `pages.ts` | A tag for a missing picture is a broken link | Writing the tags now
2026-12-22 | css | Phone buttons have 8 px of side padding | At 320 px and a 20 px root the text sat 2 px from the edge, off center | Letting the text wrap
2026-12-22 | tests | "ATS score" is allowed inside quotation marks | Approved text uses it to say what we don't offer | Allowing one page by name
