# GPM homes for rent

Keeps the Homes for Rent page on goodpropertymanager.com in sync with GPM's AppFolio listings.

- `sync/` reads the public AppFolio listings page (no login) and writes `docs/listings.json`.
- `.github/workflows/sync.yml` asks GitHub to run that every hour. GitHub skips many scheduled runs, so in practice it runs a few times a day. To refresh right away: **Actions → Sync AppFolio listings → Run workflow**.
- `docs/gpm-listings.js` draws the listings grid and each home's page on the website. The Carrot page only loads this script.
- If AppFolio can't be read, the sync fails without changing anything, so the website keeps the last good list. GitHub emails the account owner when a run fails.
- **To take a leased home off right away:** unpost it in AppFolio first. AppFolio's public page can keep showing it for up to two hours, and a sync in that time would put it back. So also add the home to `sync/hold.json` (its `uid` from `docs/listings.json`, its address, and an `until` date a day or two out) and delete it from `docs/listings.json`. The sync leaves out any home on hold. A hold ends by itself after its `until` date, and old holds can be deleted from the file at any time.

- **For Google:** Carrot sends the same page for every home's address and tells Google the real page is `/houses-for-rent/`. So `gpm-listings.js` corrects that after the page loads: a home on the list names its own address as the real page and gets its own description, and a home that is gone asks Google not to index it. The script cannot answer "not found"; only Carrot could.
- **That correction does not work (checked December 17, 2026).** Google goes by the tag Carrot sends, not the one the script sets afterwards, so single homes are still left out of Google. Google's own rules say a script should not change that tag.
- **A home's own page (a tryout, started December 17, 2026 with 257 Belaire Drive).** A real Carrot page under Homes for Rent, like `/houses-for-rent/257-belaire-drive/`, holds `<div id="gpm-listings" data-home="257-belaire-drive" data-list="/houses-for-rent/"></div>` and the same script. The script then shows that one home and leaves the page's address, title and description as Carrot sends them. When the home is gone it shows "no longer available" and asks Google not to index the page. Such a page has to be made by hand in Carrot when a home is listed and removed when it rents.
- **The page carries the home's own words.** `python3 tools/home-page-code.py <slug>` prints the code for the Carrot page: the home's address and description as plain text (taken from `docs/listings.json`, with any paragraph that names a dollar amount left out, since rent and fees can change), then the script. The script swaps that text for the full home page once the list loads. If the list does not load, the text stays. This matters because Google's page test skipped the list on December 17, 2026, saw "We couldn't load our listings", and called the page an error page.

Apply buttons go to AppFolio's application. Everything else (photos, video tours, details) stays on goodpropertymanager.com.

# GPM homes for sale

The Homes for Sale page on goodpropertymanager.com. It is separate from Homes for Rent: its own script, its own list, and nothing here reads AppFolio.

- `docs/for-sale.json` is the list of houses. **A person keeps it by hand.** Only put in what the public may see: never what GPM paid, the seller's name, or anything from a deal packet that was not approved for the website.
- `docs/gpm-sales.js` draws the list and each house's page. The Carrot page only loads this script. `docs/for-sale.html` is a test page.
- Photos go in `docs/for-sale/<house>/` and are named in the house's `photos` list.
- Each house has a `status`: `available`, `under-contract`, or `sold`. Change `checked` (and `updated_at` at the top) to today's date whenever someone confirms the list is still right. The page shows that date as "Last checked".
- Optional for a house: `tenant` (true or false), `rent`, `lease_ends`, `youtube` (the video's id), `description` (a list of paragraphs), and `packet` (true shows "Send me the deal packet").
- **A package of houses (published December 31, 2026).** Several buildings sold as one are one entry with `"kind": "package"`. The page then says "package" where it says "home", and shows a "Package deal" tag. Optional for a package, and for any house: `specs` (one line that stands where beds and baths would be, like "4 duplexes · 8 units"), `facts` (a list of pairs added to "The basics", like `["Price per unit", "$75,000"]`), `tenant_note` (the sentence in the investor box, like "All 8 units are rented."), `flyer` (a PDF kept beside the photos; it shows as "See the flyer (PDF)"), and `photo_focus` (`left`, `right`, `top` or `bottom`: which part of a wide first photo the card shows). A photo more than twice as wide as it is tall fits the width of the page. The first two packages are Theo's four-duplex and five-duplex packages. Their words and numbers are from his flyers. His sheet of rents by unit, taxes and insurance is not on the website: it goes out by request, through "Send me the deal packet".
- Every house page shows the notice "By appointment only. Please do not go to the property without an appointment." with the sales number, (601) 540-1788 (changed from TJ's personal number on December 31, 2026), and the company email, supportgpm@gmail.com. Calls about homes for sale go to TJ, not the office line.
- "Ask about this home" opens the same Carrot form Homes for Rent uses (form 14), with the address already typed in, so questions arrive where website leads already go.
