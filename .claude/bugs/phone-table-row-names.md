# Row names in the comparison table are squeezed on phones

**What you see.** On screens up to 640 px, each row of "Why not just use LinkedIn's PDF?" is a card. Its row name gets 22% of the card, so "Your profile's language" takes three lines at 375 px (64 px wide, 78 px high) while the rest of the line is empty. The table under #requirements is fine.

**Reproduce.** Open / at 375 px and look at the cards.

**Cause.** In src/site.css, `.compare .c3 tbody th{width:22%}` is more specific than the phone rule `.compare th{width:auto}`.

**Where to look.** src/site.css, the 22% rule. It could apply from 641 px up only.

**Before fixing.** The approved design does the same, so this is the owner's call.
