# Publishing checklist

The owner's own steps to put the site live at https://profiletopdf.com. Agents
never do these. Work from top to bottom: some steps wait for the one before.

DNS and the HTTPS certificate can each take up to a day. `<user>` is your GitHub
username.

## 1. Before you start

- [ ] `npm run ready` says "Ready to publish". Until then the workflow stops
      before publishing, and every push to `main` shows a red cross. That is
      intended.
- [ ] `npm run typecheck` and `npm test` pass on `main`.
- [ ] The site was opened on a real phone and a tablet. The main button there is
      the phone button, not "Add to Chrome". Over a plain `http` address it reads
      "Copy the link", because browsers allow sharing on `https` only.

## 2. The domain

- [ ] Buy `profiletopdf.com`. No extras are needed. Turn on automatic renewal.
- [ ] On its DNS page, remove the "parked" records at `@` and `www`.

## 3. Verify the domain on GitHub

Do this before any record points at GitHub, so nobody else can claim the domain.

- [ ] Your profile picture, **Settings**, **Pages**, **Add a domain**:
      `profiletopdf.com`. These are your account's settings, not the repository's.
- [ ] Add the TXT record GitHub shows, named `_github-pages-challenge-<user>`.
- [ ] Check it: `dig _github-pages-challenge-<user>.profiletopdf.com +nostats +nocomments +nocmd TXT`
- [ ] Click **Verify**. Leave the record in place for good.

## 4. The repository

- [ ] Before it is public: `git log --all --format='%ae %ce' | sort -u` shows only
      addresses you want to show. Anyone can read the address in every commit, and
      changing it later means rewriting the history.
- [ ] It is public: **Settings**, **General**, **Danger Zone**.
- [ ] **Settings**, **Pages**, **Source**: **GitHub Actions**.
- [ ] Push: `git push origin main`.
- [ ] In the **Actions** tab, "Publish" ends with two green ticks.
- [ ] **Settings**, **Pages**, **Custom domain**: `profiletopdf.com`, **Save**.
      The DNS check fails until step 5 is done.

Until the domain works, the `github.io` address shows the site without styles.
That is expected: the site is built for its own domain.

## 5. DNS

Read GitHub's page "Managing a custom domain for your GitHub Pages site" again on
the day. These values were read on December 22, 2026.

| Type | Name | Value |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| AAAA | `@` | `2606:50c0:8000::153` |
| AAAA | `@` | `2606:50c0:8001::153` |
| AAAA | `@` | `2606:50c0:8002::153` |
| AAAA | `@` | `2606:50c0:8003::153` |
| CNAME | `www` | `<user>.github.io` |

- [ ] Add the records. No wildcard record (`*`): it lets others take over
      addresses under the domain.
- [ ] If the DNS company has a proxy switch, set these records to "DNS only".
- [ ] Check them: `dig profiletopdf.com +noall +answer -t A` lists four lines.
- [ ] The DNS check in **Settings**, **Pages** passes.

## 6. HTTPS and a first look

- [ ] Tick **Enforce HTTPS** in **Settings**, **Pages**. It can take a day to
      appear.
- [ ] `curl -sI http://profiletopdf.com/` redirects to `https`.
- [ ] `curl -sI https://www.profiletopdf.com/` redirects to the address without
      `www`.
- [ ] https://profiletopdf.com/ shows the home page with its styles.
- [ ] https://profiletopdf.com/no-such-page/ shows the not-found page.
- [ ] https://profiletopdf.com/sitemap.xml lists the six pages.
- [ ] A store button opens the store page.
- [ ] On a phone, "Send this to my computer" opens the share menu.
- [ ] A draft post with the address shows the link-preview picture.

## 7. Google Search Console

- [ ] At https://search.google.com/search-console, add a property of the type
      **Domain**: `profiletopdf.com`.
- [ ] Add the TXT record it gives at `@`, then **Verify**. Leave it in place.
- [ ] **Sitemaps**: submit `https://profiletopdf.com/sitemap.xml`.

## 8. The visitor counter (Umami)

The website ID is shared with another site. Nothing new has to be created.

- [ ] Open the live site once, then the Umami dashboard.
- [ ] Add a filter: **Hostname** is `profiletopdf.com`. The visit shows up.
- [ ] Use that filter every time. Without it, both sites are mixed.
- [ ] Click a store button. The event `store-click` arrives with its page and
      position.
- [ ] Both sites share the plan's monthly limit of events. Look at it now and
      then.

## Publishing a change later

- [ ] Merge the finished branch into `main`. Run the three checks of step 1.
- [ ] Push `main` and watch the run in the **Actions** tab.

## If something goes wrong

- **The run failed.** Nothing changed online. Read the red step, fix it on a
  branch, and push again.
- **A bad version is live.** Take the change back:
  `git revert <commit>`, then `git push origin main`. Or open the last good run in
  the **Actions** tab and choose **Re-run all jobs**. GitHub allows that for 30
  days after the run.
- **The domain stopped working.** Check that the records of steps 3, 5 and 7 are
  still there.
