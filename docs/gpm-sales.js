/* GPM homes for sale: renders the list of houses and each house's page on goodpropertymanager.com.
   Data comes from for-sale.json, which a person keeps by hand (see README.md). Nothing here reads AppFolio.
   The look is copied from gpm-listings.js (Homes for Rent). That file is not loaded or changed by this one. */
(function () {
  var script = document.currentScript;
  var BASE = script && /^https?:/.test(script.src) ? script.src.replace(/[?#].*$/, '').replace(/[^/]+$/, '') : 'https://gpm-stack.github.io/gpm-listings/';
  // Sale questions go to TJ's direct line, not the office line the rental pages use.
  var WHO = 'TJ Pierce', PHONE = '(601) 540-1788', TEL = 'tel:+16015401788', EMAIL = 'supportgpm@gmail.com';
  // "call TJ Pierce at (601) 540-1788 or email supportgpm@gmail.com", with both as links. The email is the company inbox, not TJ's own (changed December 2, 2026). about = a house address for the email's subject line.
  function reach(about) { return 'call ' + WHO + ' at <a href="' + TEL + '">' + PHONE + '</a> or email <a href="' + mailto(about) + '">' + EMAIL + '</a>'; }
  function mailto(about) { return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(about ? 'Question about ' + about : 'Question about a home for sale'); }
  // Carrot form "Question About This Property", the same one Homes for Rent uses. When the page includes it, "Ask about this home" opens it with the address filled in.
  var ASK_FORM_ID = 14;
  var STATUS = { 'available': ['Available', ''], 'under-contract': ['Under contract', ' hold'], 'sold': ['Sold', ' sold'] };
  var ORDER = ['available', 'under-contract', 'sold'];

  var CSS = [
    'body:has(.gh) .page-header, body:has(.gh) .entry-share { display: none !important; }',
    '.gh { --navy: #1e2a44; --navy-deep: #151e33; --gold: #c49a45; --gold-deep: #85621f; --ink: #1f2430; --muted: #5c6475; --line: #e1e4ea; --mist: #f4f5f8; color: var(--ink); font-family: Figtree, -apple-system, "Segoe UI", Roboto, sans-serif; text-align: left; }',
    '.gh *, .gh *::before, .gh *::after { box-sizing: border-box; }',
    '.gh h1, .gh h2 { font-family: "Source Serif 4", Georgia, serif !important; color: var(--navy) !important; letter-spacing: -0.01em; text-wrap: balance; margin: 0; }',
    '.gh p { margin: 0; } .gh a { text-decoration: none; }',
    '.gh-btn { display: inline-flex; align-items: center; justify-content: center; font-weight: 600; font-size: 15.5px; padding: 11px 18px; border-radius: 6px; border: 2px solid transparent; white-space: nowrap; cursor: pointer; min-height: 44px; }',
    '.gh-btn-navy { background: var(--navy); color: #fff !important; } .gh-btn-navy:hover { background: var(--navy-deep); }',
    '.gh-btn-gold { background: var(--gold); color: var(--navy-deep) !important; } .gh-btn-gold:hover { filter: brightness(1.06); }',
    '.gh-btn-ghost { background: #fff; color: var(--navy) !important; border-color: var(--line); } .gh-btn-ghost:hover { border-color: var(--gold); }',
    '.gh-btn:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }',
    '.gh-tag { display: inline-block; font-size: 12px; font-weight: 700; padding: 3px 9px; border-radius: 99px; background: #e7f4ec; color: #1f5b37; }',
    '.gh-tag.video, .gh-tag.hold { background: #fbefcf; color: #6b4f12; } .gh-tag.sold { background: var(--ink); color: #fff; } .gh-tag.tenant { background: var(--navy); color: #fff; }',
    '.gh-intro { display: grid; gap: 12px; max-width: 760px; margin-bottom: 22px; }',
    '.gh-intro h1 { font-size: clamp(30px, 4vw, 40px); } .gh-intro p { color: var(--muted); font-size: 17px; line-height: 1.6; }',
    '.gh-intro a, .gh-note a, .gh-box a:not(.gh-btn), .gh-ask > p a { color: var(--gold-deep); font-weight: 600; text-decoration: underline; }',
    // The appointment notice. TJ's wording, December 2, 2026: people must not go to a house without an appointment.
    '.gh-note { border: 1px solid #e6c9cd; border-radius: 10px; padding: 14px 18px; background: #fbf3f4; line-height: 1.55; margin-bottom: 22px; }',
    '.gh-note b { color: #7a1d27; } .gh a[href^="tel:"] { white-space: nowrap; }',
    '.gh-meta { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px 16px; align-items: baseline; margin-bottom: 18px; color: var(--muted); font-size: 14.5px; }',
    '.gh-meta b { color: var(--ink); font-size: 16px; }',
    '.gh-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 22px; }',
    '.gh-card { border: 1px solid var(--line); border-radius: 10px; overflow: hidden; background: #fff; display: grid; grid-template-rows: auto 1fr; }',
    '.gh-card .ph { position: relative; display: block; aspect-ratio: 4 / 3; background: var(--mist); max-width: 100%; }',
    '.gh-card .ph img { width: 100%; height: 100%; object-fit: cover; display: block; } .gh-card.is-sold .ph img { opacity: 0.6; }',
    '.gh-card .ph .none, .gh-gallery .gh-none { display: flex; align-items: center; justify-content: center; height: 100%; color: var(--muted); font-weight: 600; font-size: 14.5px; }',
    '.gh-card .tags, .gh-head .tags { display: flex; gap: 6px; flex-wrap: wrap; } .gh-card .tags { position: absolute; left: 10px; top: 10px; }',
    '.gh-card .info { padding: 16px 18px 18px; display: grid; gap: 6px; align-content: start; }',
    '.gh-rent { font-family: "Source Serif 4", Georgia, serif; font-size: 26px; font-weight: 700; color: var(--navy); }',
    '.gh-card .specs { font-weight: 600; font-size: 15px; } .gh-card .addr { color: var(--muted); font-size: 14.5px; } .gh-card .extra { color: var(--gold-deep); font-size: 14.5px; font-weight: 600; }',
    '.gh-card .acts { display: flex; gap: 8px; margin-top: 10px; } .gh-card .acts .gh-btn { flex: 1; padding: 10px 12px; font-size: 14.5px; }',
    '.gh-box { border: 1px solid var(--line); border-radius: 10px; padding: 24px 26px; background: var(--mist); display: grid; gap: 10px; justify-items: start; }',
    '.gh-box h2 { font-size: 24px; } .gh-box p { color: var(--muted); line-height: 1.6; }',
    '.gh-more { margin-top: 40px; }',
    '.gh-back { display: inline-block; margin-bottom: 14px; font-weight: 600; color: var(--gold-deep) !important; }',
    '.gh-head { display: grid; gap: 8px; margin-bottom: 20px; } .gh-head h1 { font-size: clamp(28px, 3.6vw, 38px); } .gh-head .sub { color: var(--muted); font-size: 16px; }',
    '.gh-facts { display: flex; flex-wrap: wrap; gap: 8px 22px; align-items: baseline; font-size: 16px; }',
    '.gh-gallery { display: flex; gap: 10px; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 8px; margin-bottom: 6px; }',
    // Sale photos come from phones, many of them upright. Each keeps its own shape at one shared height, so an upright photo is not cut down to a wide strip.
    '.gh-gallery img { flex: 0 0 auto; height: clamp(260px, 60vw, 540px); width: auto; border-radius: 8px; scroll-snap-align: start; }',
    // A wide banner photo (more than twice as wide as tall) fits the width of the page, so it is not blown up past the screen.
    '.gh-gallery img.gh-wide { height: auto; width: 100%; max-width: 1120px; }',
    '.gh-gallery .gh-none { flex: 0 0 auto; width: min(720px, 86%); aspect-ratio: 4 / 3; height: auto; border-radius: 8px; background: var(--mist); }',
    '.gh-hint { font-size: 13.5px; color: var(--muted); margin-bottom: 22px !important; }',
    '.gh-body { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); gap: 36px; align-items: start; }',
    '.gh-main { display: grid; gap: 26px; min-width: 0; } .gh-main h2 { font-size: 24px; margin-bottom: 10px; }',
    '.gh-desc p + p { margin-top: 12px; } .gh-desc { line-height: 1.65; }',
    '.gh-basics { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; margin: 0; }',
    '.gh-basics div { border: 1px solid var(--line); border-radius: 8px; padding: 12px 14px; background: #fff; } .gh-basics dt { color: var(--muted); font-size: 13.5px; } .gh-basics dd { margin: 2px 0 0; font-weight: 600; font-size: 17px; }',
    '.gh-inv { border: 1px solid var(--line); border-radius: 10px; padding: 22px; background: var(--mist); display: grid; gap: 12px; justify-items: start; }',
    '.gh .gh-inv h2 { margin: 0; } .gh-inv p { color: var(--muted); line-height: 1.6; } .gh-inv .gh-basics { width: 100%; }',
    '.gh-side { border: 1px solid var(--line); border-radius: 10px; padding: 22px; display: grid; gap: 14px; background: #fff; position: sticky; top: 16px; }',
    '.gh-side dl { display: grid; grid-template-columns: auto 1fr; gap: 6px 14px; margin: 0; } .gh-side dt { color: var(--muted); } .gh-side dd { margin: 0; font-weight: 600; text-align: right; }',
    '.gh-side .gh-btn { width: 100%; } .gh-side .small { font-size: 14px; color: var(--muted); }',
    '.gh-gallery .gh-vslide { flex: 0 0 auto; position: relative; width: min(720px, 86%); aspect-ratio: 4 / 3; max-width: 100%; margin: 0; padding: 0; border: 0; border-radius: 8px; overflow: hidden; background: #000; scroll-snap-align: start; cursor: pointer; display: block; }',
    '.gh-gallery .gh-vslide img { position: absolute; inset: 0; width: 100%; height: 100%; aspect-ratio: auto; object-fit: cover; border-radius: 0; opacity: 0.82; }',
    '.gh-gallery .gh-vslide iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }',
    '.gh-vslide:focus-visible { outline: 3px solid var(--gold); outline-offset: 2px; }',
    '.gh-play { position: absolute; left: 50%; top: 50%; width: 84px; height: 84px; margin: -42px 0 0 -42px; border-radius: 50%; background: var(--gold); box-shadow: 0 6px 24px rgba(0, 0, 0, 0.45); }',
    '.gh-play::after { content: ""; position: absolute; left: 34px; top: 24px; border-style: solid; border-width: 18px 0 18px 28px; border-color: transparent transparent transparent var(--navy-deep); }',
    '.gh-vlabel { position: absolute; left: 0; right: 0; bottom: 0; padding: 34px 18px 16px; background: linear-gradient(transparent, rgba(0, 0, 0, 0.78)); color: #fff; font: 600 18px/1.3 Figtree, -apple-system, "Segoe UI", Roboto, sans-serif; text-align: left; }',
    '.gh-loading { color: var(--muted); padding: 40px 0; }',
    '.gh-ask { border: 1px solid var(--line); border-radius: 10px; padding: 22px; background: var(--mist); scroll-margin-top: 16px; }',
    '.gh-ask > p { color: var(--muted); line-height: 1.6; margin-bottom: 14px; }',
    '.gh .gh-ask [id^="gform_"] h2 { font-family: Figtree, -apple-system, "Segoe UI", Roboto, sans-serif !important; font-size: 16px; line-height: 1.45; letter-spacing: 0; color: #7a1d27 !important; }',
    'body:has(.gh) #gform_wrapper_' + ASK_FORM_ID + ', body:has(.gh) #gform_confirmation_wrapper_' + ASK_FORM_ID + ' { display: none; }',
    '.gh .gh-ask #gform_wrapper_' + ASK_FORM_ID + ', .gh .gh-ask #gform_confirmation_wrapper_' + ASK_FORM_ID + ' { display: block; }',
    '.gh-bar { display: none; }',
    '@media (max-width: 980px) { .gh-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }',
    '@media (max-width: 900px) { .gh-body { grid-template-columns: minmax(0, 1fr); } .gh-side { position: static; }',
    '  .gh-bar { display: flex; align-items: center; gap: 8px; position: fixed; left: 0; right: 0; bottom: 0; z-index: 9990; padding: 10px 14px calc(10px + env(safe-area-inset-bottom, 0px)); background: #fff; border-top: 1px solid var(--line); box-shadow: 0 -4px 16px rgba(21, 30, 51, 0.12); }',
    '  .gh-bar .gh-rent { flex: 1; min-width: 0; font-size: 21px; white-space: nowrap; }',
    '  .gh-bar .gh-btn { padding: 11px 16px; }',
    '  body:has(.gh-bar) { padding-bottom: calc(70px + env(safe-area-inset-bottom, 0px)); } }',
    '@media (max-width: 600px) { .gh-grid { grid-template-columns: minmax(0, 1fr); } }'
  ].join('\n');

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function status(h) { return STATUS[h.status] ? h.status : 'available'; }
  // A package is several buildings sold as one (added December 31, 2026). It is an entry with "kind": "package". The page then
  // says "package" where it says "home", and the entry's own "specs" line stands where the beds and baths would be.
  function pack(h) { return h.kind === 'package'; }
  function noun(h) { return pack(h) ? 'package' : 'home'; }
  function specs(h) { if (h.specs) return h.specs; return [h.beds ? h.beds + ' bd' : '', h.baths ? h.baths + ' ba' : '', h.sqft ? h.sqft + ' sq ft' : ''].filter(Boolean).join(' · '); }
  function homeUrl(h) { return location.pathname + '?home=' + encodeURIComponent(h.slug); }
  function photo(p) { return /^https?:/.test(p) ? p : BASE + p; }
  function photos(h) { return (h.photos || []).filter(Boolean); }
  // "2026-12-02" is shown as "Dec 2, 2026". Read by hand so the day never slips with the visitor's time zone.
  function day(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || '');
    return m ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][parseInt(m[2], 10) - 1] + ' ' + parseInt(m[3], 10) + ', ' + m[1] : '';
  }
  function checked(h, data) { return day(h && h.checked) || day(data.updated_at); }
  function priceLine(h) { return status(h) === 'sold' ? 'Sold' : (h.price || 'Call for price'); }
  function tags(h) {
    var s = STATUS[status(h)];
    return '<span class="gh-tag' + s[1] + '">' + s[0] + '</span>' + (pack(h) ? '<span class="gh-tag tenant">Package deal</span>' : '') + (h.tenant ? '<span class="gh-tag tenant">' + (pack(h) ? 'Rented' : 'Tenant in place') + '</span>' : '') + (h.youtube ? '<span class="gh-tag video">Video tour</span>' : '');
  }

  function note(about) { return '<div class="gh-note"><b>By appointment only.</b> Please do not go to the property without an appointment. To set one up, ' + reach(about) + '.</div>'; }
  var MORE = '<div class="gh-box gh-more"><h2>Looking for something else?</h2><p>Tell us what you want to buy and we will keep you in mind when a house comes up.</p><a class="gh-btn gh-btn-navy" href="/contact-us/">Contact us</a></div>';

  function card(h, i) {
    var ph = photos(h), sold = status(h) === 'sold';
    return '<article class="gh-card' + (sold ? ' is-sold' : '') + '">' +
      '<a class="ph" href="' + homeUrl(h) + '">' + (ph.length ? '<img src="' + esc(photo(ph[0])) + '" alt="' + esc(h.address) + '" loading="' + (i < 6 ? 'eager' : 'lazy') + '"' + (/^(left|right|top|bottom)$/.test(h.photo_focus || '') ? ' style="object-position:' + h.photo_focus + '"' : '') + '>' : '<span class="none">Photos coming soon</span>') + '<span class="tags">' + tags(h) + '</span></a>' +
      '<div class="info"><div class="gh-rent">' + esc(priceLine(h)) + '</div>' +
      '<div class="specs">' + esc(specs(h)) + '</div><div class="addr">' + esc(h.address) + '</div>' +
      (h.tenant && h.rent && !sold ? '<div class="extra">Rented now at ' + esc(h.rent) + ' a month</div>' : '') +
      '<div class="acts"><a class="gh-btn gh-btn-navy" href="' + homeUrl(h) + '">View ' + noun(h) + '</a>' + (sold ? '' : '<a class="gh-btn gh-btn-ghost" href="' + homeUrl(h) + '&amp;ask=1">Ask about it</a>') + '</div></div>' +
      '</article>';
  }

  function grid(data) {
    var homes = data.homes.slice().sort(function (a, b) { return ORDER.indexOf(status(a)) - ORDER.indexOf(status(b)); });
    var open = homes.filter(function (h) { return status(h) !== 'sold'; }).length;
    var intro = '<div class="gh-intro"><h1>Homes for sale in Jackson, MS</h1><p>Houses GPM Sales and Management is selling. Tap a home to see the photos and the details. Questions? You can ' + reach('') + '.</p></div>';
    if (!homes.length) return intro + '<div class="gh-box"><h2>No homes are for sale right now</h2><p>New houses are listed here when they are ready. To hear what is coming up, ' + reach('') + '.</p></div>';
    return intro + note('') +
      '<div class="gh-meta"><b>' + open + ' home' + (open === 1 ? '' : 's') + ' for sale</b><span>Last checked ' + esc(day(data.updated_at)) + '</span></div>' +
      '<div class="gh-grid">' + homes.map(card).join('') + '</div>' + MORE;
  }

  function detail(h, data) {
    var st = status(h), sold = st === 'sold', ph = photos(h);
    var gallery = ph.map(function (p, i) { return '<img src="' + esc(photo(p)) + '" alt="' + esc(h.address) + ' photo ' + (i + 1) + '" loading="' + (i < 2 ? 'eager' : 'lazy') + '">'; }).join('');
    // The video tour is the first thing in the gallery; the player only loads when someone presses play.
    var video = h.youtube ? '<button type="button" class="gh-vslide" data-yt="' + esc(h.youtube) + '" aria-label="Play the video tour of ' + esc(h.address) + '"><img src="https://i.ytimg.com/vi/' + esc(h.youtube) + '/maxresdefault.jpg" alt=""><span class="gh-play" aria-hidden="true"></span><span class="gh-vlabel">Watch the video tour</span></button>' : '';
    var hint = ph.length || h.youtube ? '<p class="gh-hint">' + [h.youtube ? 'Video tour' : '', ph.length ? ph.length + ' photo' + (ph.length === 1 ? '' : 's') : ''].filter(Boolean).join(' and ') + (ph.length + (h.youtube ? 1 : 0) > 1 ? '. Swipe or scroll to see them all.' : '.') + '</p>' : '<p class="gh-hint">Photos are coming soon.</p>';
    var basics = [['Bedrooms', h.beds], ['Bathrooms', h.baths], ['Square feet', h.sqft], ['Year built', h.year_built], ['Type', h.type]].concat(h.facts || [])
      .filter(function (r) { return r[1]; }).map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('');
    var desc = (h.description || []).map(function (p) { return '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>'; }).join('');
    // The investor box only shows what the file gives it. The deal packet holds the rest, and it goes out by request.
    var invRows = [['Rent now', h.tenant && h.rent ? h.rent + ' a month' : ''], ['Lease ends', h.tenant ? day(h.lease_ends) : '']]
      .filter(function (r) { return r[1]; }).map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('');
    // The flyer is a PDF kept beside the photos. It opens in a new tab.
    var flyer = h.flyer && !sold ? '<a class="gh-btn gh-btn-ghost" href="' + esc(photo(h.flyer)) + '" target="_blank" rel="noopener">See the flyer (PDF)</a>' : '';
    var invBox = !sold && (h.packet || h.tenant || h.flyer) ? '<section class="gh-inv"><h2>For investors</h2>' +
      (h.tenant ? '<p>' + esc(h.tenant_note || 'This home has a tenant in place.') + '</p>' : '') + (invRows ? '<dl class="gh-basics">' + invRows + '</dl>' : '') +
      (h.packet ? '<p>Ask and we will send you the deal packet for this ' + (pack(h) ? 'package' : 'house') + '.</p><a class="gh-btn gh-btn-gold gh-ask-btn" data-ask="packet" href="/contact-us/">Send me the deal packet</a>' : '') + flyer + '</section>' : '';
    var inv = invBox;
    var rows = [['Price', sold ? '' : h.price], ['Status', STATUS[st][0]], ['Last checked', checked(h, data)]]
      .filter(function (r) { return r[1]; }).map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('');
    return '<a class="gh-back" href="' + location.pathname + '">&larr; All homes for sale</a>' +
      '<div class="gh-head"><div class="tags">' + tags(h) + '</div><h1>' + esc(h.street) + '</h1><p class="sub">' + esc(h.address) + '</p>' +
      '<div class="gh-facts"><span class="gh-rent">' + esc(priceLine(h)) + '</span><span>' + esc(specs(h)) + '</span></div></div>' +
      '<div class="gh-gallery">' + video + (gallery || (video ? '' : '<div class="gh-none">Photos coming soon</div>')) + '</div>' + hint +
      (sold ? '' : note(h.address)) +
      '<div class="gh-body"><div class="gh-main">' +
      (desc ? '<section class="gh-desc"><h2>About this ' + noun(h) + '</h2>' + desc + '</section>' : '') +
      (basics ? '<section><h2>The basics</h2><dl class="gh-basics">' + basics + '</dl></section>' : '') + inv +
      '<section class="gh-ask" id="gh-ask" style="display:none"><h2>Ask about this ' + noun(h) + '</h2><p>Send us your question about ' + esc(h.address) + '. For a faster answer, ' + reach(h.address) + '.</p></section></div>' +
      '<aside class="gh-side"><dl>' + rows + '</dl>' +
      (sold ? '<a class="gh-btn gh-btn-navy" href="' + location.pathname + '">See homes for sale</a>' : '<a class="gh-btn gh-btn-gold gh-ask-btn" href="/contact-us/">Ask about this ' + noun(h) + '</a>') +
      '<a class="gh-btn gh-btn-ghost" href="' + TEL + '">Call ' + PHONE + '</a>' +
      '<a class="gh-btn gh-btn-ghost" href="' + mailto(h.address) + '">Email us</a>' +
      '<p class="small">Calls about homes for sale go to ' + WHO + ' at GPM Sales and Management. Email: ' + EMAIL + '</p></aside></div>' +
      (sold ? '' : '<div class="gh-bar"><span class="gh-rent">' + esc(priceLine(h)) + '</span>' +
      '<a class="gh-btn gh-btn-ghost" href="' + TEL + '">Call</a><a class="gh-btn gh-btn-gold gh-ask-btn" href="/contact-us/">Ask</a></div>');
  }

  // Moves the page's question form into this home's page. Returns true when the form has just been sent or needs a fix, so the page can stay on it.
  function wireAsk(root, h) {
    var wrap = document.getElementById('gform_wrapper_' + ASK_FORM_ID) || document.getElementById('gform_confirmation_wrapper_' + ASK_FORM_ID);
    var box = root.querySelector('#gh-ask');
    if (!wrap || !box) return false;
    box.appendChild(wrap);
    function open(focus, packet) {
      box.style.display = '';
      var q = wrap.querySelector('textarea');
      var plain = 'I have a question about buying ' + h.address + ':\n', want = 'Please send me the deal packet for ' + h.address + '.\n';
      if (q && (!q.value || q.value === plain || q.value === want)) q.value = packet ? want : plain;
      box.scrollIntoView({ block: 'start' });
      var first = wrap.querySelector('input[type="text"], input[type="tel"], input[type="email"]');
      if (focus && first) first.focus({ preventScroll: true });
    }
    root.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.gh-ask-btn');
      if (!b) return;
      e.preventDefault(); open(true, b.getAttribute('data-ask') === 'packet');
    });
    var sent = /confirmation/.test(wrap.id) || wrap.querySelector('.gform_confirmation_message');
    if (sent || wrap.querySelector('.validation_error, .gform_validation_errors, .gfield_error')) {
      var note = box.querySelector('p');
      if (sent && note && note.parentNode === box) note.style.display = 'none';
      box.style.display = '';
      setTimeout(function () { box.scrollIntoView({ block: 'start' }); }, 60);
      return true;
    }
    // "Ask about it" on a card lands here with the form already open.
    if (new URLSearchParams(location.search).get('ask')) { open(false, false); return true; }
    return false;
  }

  function wireVideo(root) {
    var b = root.querySelector('.gh-vslide');
    if (!b) return;
    var img = b.querySelector('img'), id = b.getAttribute('data-yt');
    // YouTube answers with a tiny grey placeholder when a video has no large thumbnail; use the standard one then.
    function sized() { if (img.naturalWidth && img.naturalWidth <= 120 && !/hqdefault/.test(img.src)) img.src = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'; }
    img.addEventListener('load', sized); if (img.complete) sized();
    b.addEventListener('click', function () {
      var d = document.createElement('div'); d.className = 'gh-vslide';
      d.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0" title="' + esc(b.getAttribute('aria-label').replace(/^Play the v/, 'V')) + '" allow="autoplay; accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe>';
      b.parentNode.replaceChild(d, b);
    });
  }

  function wireWide(root) {
    [].forEach.call(root.querySelectorAll('.gh-gallery > img'), function (img) {
      function fit() { if (img.naturalWidth > 2 * img.naturalHeight) img.className = 'gh-wide'; }
      img.addEventListener('load', fit); if (img.complete) fit();
    });
  }

  function gone() {
    return '<a class="gh-back" href="' + location.pathname + '">&larr; All homes for sale</a><div class="gh-box"><h2>This home is no longer listed</h2><p>It may have been sold. See the homes for sale now, or call ' + WHO + ' at <a href="' + TEL + '">' + PHONE + '</a>.</p><a class="gh-btn gh-btn-navy" href="' + location.pathname + '">See homes for sale</a></div>';
  }

  function fallback() {
    return '<div class="gh-intro"><h1>Homes for sale in Jackson, MS</h1><p>We couldn&rsquo;t load our homes for sale just now. Call ' + WHO + ' at <a href="' + TEL + '">' + PHONE + '</a> and we will tell you what we have.</p></div>';
  }

  function mount() {
    var root = document.getElementById('gpm-sales');
    if (!root) { root = document.createElement('div'); root.id = 'gpm-sales'; (script && script.parentNode ? script.parentNode : document.body).insertBefore(root, script || null); }
    root.className = 'gh';
    var style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
    root.innerHTML = '<p class="gh-loading">Loading homes&hellip;</p>';
    fetch(BASE + 'for-sale.json?t=' + Math.floor(Date.now() / 300000), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) {
        data.homes = data.homes || [];
        var want = new URLSearchParams(location.search).get('home');
        if (!want) { root.innerHTML = grid(data); return; }
        var h = data.homes.filter(function (x) { return x.slug === want; })[0];
        root.innerHTML = h ? detail(h, data) : gone();
        if (h) document.title = h.street + ', ' + ((h.address || '').split(',').slice(-2, -1)[0] || 'Jackson').trim() + ' MS | ' + (status(h) === 'sold' ? 'Sold' : (h.price ? h.price + ' ' : '') + (pack(h) ? 'Package for Sale' : 'Home for Sale')) + ' | GPM';
        if (h) wireVideo(root);
        if (h) wireWide(root);
        if (h && wireAsk(root, h)) return;
        window.scrollTo(0, 0);
      })
      .catch(function () { root.innerHTML = fallback(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
