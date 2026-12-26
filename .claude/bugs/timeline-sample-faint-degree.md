# The degree in the Timeline sample is almost unreadable

**What you see.** In the Timeline sample, under Education, "Master of Science in Computer Science" is a hairline-thin italic. On white it looks like pale grey, far lighter than every other line. It shows in the PDF and in its picture, on /resume-templates/ and in Home's templates block.

**Reproduce.** Open /samples/alex-morgan-timeline.pdf and look at Education.

**Cause.** The PDF embeds the font Montserrat-ThinItalic for that one line. The site only shows the file. The extension that made it ships a thin italic where a regular one is meant.

**Where to look.** The font has to be fixed in the extension first. Then export the sample again and replace public/samples/alex-morgan-timeline.pdf and src/assets/timeline.png together.

**Update, 2026-12-24.** The sample was exported again with version 1.6.1 and the line is still a hairline. The `pictures` entry in src/open-checks.ts is gone, so nothing holds publishing for this any more.

**Cause confirmed, 2026-12-24.** The file the extension uses as its Montserrat italic is a variable font. Its default weight is 100 (Thin), and the PDF is drawn at that weight. An italic with a fixed weight of 400 in its place would settle it.

**Settled, 2026-12-26.** Version 1.7.1 of the extension draws the line with Montserrat-Italic at its normal weight. The sample PDF and its picture were made again with it, and the degree is easy to read. Nothing else on the page changed.
