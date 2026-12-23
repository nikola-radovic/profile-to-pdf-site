# Row names in three kinds of table are squeezed on phones

**What you see.** On screens up to 640 px, each table row is a card. The row name gets only a part of the card's width, and the rest of its lines stays empty. Measured at 375 px:

| Table | Row name's share | What it does |
|---|---|---|
| "What can leave your computer" on /about/ | 34% | "Anonymous usage statistics: which features were used, ..." is 98 px wide in a 327 px card and 339 px high, 13 lines |
| "Why not just use LinkedIn's PDF?" on / | 22% | "Your profile's language" is 64 px wide and 78 px high, three lines |
| "What each permission is for" on /about/ | 46% | "generativelanguage.googleapis.com" is broken inside its words, over three lines |

The first one is the worst. Nothing is cut off. The table under #requirements is fine.

**Reproduce.** Open /about/#leaves at 375 px and look at the cards.

**Cause.** In src/site.css, `.c4 tbody th{width:34%}`, `.c2 tbody th{width:46%}` and `.compare .c3 tbody th{width:22%}` are more specific than the phone rules `tbody th{width:auto}` and `.compare th{width:auto}`.

**Where to look.** src/site.css, the line with those widths. They could apply from 641 px up only, like the `table-layout` rule above it.

**Before fixing.** The approved design does the same, so this is the owner's call.
