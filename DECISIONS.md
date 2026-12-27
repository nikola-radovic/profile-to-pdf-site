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
2026-12-22 | questions | The shared part is one question, `Question.astro`, and its answer stands between the tags | Answers on other pages hold links, which must stay plain text while their page is planned | A list of plain strings
2026-12-22 | tables | `Table.astro` writes each cell's data label from its column's name | The label and the heading can't drift apart | Labels typed into every cell
2026-12-22 | facts | The oldest Chrome version moved to `site.ts` | The home page needs it in two places, and the structured data had it too | Writing 138 three times
2026-12-22 | tailoring | The sentence before and the sentence after are stored whole | Real output may change more than the marked words | One sentence with an insertion
2026-12-22 | css | The room for the sticky header moved from sections to the page (`scroll-padding-top`) | Going back with Shift+Tab, a question or a picture could sit under the header with its focus hidden | Leaving it for section links only
2026-12-22 | home | A space follows "Alex Morgan" on the profile card | The check for glued words needs it, and it can't be seen, because the name is its own line | An exception in the check
2026-12-22 | pictures | The formats and widths of every picture moved to `src/pictures.ts` | This page would have been the fourth copy | Writing them again
2026-12-22 | store link | In `StoreButton.astro` the sentence link stands last in the file | A full stop follows it, and anything after the link left a space before the full stop | A separate component for one link
2026-12-22 | tables | A table cell can be markup, such as a bold word | Two cells of the missing-button table name a button in bold | Cells as HTML in plain strings
2026-12-22 | save to pdf | The section addresses are the mock-up's | They are approved, and they say what the section holds | Shorter ones
2026-12-22 | css | The phone button inside the text has narrower sides where large text meets a narrow screen | At 320 px and a 20 px root it ran 22 px past the column. At a 16 px root it matches the mock-up | 8 px at every phone width
2026-12-22 | templates | `ResumePage.astro` takes `loading`, and a picture is lazy unless the page says "eager" | The first of the five loads at once here, and the three in Home's templates block wait | A second picture component for one page
2026-12-23 | tests | The small readers for a single page's tests are in `tests/page.mjs`. The four older test files keep their own | Two more pages would have made six copies | Moving the older ones in this change too
2026-12-23 | about | The narrow row names on phones stay as approved. The ticket `phone-table-row-names` now covers these tables too | The mock-up does the same | Changing the widths here
2026-12-23 | feature/privacy-page | Unlocked the test tests/privacy.test.mjs during the feature | Adds cases for wrong nesting and disguised headings that the security pass got through the script. The attribute sweep now puts each tag where it may stand | keeping the test as it was
2026-12-23 | feature/privacy-page | Changed the unlocked test tests/privacy.test.mjs again | Adds one case the review asked for: a last paragraph that is not closed | leaving the second change without a reason
2026-12-23 | policy | The script knows every tag, its place and its attributes, and stops at anything else | The page writes the copied HTML out as it is. A new kind of tag in the policy is then a choice, not an accident | Cleaning up what it does not know
2026-12-23 | policy | An address in the policy is any `https` or `mailto` one | A change shows up in `git diff src/policy`, and only the owner can write the original | Listing today's two addresses in the script
2026-12-23 | policy | A heading's address leaves out its number | A link still works when the sections are numbered anew | "2-data-usage"
2026-12-23 | policy | The recorded commit is the one that last changed the policy file | It stays the same while other files of the extension change | The newest commit there
2026-12-23 | policy | The page's date is `updated` in `src/policy/source.json`. The script fills in the original's own date | One place to set the final date, after the last copy | The date typed on the page
2026-12-24 | pictures | Pictures get a fourth width, 1500 px | The screens are now at double density, and a sharp display would still have got the 1000 px version | Keeping three widths
2026-12-24 | home | The profile card sits 28 px higher in the wide layout, and larger text gets more room above it | The sample's new LinkedIn address is longer, and the card covered its last letter | Hiding the end of the line
2026-12-24 | home | The three yellow marks keep their positions | Measured on the new Anchor page, each covers its line at every width from 320 to 1440 px | Moving them by a fraction of a pixel
2026-12-24 | previews | A preview shows the whole resume page, not a cropped one | Nothing is cut off, and it reads as a page at a small size | Letting the page run off the edge, like the closing band
2026-12-24 | previews | The script reads each headline from the built page | A changed headline can't differ from its picture's source | Typing the headlines in the script
2026-12-24 | rewrite | The Tailoring part keeps its stand-in sentence and the `rewrite` check stays open | None of three real runs gave a rewrite without added claims | Using the closest one, or cutting its extra words
2026-12-24 | pages | `modified` is 2026-12-24 on the four pages whose pictures changed | The sitemap and the article data give this date | Leaving the date of the first version
2026-12-24 | access | The closing band is a section named by its own headline | Screen readers can jump to it, and nothing looks different | Moving it into main, where the band's styles and the page tests would change
2026-12-24 | access | The + and the minus on a question get an empty text alternative, after a plain `content` | The sign stays out of the question's name, and older browsers still draw it | Real elements in the page for a sign
2026-12-24 | policy | Copied the policy again before the release check does | The copy said that emptying the key field keeps the saved Gemini key, and left out data that now goes to Google | Waiting for the release check
2026-12-24 | publishing | The checklist asks to look at the addresses in the commits before the repository is public | They are part of the history anyone can read | Rewriting the history in this run
2026-12-26 | policy | The script also accepts a line break between a tag's attributes. The tags, places and values it allows stay the same | The original now has a link written on two lines, and it is only read | Changing the original's layout
2026-12-26 | pages | `modified` is 2026-12-26 on the five pages whose text changed | The sitemap and the article data give this date | Changing it on the privacy page only
2026-12-26 | rewrite | The Tailoring part shows the sentence from the first real run with version 1.7.1, and the `rewrite` check is gone | The run added "using Spark" to the sentence and changed nothing else in the job's text | Keeping the stand-in
2026-12-26 | pictures | The four screens and the other four samples stay as they are | Taken again with version 1.7.1 and compared pixel by pixel, they look the same | Replacing every file
2026-12-26 | tables | The Gemini address gets a `<wbr>` after its first dot, switched off from 641 px up | At 320 px and a 20 px root it is 364 px wide in a card of 234 px, and wide screens must stay the same | Two inline-block spans: the browser's search no longer finds the address
2026-12-26 | tables | `compare-text` treats `<wbr>` as part of the line | It printed the address as two lines, although the visible text is the same | Listing it as an expected difference
2026-12-26 | breadcrumb | The underline has no thickness of its own | The build merges the two into one value that Safari before 26.2 ignores, and in Chrome it is drawn like the 1 px of the other links | `text-decoration-thickness:1px` beside it
2026-12-26 | breadcrumb | Under the pointer the underline is 2 px | The underline used to appear there, so nothing would change any more. The site's other links in text do the same | No change under the pointer
2026-12-26 | tables | A bold word in a row name inherits the name's weight, on phones and computers. This differs from the approved design | The owner approved the change. At 600 inside 800, "More" was the lightest word of its name on a phone | A fixed 800 on phones: a second place to change when the name's weight changes
2026-12-26 | release | The four open checks are closed on the owner's word: three hand checks passed, and version 1.7.1 reaches the store before the site goes online | The store still showed 1.7.0 on this day, so the order of the two steps matters | Keeping `release` open until the store shows 1.7.1
2026-12-26 | tailor | "Yes: it goes into the rewrite" became "it can go into the rewrite" | Version 1.7.1 leaves a confirmed skill out when no sentence fits it, and the owner approved the words | Keeping the approved sentence
2026-12-26 | home | The date under the comparison table moved too | It names the same LinkedIn help page, which was read again and says the same | Changing the date on the Save to PDF page only
2026-12-28 | contact | The address changed in the policy's original too, with its "Last Updated" date, and was copied from there. The owner chose this | The policy page would have kept the old address, and a copy is never changed by hand | Changing `site.ts` only
2026-12-28 | pages | `modified` is 2026-12-28 on About and Privacy only | Their own text changed. On the other pages only the footer did | The new date on every page
