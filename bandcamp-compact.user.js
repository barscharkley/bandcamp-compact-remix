// ==UserScript==
// @name         Bandcamp Compact
// @namespace    bandcamp-compact
// @version      0.5.2
// @description  Compact Bandcamp album pages: tracklist and credits up top, tighter layout that fits a half-screen window, plus a volume bar and preview MP3 download links.
// @match        *://*.bandcamp.com/album/*
// @run-at       document-idle
// @grant        unsafeWindow
// @grant        GM_download
// @license      MIT
// @connect      bcbits.com
// ==/UserScript==

(function () {
  'use strict';

  // ---------------------------------------------------------------
  // Styles
  // ---------------------------------------------------------------
  var css = `
@charset "UTF-8";

/* ---- Header: one row of nav | banner | artist logo ---- */
#customHeaderWrapper {
  display: flex !important;
  flex-wrap: wrap;
  align-items: stretch;
  gap: 10px 18px;
  margin: -35px -30px 20px -30px !important;
}
#customHeaderWrapper > #customHeader { order: 1; flex: 1 1 0; min-width: 0; }
#customHeaderWrapper > .band-navbar-wrapper {
  order: 0;
  flex: 0 0 auto;
  display: flex;
  align-items: center;
}
#customHeaderWrapper > .bc-header-logo {
  order: 2;
  flex: 0 0 auto;
  width: 120px;
  height: 120px;
  align-self: center;
}
#customHeaderWrapper > .bannercontainer { order: 4; flex: 1 0 100%; width: auto !important; }
#customHeaderWrapper > .bannercontainer:not(:has(*)) { display: none !important; }

#band-navbar {
  display: flex !important;
  flex-direction: column;
  margin: 0 !important;
  padding: 0 !important;
}
#band-navbar > li { display: block; margin: 0 !important; }
#band-navbar > li a { display: block; line-height: 26px !important; padding: 2px 10px 0 !important; }

#customHeader > .desktop-header { min-height: 0 !important; width: auto !important; }
#customHeader > .desktop-header a { display: block; width: 100%; }
#customHeader > .desktop-header img {
  display: block;
  width: 100% !important;
  height: 132px !important;
  object-fit: cover !important;
  object-position: 50% 45% !important;
}
.bc-header-logo .artists-bio-pic { width: 120px; height: 120px; margin: 0; }
.bc-header-logo img {
  width: 120px; height: 120px;
  object-fit: cover; display: block;
  border-radius: 6px;
}

/* ---- "supported by" and its comments: gone ---- */
.trackView .middleColumn .collected-by { display: none !important; }

/* ---- Title over the artist line (a long title would look broken beside it) ---- */
.trackView .bc-left { float: left; width: 376px; }
.trackView #name-section { float: none !important; display: block; min-width: 0; }
.trackView #name-section .trackTitle { margin: 0 0 2px !important; max-width: none !important; }
.trackView #name-section h3 { width: auto !important; margin: 0 0 10px !important; font-size: 14px; }

/* ---- Two columns: cover on the right, title + tracklist on the left ---- */
.trackView .middleColumn { float: right; width: 350px; }
.trackView #trackInfo.leftColumn { float: none !important; width: auto !important; }

/* ---- Cover column: art, then player, then buy options, then share ---- */
.middleColumn .inline_player { width: 100%; margin: 16px 0 14px !important; }
.middleColumn .inline_player > table { width: 100%; }
.middleColumn .tralbumCommands { width: 100%; margin: 0 0 12px !important; padding: 0 !important; list-style: none !important; }
.middleColumn .tralbumCommands .buyItem { width: auto !important; max-width: 100%; }

/* ---- Left column: tracklist, then credits / about / license ---- */
#trackInfoInner .tralbum-credits { margin: 0 0 12px; color: #aaa; }
#track_table { margin: 0 0 14px; }

/* Narrow screens keep Bandcamp's own stacked layout. */
@media (max-width: 800px) {
  .trackView .bc-left { float: none; width: auto; }
  .trackView .middleColumn { float: none; width: auto; }
  #customHeaderWrapper { flex-wrap: wrap; }
  #customHeaderWrapper > #customHeader { flex: 1 1 100%; }
}


/* ================= Typography ================= */

/* ---- One typeface for the whole page: system UI ---- */
body, .trackView, #pgBd, .rightColumn, .trackTitle,
#name-section h3, #track_table, tralbum,
button, input, select, textarea, .buy-link, .tralbum-about, .secondaryText {
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif !important;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

/* Base body type */
#pgBd { font-size: 14px; line-height: 1.55; }
.trackView { font-size: 14px; line-height: 1.5em; }

/* Title hierarchy */
#name-section .trackTitle {
  font-size: 24px; line-height: 1.15; font-weight: 700;
  letter-spacing: -0.015em;
}
#name-section h3 { font-size: 15px; font-weight: 400; }
#name-section h3 a { font-weight: 600; }

/* Tracklist: ears first, numbers and times quiet + tabular */
#track_table .title { width: auto; }
#track_table .track-title { font-size: 14px; line-height: 20px; font-weight: 500; }
#track_table .time { font-size: 12px; color: #888; font-variant-numeric: tabular-nums; }
#track_table .track_number { font-size: 12px; color: #777; font-variant-numeric: tabular-nums; }
#track_table td.title-col { padding-left: 4px; }

/* Credits / about / license */
.tralbum-credits { font-size: 13px; color: #999; letter-spacing: 0.01em; }
.tralbum-about { font-size: 13px; line-height: 1.45em; }
.tralbum-about p { margin: 0.55em 0; }
.tralbum-about > :first-child { margin-top: 0; }
.tralbum-about > :last-child { margin-bottom: 0; }
#license { font-size: 12.5px; color: #999; }

/* Purchase block */
.buyItemPackageTitle { font-size: 15px; font-weight: 600; letter-spacing: -0.005em; }
.buyItem .bd, .buyItem .bd em { font-size: 13px; line-height: 1.55; }
.buyItem .merchtype, .buyItem .buyItemExtra, .buyItem .buyItemEdition, .buyItem .audio-quality { font-size: 12px; }
.buy-link { font-size: 14px; font-weight: 600; }
.buyItem .send-as-gift { font-size: 12.5px; }

/* Tags */
.tralbum-tags { font-size: 13px; line-height: 1.8; }
.tralbum-tags h3, .tralbum-tags .tags-inline-label { font-size: 12px; text-transform: uppercase; letter-spacing: 0.06em; color: #888; font-weight: 600; }
.tralbum-tags a.tag { font-size: 13px; }

/* Right column */
#bio-container { font-size: 13px; line-height: 1.55; }
#bio-text { font-size: 13px; line-height: 1.55; }
#band-name-location .title { font-size: 15px; font-weight: 600; }
#band-name-location .location { font-size: 12px; }
#band-links a { font-size: 13px; }
.bio-label { font-size: 15px; }
.rightColumn .title { font-size: 13px; text-transform: uppercase; letter-spacing: 0.06em; font-weight: 600; color: #999; }
#showography h3.title, #discography h3.title { font-size: 13px; }

/* Tracklist row geometry: let the title column take the free width,
   keep the quiet columns narrow, and stop titles wrapping. */
#track_table { width: 100% !important; table-layout: auto; }
#track_table td { padding: 3px 2px; }
#track_table .download-col { width: 0; padding: 0; }
#track_table .info-col { width: 0; padding: 0; }
#track_table .title { width: auto !important; white-space: nowrap; }
#track_table .title-col { width: auto; }
#track_table .track-title { white-space: normal; word-break: normal; }
#track_table .title a { word-break: normal !important; }

/* Long titles fit one line: title column gets the free width, time rides beside it. */
#track_table .title { display: flex; align-items: baseline; gap: 8px; }
#track_table .title > * { padding-right: 0; }
#track_table .title a { flex: 1 1 auto; min-width: 0; }
#track_table .title .time { flex: 0 0 auto; }

/* The hover-only columns ("buy track", info) take no width until hovered:
   they overlay the row's right edge instead of squeezing the title column. */
#track_table .info-col, #track_table .download-col { width: 0; padding: 0; position: relative; }
#track_table .info_link, #track_table .dl_link {
  position: absolute; right: 4px; top: 4px;
  white-space: nowrap; z-index: 2;
  background: #0a0a0a; padding: 2px 6px; border-radius: 4px;
}

/* Half-screen window (up to 1000px): tighter columns so the whole page
   fits the width at 100% zoom — no sideways scrolling. */
@media (max-width: 1000px) {

  /* Page shell: Bandcamp pins the body at 975px */
  #pgBd { width: auto !important; padding: 26px 16px 56px !important; }
  .menubar-2018 { min-width: 0 !important; }
  #menubar-wrapper { min-width: 0 !important; }
  #menubar-wrapper.header-rework-2018 .menubar-outer { min-width: 0 !important; }

  /* The top bar's search box sets an 943px floor on the bar: drop it in a
     half-screen window so the bar can shrink. */
  html body #menubar.menubar-2018.out { min-width: 0 !important; }
  #menubar.menubar-2018 { max-width: 100% !important; width: auto !important; box-sizing: border-box; }
  #site-nav #main-search-container, #site-nav li.search.extended { display: none !important; }
  #user-nav { margin-left: auto; }

  /* Band's header row */
  #customHeaderWrapper { margin: -26px -16px 16px -16px !important; gap: 12px; }
  #customHeaderWrapper > .bc-header-logo { width: 96px; height: 96px; }
  .bc-header-logo .artists-bio-pic, .bc-header-logo img { width: 96px; height: 96px; }
  #customHeader > .desktop-header img { height: 108px !important; }

  /* Two content columns with a smaller gap; the right sidebar narrows */
  .trackView.leftMiddleColumns {
    width: calc(100% - 134px) !important;
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    align-items: flex-start;
  }
  .trackView .bc-left { float: none; flex: 1 1 0; width: auto; min-width: 0; }
  .trackView .middleColumn { float: none; flex: 0 0 42%; width: auto; min-width: 0; }
  #rightColumn { width: 120px; }
  .tralbum-tags { width: auto !important; right: 16px; }
  .trackView .tralbum-tags { flex: 0 0 100%; }

  /* Everything inside the cover column shrinks with it */
  #tralbumArt { width: 100%; height: auto !important; }
  #tralbumArt img, .middleColumn .inline_player img { max-width: 100%; height: auto; }

  /* Bandcamp's recommendation strip has fixed widths too */
  .recommendations-content, .first-row, .recs-section.bc-recs { width: auto !important; min-width: 0 !important; }
  .recs-section.bc-recs { float: none !important; flex: 1 1 0; min-width: 0; }
  .album-details { width: auto !important; max-width: 100%; }
  .recommended-album.footer-nn { width: auto !important; max-width: 100%; }
}

@media (max-width: 1000px) {
  /* Sidebar covers and fan thumbnails are fixed 120px: scale them down
     with the column so nothing pokes past the window. */
  #rightColumn img, #bio-container img, #discography img, #showography img,
  .bc-recs a.thumbthumb, .bc-recs a.thumbthumb img { max-width: 100%; height: auto; }
  .bc-recs a.thumbthumb { display: block; width: 100% !important; height: auto !important; }
  .bc-recs ul, .bc-recs li, .collection-item-container, .recommended-album { max-width: 100%; }
}

@media (max-width: 1000px) {
  /* Recommendation cards: fixed 120px art, 400px text. Let them wrap. */
  .recommended-album.footer-nn { width: auto !important; max-width: 100% !important; }
  .recommended-album .album-art-container, .recommended-album picture,
  .recommended-album img.album-art, .recommended-album a.thumbthumb,
  .recommended-album a.thumbthumb img { width: 96px !important; height: 96px !important; max-width: 100% !important; }
  .recommended-album .album-details { width: auto !important; }
  .bc-recs-row, .first-row { flex-wrap: wrap; }
}

@media (max-width: 1000px) {
  .bc-recs ul.horizontal, .recommended-by ul.horizontal { flex-wrap: wrap; }
  .bc-recs ul.horizontal > li, .recommended-album.footer-nn { flex: 0 0 auto; }
}

/* Very narrow window (about 640px, e.g. half of a 1280-wide screen):
   stack the columns instead of squeezing three side by side. */
@media (max-width: 820px) {
  #customHeaderWrapper { flex-wrap: wrap; margin: -26px -16px 16px -16px !important; }
  #customHeaderWrapper > #customHeader { flex: 1 1 100%; order: 2; }
  #customHeaderWrapper > .band-navbar-wrapper { order: 0; flex: 1 1 auto; }
  #band-navbar { flex-direction: row !important; flex-wrap: wrap; }
  #customHeaderWrapper > .bc-header-logo { order: 1; width: 72px; height: 72px; }
  .bc-header-logo .artists-bio-pic, .bc-header-logo img { width: 72px; height: 72px; }
  #customHeader > .desktop-header img { height: 96px !important; }

  .trackView.leftMiddleColumns { float: none !important; display: block; width: 100% !important; }
  .trackView .bc-left, .trackView .middleColumn { float: none !important; width: auto; }
  .trackView .middleColumn { margin-top: 14px; max-width: 350px; }
  #tralbumArt { max-width: 350px; }
  #rightColumn { float: none !important; width: auto !important; display: flex; flex-wrap: wrap; gap: 8px 24px; align-items: flex-start; }
  #rightColumn > * { flex: 1 1 160px; min-width: 0; }
  #rightColumn #bio-container { flex: 1 1 100%; }
  #rightColumn #sidecart { flex: 0 0 100%; }
  .tralbum-tags { position: static; width: auto !important; margin-top: 16px; }
  #pgBd { padding-bottom: 24px !important; }
}
/* The player is a table with fixed cell widths from Bandcamp: on a
   narrower column its cells overflow. Make it a simple grid instead:
   play button | track name | progress bar | prev | next. */
@media (max-width: 1000px) {
  .inline_player > table { display: grid; grid-template-columns: 58px minmax(0, 1fr) 24px 24px; grid-template-rows: auto auto; width: 100% !important; }
  .inline_player > table > tbody, .inline_player > table > tbody > tr { display: contents; }
  .inline_player .play_cell { grid-column: 1; grid-row: 1 / 3; width: auto !important; }
  .inline_player .playbutton { min-width: 0 !important; width: 100%; }
  .inline_player .track_cell { grid-column: 2 / 5; grid-row: 1; max-width: none !important; width: auto !important; min-width: 0 !important; }
  .inline_player .progbar_cell { grid-column: 2; grid-row: 2; width: auto !important; min-width: 0 !important; }
  .inline_player .prev_cell { grid-column: 3; grid-row: 2; width: auto !important; }
  .inline_player .next_cell { grid-column: 4; grid-row: 2; width: auto !important; }
  .inline_player .progbar { width: auto !important; margin: 1px 4px 0 !important; }
  .inline_player .progbar_empty { width: auto !important; }
  .inline_player .track_info { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
}

/* ---- Volume: compact, one slim row under the player ---- */
.bc-vol {
  display: flex; align-items: center; gap: 6px;
  width: 100%; margin: 6px 0 0; padding: 0 1px;
  white-space: nowrap;
}
.bc-vol button.bc-vol-btn {
  flex: 0 0 auto; width: 20px; height: 20px; padding: 0; margin: 0;
  display: inline-flex; align-items: center; justify-content: center;
  background: none; border: 0; border-radius: 4px;
  color: inherit; opacity: 0.75; cursor: pointer;
}
.bc-vol button.bc-vol-btn:hover { opacity: 1; background: rgba(128,128,128,0.2); }
.bc-vol button.bc-vol-btn svg { width: 16px; height: 16px; fill: currentColor; display: block; }
.bc-vol-track {
  position: relative; flex: 1 1 auto; height: 4px; border-radius: 2px;
  background: color-mix(in srgb, currentColor 22%, transparent);
  cursor: pointer; touch-action: none;
}
.bc-vol-fill {
  position: absolute; left: 0; top: 0; bottom: 0; width: 50%; border-radius: 2px;
  background: color-mix(in srgb, currentColor 55%, transparent);
}
.bc-vol-knob {
  position: absolute; top: 50%; left: 50%; width: 10px; height: 10px;
  margin: -5px 0 0 -5px; border-radius: 50%;
  background: currentColor; box-shadow: 0 0 0 2px rgba(0,0,0,0.25);
}
.bc-vol.muted .bc-vol-fill { width: 0 !important; }
.bc-vol.muted .bc-vol-knob { left: 0 !important; }

/* ---- Download links: small save icon next to "buy track" ---- */
.downloaddisk { margin-left: 6px; text-decoration: none; }
.downloaddisk:hover { text-decoration: none; }
.downspinner {
  margin: 0 auto; position: relative; display: inline-block;
  animation: bcspin 3s infinite linear; cursor: wait;
}
@keyframes bcspin { from { transform: rotate(0deg); } to { transform: rotate(359deg); } }

/* ---- Everything below the album info is hidden: recommendations,
   "you may also like", Bandcamp Daily, the footer. The tags line is the
   last thing kept. ---- */
#pgFt, page-footer { display: none !important; }
/* With the footer gone the page no longer needs its bottom padding for tags */
#pgBd { padding-bottom: 20px !important; margin-bottom: 0 !important; }

/* ---- Below the album info: recommendations, "you may also like",
   Bandcamp Daily and the footer are hidden. The tags line is the end. ---- */
#pgFt, page-footer { display: none !important; }

/* Tags were absolutely pinned to the page bottom; with the footer gone,
   put them back in normal flow, after the two columns. */
.tralbum-tags-nu, .tralbum-tags {
  position: static !important;
  width: auto !important;
  clear: both !important;
  margin-top: 28px !important;
}
#pgBd { padding-bottom: 24px !important; margin-bottom: 0 !important; }
`; var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  // ---------------------------------------------------------------
  // Move things around
  // ---------------------------------------------------------------
  function apply() {
    var view = document.querySelector('.trackView');
    if (!view) return false;
    if (view.dataset.bcModernDone) return true;

    var info = view.querySelector('#trackInfoInner');
    var mid = view.querySelector('.middleColumn');
    var art = view.querySelector('#tralbumArt');
    var nameSec = view.querySelector('#name-section');
    var trackInfo = view.querySelector('#trackInfo');
    if (!info || !mid || !art || !nameSec || !trackInfo) return false;

    // ---- Header: artist logo into the banner row ----
    var wrap = document.querySelector('#customHeaderWrapper');
    var pic = document.querySelector('#bio-container .artists-bio-pic');
    if (wrap && pic && !wrap.querySelector('.bc-header-logo')) {
      var logoBox = document.createElement('div');
      logoBox.className = 'bc-header-logo';
      logoBox.appendChild(pic);
      wrap.appendChild(logoBox);
    }

    // ---- Cover column: art -> player -> buy options -> share ----
    var player = info.querySelector('.inline_player');
    var cmds = info.querySelector('.tralbumCommands');
    var share = mid.querySelector('.share-panel-wrapper-desktop');

    if (player) art.after(player);
    if (cmds) (player || art).after(cmds);
    if (share) (cmds || player || art).after(share);

    // ---- Left column: tracklist -> credits -> about -> license ----
    var table = info.querySelector('#track_table');
    var credits = info.querySelector('.tralbum-credits');
    var about = info.querySelector('.tralbum-about');
    var license = info.querySelector('#license');
    [table, credits, about, license].filter(Boolean).reverse().forEach(function (el) {
      info.insertBefore(el, info.firstChild);
    });

    // ---- One left column holding the title and the tracklist ----
    var left = document.createElement('div');
    left.className = 'bc-left';
    view.insertBefore(left, nameSec);
    left.appendChild(nameSec);
    left.appendChild(trackInfo);

    // ---- Tags: move them to the very end, after the sidebar, so they are
    // the last thing on the page at every width ----
    var tags = view.querySelector('.tralbum-tags');
    var rightCol = document.querySelector('#rightColumn');
    if (tags && rightCol && rightCol.parentNode) {
      rightCol.after(tags);
      var tl = view.querySelector('h3.tags-label');
      if (tl) tags.before(tl);
    }

    setupVolume(player);
    setupDownloads();

    view.dataset.bcModernDone = '1';
    return true;
  }


  // ---------------------------------------------------------------
  // Volume: a slim bar under the player (saved across visits)
  // ---------------------------------------------------------------
  var VOL_ICONS = {
    muted: '<svg viewBox="0 0 24 24"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>',
    none:  '<svg viewBox="0 0 24 24"><path d="M7 9v6h4l5 5V4l-5 5H7z"/></svg>',
    low:   '<svg viewBox="0 0 24 24"><path d="M18.5 12c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM5 9v6h4l5 5V4L9 9H5z"/></svg>',
    high:  '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>'
  };

  function setupVolume(player) {
    if (!player || player.dataset.bcVol) return;
    var audio = document.getElementsByTagName('audio')[0];
    if (!audio) return;
    player.dataset.bcVol = '1';

    // Same curve as the volume bar script people usually use: gentle at the low end.
    var saved = parseFloat(localStorage.getItem('bcModernVolume'));
    var pct = isNaN(saved) ? 0.5 : Math.min(1, Math.max(0, saved));
    function apply() {
      audio.volume = (Math.exp(pct) - 1) / (Math.E - 1);
      var bar = player.querySelector('.bc-vol');
      if (!bar) return;
      bar.classList.toggle('muted', audio.muted);
      bar.querySelector('.bc-vol-fill').style.width = (pct * 100) + '%';
      bar.querySelector('.bc-vol-knob').style.left = (pct * 100) + '%';
      var icon = audio.muted ? 'muted' : (pct <= 0 ? 'none' : (pct < 0.5 ? 'low' : 'high'));
      bar.querySelector('button').innerHTML = VOL_ICONS[icon];
    }

    var bar = document.createElement('div');
    bar.className = 'bc-vol';
    bar.innerHTML = '<button type="button" class="bc-vol-btn" title="Mute"></button>' +
      '<div class="bc-vol-track"><div class="bc-vol-fill"></div><div class="bc-vol-knob"></div></div>';

    var btn = bar.querySelector('button');
    var track = bar.querySelector('.bc-vol-track');
    btn.addEventListener('click', function () { audio.muted = !audio.muted; apply(); });

    function setFromEvent(e) {
      var r = track.getBoundingClientRect();
      pct = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      audio.muted = false;
      apply();
    }
    var dragging = false;
    track.addEventListener('pointerdown', function (e) {
      dragging = true; track.setPointerCapture(e.pointerId); setFromEvent(e); e.preventDefault();
    });
    track.addEventListener('pointermove', function (e) { if (dragging) setFromEvent(e); });
    track.addEventListener('pointerup', function () {
      if (!dragging) return;
      dragging = false; localStorage.setItem('bcModernVolume', pct);
    });

    // sits right under the player's table
    var tbl = player.querySelector('table');
    (tbl || player).after(bar);
    apply();
  }

  // ---------------------------------------------------------------
  // Preview MP3 download links on each track row (what the "Bandcamp
  // download mp3s" script did: a small save icon beside the track)
  // ---------------------------------------------------------------
  function setupDownloads() {
    var view = document.querySelector('.trackView');
    if (!view || view.dataset.bcDl) return;
    view.dataset.bcDl = '1';
    var tries = 0;
    var t = setInterval(function () {
      var data = (typeof unsafeWindow !== 'undefined' ? unsafeWindow : window).TralbumData;
      if (!data || !data.trackinfo) { if (++tries > 40) clearInterval(t); return; }
      clearInterval(t);
      if (!data.hasAudio || data.freeDownloadPage) return;

      var cells = view.querySelectorAll('#track_table .dl_link');
      if (!cells.length) return;
      for (var i = 0; i < data.trackinfo.length && i < cells.length; i++) {
        var tr = data.trackinfo[i];
        if (!tr.file) continue;
        var mp3 = '';
        for (var k in tr.file) { mp3 = tr.file[k]; break; }
        if (!mp3) continue;
        mp3 = mp3.replace(/^\/\//, 'https://');
        var a = document.createElement('a');
        a.className = 'downloaddisk';
        a.href = mp3;
        a.download = (tr.track_num > 9 ? '' : '0') + tr.track_num + '. ' +
          (data.artist + ' - ' + tr.title).replace(/[*"/\\[\]|:,<>?\n\t\0]/g, '') + '.mp3';
        a.title = 'Download ' + k + ' (preview)';
        a.textContent = '\u2B07';
        a.addEventListener('click', function (ev) {
          var el = this;
          var url = el.href, name = el.download;
          if (typeof GM_download === 'function') {
            ev.preventDefault();
            el.classList.add('downspinner');
            GM_download({
              url: url,
              name: name,
              onload: function () { el.classList.remove('downspinner'); },
              onerror: function () { el.classList.remove('downspinner'); open(url, '_blank'); },
              ontimeout: function () { el.classList.remove('downspinner'); open(url, '_blank'); }
            });
          }
          else {
            // no GM_download: open the mp3 in a new tab so the page stays put
            ev.preventDefault();
            open(url, '_blank');
          }
        });
        cells[i].appendChild(a);
      }
    }, 400);
  }

  if (!apply()) {
    // Bandcamp builds parts of the page after load: look again for a few seconds.
    var tries = 0;
    var timer = setInterval(function () {
      if (apply() || ++tries > 40) clearInterval(timer);
    }, 250);
  }
})();
