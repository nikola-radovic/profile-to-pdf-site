# On phones the bold word in a row name looks lighter than its neighbors

**What you see.** Up to 640 px, the card "No More button" on /linkedin-save-to-pdf/ has "More" at weight 600 inside a name at weight 800, so the word meant to stand out is the lightest. On a computer all three words are 600 and "More" does not stand out.

**Reproduce.** Open /linkedin-save-to-pdf/ at 390 px and look at the last card under "Save to PDF is missing or not working".

**Cause.** In src/site.css, `strong{font-weight:600}` also applies inside `tbody th`, which is 800 on a phone.

**Where to look.** `tbody th strong{font-weight:inherit}` would even it out.

**Before fixing.** The approved design does the same, so this is the owner's call.
