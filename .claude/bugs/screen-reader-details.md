# Two small things for screen readers

1. **A question's name ends in its mark.** The name of the first question is "Is it really free? −", because src/site.css draws the mark with `content` on `summary::after`. An empty alternative (`content:"+" / ""`) would leave it out, with no visible change. Reproduce: read the accessible name of any question on /.
2. **The closing band is outside every landmark.** src/layouts/Base.astro puts `<section class="band">` between main and footer. axe reports `region`, moderate, 3 nodes, at 1440 and 390 px, light and dark. It is on every page with the band.
