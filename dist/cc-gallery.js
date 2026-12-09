/*! cc-gallery v1.13.2 */
/*
 * <cc-gallery> — Classic Compass "Algeria Initiative" photo and video gallery:
 * the real photos from the monuments where the QR codes are placed.
 * A Wix custom element for the Classic Compass Wix Studio site
 * (classiccompass.org/algeria), built like <cc-videos>.
 *
 * Data: the Wix page code queries the "AlgeriaGallery" CMS collection and
 * passes the items in as JSON on the `gallery` attribute:
 *   $w('#customElement2').setAttribute('gallery', JSON.stringify(items))
 * Each item is one monument: title, description (the caption), media (a Wix
 * media gallery field: photos and videos, each with an optional title), order.
 * Media sources can be Wix URIs (wix:image://v1/..., wix:video://v1/...) or
 * plain URLs.
 *
 * Each monument is a card: name and caption, then its photos and videos as
 * portrait tiles (a video tile shows its poster with a play badge; a card with
 * only a video shows it as one wide 16:9 tile, cropped from the frame). A tile
 * opens a full-screen viewer for that monument's media, with previous/next,
 * arrow keys, swipe, Escape to close; videos play there with sound and
 * controls.
 *
 * It renders into the light DOM (not a shadow root) so the names, captions and
 * image alt texts are part of the page. All styles are scoped under
 * `cc-gallery` and prefixed `ccg-`.
 *
 * Optional attributes:
 *   heading     — a heading above the cards (leave empty when the Wix page has its own)
 *   eyebrow     — small label above the heading
 *   video-label — the play badge's accessible label (default "Play video")
 */
(() => {
  const TAG = "cc-gallery";
  if (customElements.get(TAG)) return;

  const FONTS_HREF =
    "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..700&family=Poppins:wght@400;500;600;700&display=swap";

  const CSS = `
cc-gallery {
  --ccg-card: #ffffff;
  --ccg-fg: #08201f;
  --ccg-primary: #007a72;
  --ccg-deep: #08201f;
  --ccg-secondary: #d5f3f0;
  --ccg-accent: #2ec4b6;
  --ccg-muted: #1f3a3c;
  --ccg-display: "Fraunces", Georgia, "Times New Roman", serif;
  --ccg-body: "Poppins", "Segoe UI", system-ui, sans-serif;
  display: block;
  color: var(--ccg-fg);
  font-family: var(--ccg-body);
  font-size: 16px;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}
cc-gallery *, cc-gallery *::before, cc-gallery *::after { box-sizing: border-box; }
cc-gallery .ccg-head { margin: 0 auto 52px; max-width: 760px; text-align: center; }
cc-gallery .ccg-eyebrow { margin: 0 0 12px; font: 600 0.78rem/1.4 var(--ccg-body); letter-spacing: 0.22em; text-transform: uppercase; color: var(--ccg-primary); }
cc-gallery .ccg-title { margin: 0; font: 500 clamp(1.9rem, 3.4vw, 2.9rem)/1.12 var(--ccg-display); color: var(--ccg-deep); text-wrap: balance; }

/* Cards sit on a grid of 4 columns (2 on tablets, 1 on phones; set from the
   element's width in JS). On desktop a monument with a video or with 3 or more
   photos takes a full row; one with 1 or 2 photos takes half a row, so two of them
   sit side by side (a half card moves up into an earlier half row). A half
   card left alone in a row stretches. A card wider than its tiles puts its
   text beside them. */
cc-gallery .ccg-list { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 28px; }
cc-gallery .ccg-block { display: flex; flex-direction: column; gap: 20px; min-width: 0; padding: 26px; background: var(--ccg-card); border: 2px solid var(--ccg-deep); border-radius: 24px; box-shadow: 6px 6px 0 var(--ccg-accent); }
cc-gallery .ccg-block.ccg-wide { display: grid; column-gap: 28px; align-items: start; }
cc-gallery .ccg-text { min-width: 0; }
cc-gallery .ccg-count { margin: 0 0 8px; font: 600 0.74rem/1.4 var(--ccg-body); letter-spacing: 0.16em; text-transform: uppercase; color: var(--ccg-primary); }
cc-gallery .ccg-name { margin: 0; font: 600 clamp(1.3rem, 2vw, 1.6rem)/1.2 var(--ccg-display); color: var(--ccg-deep); text-wrap: balance; }
cc-gallery .ccg-cap { margin: 12px 0 0; font-size: 0.95rem; color: var(--ccg-muted); white-space: pre-line; }

cc-gallery .ccg-tiles { display: grid; gap: 14px; margin-top: auto; }
cc-gallery .ccg-tile { position: relative; display: block; width: 100%; aspect-ratio: 3 / 4; padding: 0; overflow: hidden; border: 2px solid var(--ccg-deep); border-radius: 16px; background: var(--ccg-secondary); cursor: zoom-in; }
cc-gallery .ccg-tile img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .5s; }
cc-gallery .ccg-tile:hover img { transform: scale(1.04); }
cc-gallery .ccg-tile-label { position: absolute; inset: auto 0 0; padding: 28px 12px 10px; background: linear-gradient(transparent, rgba(8, 32, 31, 0.82)); color: #fff; font: 500 0.8rem/1.35 var(--ccg-body); text-align: left; }
cc-gallery .ccg-badge { position: absolute; left: 50%; top: 50%; width: 64px; height: 64px; margin: -32px 0 0 -32px; display: grid; place-items: center; border: 2px solid var(--ccg-deep); border-radius: 50%; background: var(--ccg-accent); color: var(--ccg-deep); box-shadow: 3px 3px 0 var(--ccg-deep); transition: transform .2s; }
cc-gallery .ccg-badge svg { margin-left: 4px; }
cc-gallery .ccg-tile:hover .ccg-badge { transform: scale(1.08); }
cc-gallery .ccg-tile-video { cursor: pointer; }
cc-gallery .ccg-odd > .ccg-tile:last-child { grid-column: 1 / -1; }
/* A card whose only media is a video shows it as a wide 16:9 tile, cropped
   from the upright phone video a little above the middle (the viewer plays
   the whole frame). */
cc-gallery .ccg-landscape .ccg-tile { aspect-ratio: 16 / 9; }
cc-gallery .ccg-landscape .ccg-tile img { object-position: 50% 40%; }

@media (max-width: 560px) {
  cc-gallery .ccg-list { gap: 24px; }
  cc-gallery .ccg-block { padding: 22px 18px; border-radius: 20px; box-shadow: 4px 4px 0 var(--ccg-accent); }
  cc-gallery .ccg-tiles { gap: 10px; }
  cc-gallery .ccg-tile { border-radius: 12px; }
  cc-gallery .ccg-badge { width: 54px; height: 54px; margin: -27px 0 0 -27px; }
}

/* Viewer */
cc-gallery .ccg-overlay { position: fixed; inset: 0; z-index: 9999; display: flex; flex-direction: column; background: rgba(8, 32, 31, 0.98); color: #fff; }
cc-gallery .ccg-overlay[hidden] { display: none; }
cc-gallery .ccg-bar { display: flex; align-items: center; gap: 16px; padding: 14px 18px; }
cc-gallery .ccg-v-text { flex: 1; min-width: 0; }
cc-gallery .ccg-v-title { margin: 0; font: 600 1.15rem/1.3 var(--ccg-display); }
cc-gallery .ccg-v-sub { margin: 2px 0 0; font-size: 0.85rem; color: rgba(255, 255, 255, 0.78); }
cc-gallery .ccg-btn { flex: none; width: 46px; height: 46px; display: grid; place-items: center; padding: 0; border: 2px solid #fff; border-radius: 50%; background: transparent; color: #fff; cursor: pointer; transition: background .2s, color .2s; }
cc-gallery .ccg-btn:hover { background: #fff; color: var(--ccg-deep); }
cc-gallery .ccg-stage { position: relative; flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; gap: 12px; padding: 0 14px 18px; }
cc-gallery .ccg-frame { flex: 1; min-width: 0; height: 100%; display: flex; align-items: center; justify-content: center; }
cc-gallery .ccg-frame img, cc-gallery .ccg-frame video { display: block; max-width: 100%; max-height: 100%; border-radius: 12px; background: #000; }
cc-gallery .ccg-frame img { object-fit: contain; }
cc-gallery .ccg-nav[hidden] { display: none; }
cc-gallery .ccg-overlay :focus-visible { outline: 3px solid var(--ccg-accent); outline-offset: 3px; }
@media (max-width: 640px) {
  cc-gallery .ccg-stage { padding: 0 0 14px; }
  cc-gallery .ccg-nav { position: absolute; bottom: 24px; z-index: 1; background: rgba(8, 32, 31, 0.7); }
  cc-gallery .ccg-prev { left: 14px; }
  cc-gallery .ccg-next { right: 14px; }
  cc-gallery .ccg-frame img, cc-gallery .ccg-frame video { border-radius: 0; }
}

cc-gallery .ccg-skel { background: linear-gradient(90deg, var(--ccg-secondary), #effbfa, var(--ccg-secondary)); background-size: 200% 100%; animation: ccg-shimmer 1.4s infinite; border-radius: 24px; min-height: 320px; }
@keyframes ccg-shimmer { to { background-position: -200% 0; } }
cc-gallery :focus-visible { outline: 3px solid var(--ccg-deep); outline-offset: 2px; }
cc-gallery [hidden] { display: none !important; }
@media (prefers-reduced-motion: reduce) {
  cc-gallery *, cc-gallery *::before, cc-gallery *::after { transition: none !important; animation: none !important; }
}
`;

  const PLAY = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>';
  const CLOSE =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const CHEV_L =
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  const CHEV_R =
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';

  function ensureAssets() {
    if (!document.querySelector(`link[data-${TAG}-fonts]`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = FONTS_HREF;
      link.setAttribute(`data-${TAG}-fonts`, "");
      document.head.appendChild(link);
    }
    if (!document.querySelector(`style[data-${TAG}]`)) {
      const style = document.createElement("style");
      style.setAttribute(`data-${TAG}`, "");
      style.textContent = CSS;
      document.head.appendChild(style);
    }
  }

  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  const WIX = "https://static.wixstatic.com/media/";

  // One gallery entry -> { type, thumb, full, sources, poster, title }.
  //   wix:image://v1/<mediaId>/<name>#originWidth=..&originHeight=..
  //   wix:video://v1/<videoId>/<name>#posterUri=<posterId>&posterWidth=..&posterHeight=..
  function mediaItem(raw) {
    if (!raw) return null;
    const src = typeof raw === "string" ? raw : String(raw.src || raw.url || "");
    if (!src) return null;
    const title = typeof raw === "object" && raw.title ? String(raw.title) : "";
    const hash = new URLSearchParams((src.split("#")[1] || "").replace(/&amp;/g, "&"));

    let m = src.match(/^wix:image:\/\/v1\/([^/#]+)/);
    if (m) {
      const id = m[1];
      const ow = Number(hash.get("originWidth")) || 1600;
      const oh = Number(hash.get("originHeight")) || 1600;
      const fit = Math.min(1, 1600 / Math.max(ow, oh));
      return {
        type: "image",
        title,
        thumb: `${WIX}${id}/v1/fill/w_480,h_640,al_c,q_80,enc_auto/${id}`,
        full: `${WIX}${id}/v1/fit/w_${Math.round(ow * fit)},h_${Math.round(oh * fit)},q_85,enc_auto/${id}`,
      };
    }
    m = src.match(/^wix:video:\/\/v1\/([^/#]+)/);
    if (m) {
      const id = m[1];
      const posterId = hash.get("posterUri") || "";
      const poster = posterId ? WIX + posterId : "";
      return {
        type: "video",
        title,
        thumb: posterId ? `${WIX}${posterId}/v1/fill/w_480,h_640,al_c,q_80,enc_auto/${posterId}` : "",
        // Whole poster for a wide tile, which crops it in CSS.
        still: posterId ? `${WIX}${posterId}/v1/fit/w_1280,h_1280,q_85,enc_auto/${posterId}` : "",
        poster,
        // Wix always makes 480p (and 360p); the browser plays the first that
        // loads. 480p keeps a portrait phone video at its full 576px width.
        sources: ["480p", "360p"].map((q) => `https://video.wixstatic.com/video/${id}/${q}/mp4/file.mp4`),
      };
    }
    const isVideo = (typeof raw === "object" && raw.type === "video") || /\.(mp4|webm|mov)(\?|#|$)/i.test(src);
    return isVideo ? { type: "video", title, thumb: "", poster: "", sources: [src] } : { type: "image", title, thumb: src, full: src };
  }

  function normalize(raw) {
    let list = raw;
    if (typeof raw === "string") {
      try {
        list = JSON.parse(raw);
      } catch (err) {
        console.error(`<${TAG}> could not read the gallery attribute`, err);
        return [];
      }
    }
    if (list && Array.isArray(list.items)) list = list.items;
    if (!Array.isArray(list)) return [];
    return list
      .filter((g) => g && g.title && g.published !== false)
      .map((g, i) => ({
        id: String(g._id || g.slug || `g${i}`),
        title: String(g.title),
        description: g.description || "",
        media: (Array.isArray(g.media) ? g.media : []).map(mediaItem).filter(Boolean),
        order: typeof g.order === "number" ? g.order : i + 1,
      }))
      .filter((g) => g.media.length)
      .sort((a, b) => a.order - b.order);
  }

  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  // Columns for the element's width: 4 on desktop, 2 on tablets, 1 on phones.
  const columnsFor = (width) => (width >= 880 ? 4 : width >= 520 ? 2 : 1);

  // On desktop a monument with a video or 3+ photos takes the full row, others
  // half. On tablets and phones every card takes the full row (a half card's
  // two small tiles would sit beside a much taller single photo).
  const spanFor = (g, cols) =>
    cols < 4 || g.media.length >= 3 || g.media.some((m) => m.type === "video") ? cols : cols / 2;

  // Packs the monuments into rows of `cols` columns. Each goes in the first row
  // with room, so a half card can move up beside an earlier one. The last card
  // of a row that isn't full stretches to fill it. Returns the cards in reading
  // order with their spans.
  function pack(items, cols) {
    const rows = [];
    for (const g of items) {
      const span = spanFor(g, cols);
      let row = rows.find((r) => r.free >= span);
      if (!row) rows.push((row = { free: cols, cards: [] }));
      row.cards.push({ g, span });
      row.free -= span;
    }
    for (const r of rows) r.cards[r.cards.length - 1].span += r.free;
    return rows.flatMap((r) => r.cards);
  }

  class CcGallery extends HTMLElement {
    static get observedAttributes() {
      return ["gallery", "heading", "eyebrow", "video-label"];
    }

    constructor() {
      super();
      this._items = null;
    }

    connectedCallback() {
      ensureAssets();
      if (!this._built) this._build();
      this._cols = columnsFor(this.clientWidth || window.innerWidth);
      if (!this._ro && "ResizeObserver" in window) {
        this._ro = new ResizeObserver(() => {
          const cols = columnsFor(this.clientWidth);
          if (cols !== this._cols && this.clientWidth) {
            this._cols = cols;
            if (this._items) this._renderList();
          }
        });
      }
      if (this._ro) this._ro.observe(this);
      this._readData();
    }

    disconnectedCallback() {
      if (this._ro) this._ro.disconnect();
      if (this._onKey) document.removeEventListener("keydown", this._onKey);
      document.body.style.overflow = "";
    }

    attributeChangedCallback(name) {
      if (!this._built) return;
      if (name === "gallery") this._readData();
      else if (name === "video-label") {
        if (this._items) this._renderList();
      } else this._renderHead();
    }

    // Lets page code pass the array directly instead of an attribute.
    set gallery(value) {
      this._items = normalize(value);
      if (this._built) this._renderList();
    }

    get gallery() {
      return this._items || [];
    }

    _readData() {
      if (!this.hasAttribute("gallery")) {
        if (this._items) this._renderList();
        else this._renderLoading();
        return;
      }
      this._items = normalize(this.getAttribute("gallery"));
      this._renderList();
    }

    _build() {
      this._built = true;
      if (this._onKey) document.removeEventListener("keydown", this._onKey);
      this.innerHTML = `
        <div class="ccg-head" data-head hidden></div>
        <div class="ccg-list" data-list aria-live="polite"></div>
        <div class="ccg-overlay" data-overlay role="dialog" aria-modal="true" aria-labelledby="ccg-v-title" hidden>
          <div class="ccg-bar">
            <div class="ccg-v-text">
              <p class="ccg-v-title" id="ccg-v-title" data-v-title></p>
              <p class="ccg-v-sub" data-v-sub></p>
            </div>
            <button type="button" class="ccg-btn" aria-label="Close" data-close>${CLOSE}</button>
          </div>
          <div class="ccg-stage" data-stage>
            <button type="button" class="ccg-btn ccg-nav ccg-prev" aria-label="Previous" data-prev>${CHEV_L}</button>
            <div class="ccg-frame" data-frame></div>
            <button type="button" class="ccg-btn ccg-nav ccg-next" aria-label="Next" data-next>${CHEV_R}</button>
          </div>
        </div>`;
      const $ = (s) => this.querySelector(s);
      this._el = {
        head: $("[data-head]"),
        list: $("[data-list]"),
        overlay: $("[data-overlay]"),
        vTitle: $("[data-v-title]"),
        vSub: $("[data-v-sub]"),
        frame: $("[data-frame]"),
        stage: $("[data-stage]"),
        prev: $("[data-prev]"),
        next: $("[data-next]"),
        close: $("[data-close]"),
      };

      this._el.list.addEventListener("click", (e) => {
        const b = e.target.closest("[data-open]");
        if (b) this._open(b.dataset.open, Number(b.dataset.i), b);
      });
      this._el.close.addEventListener("click", () => this._close());
      this._el.prev.addEventListener("click", () => this._show(this._index - 1));
      this._el.next.addEventListener("click", () => this._show(this._index + 1));
      // A click on the dark area around the photo closes the viewer.
      this._el.stage.addEventListener("click", (e) => {
        if (e.target === this._el.stage || e.target === this._el.frame) this._close();
      });
      // Swipe left/right on touch screens.
      let x0 = null;
      this._el.stage.addEventListener("touchstart", (e) => (x0 = e.touches.length === 1 ? e.touches[0].clientX : null), { passive: true });
      this._el.stage.addEventListener(
        "touchend",
        (e) => {
          if (x0 == null || !this._current || this._current.media.length < 2) return;
          const dx = e.changedTouches[0].clientX - x0;
          x0 = null;
          if (Math.abs(dx) > 50) this._show(this._index + (dx < 0 ? 1 : -1));
        },
        { passive: true },
      );
      this._onKey = (e) => {
        if (this._el.overlay.hidden) return;
        if (e.key === "Escape") this._close();
        else if (e.key === "ArrowLeft") this._show(this._index - 1);
        else if (e.key === "ArrowRight") this._show(this._index + 1);
        else if (e.key === "Tab") this._trapFocus(e);
      };
      document.addEventListener("keydown", this._onKey);
      this._renderHead();
    }

    _renderHead() {
      const heading = this.getAttribute("heading");
      const eyebrow = this.getAttribute("eyebrow");
      const head = this._el.head;
      if (!heading && !eyebrow) {
        head.hidden = true;
        head.innerHTML = "";
        return;
      }
      head.hidden = false;
      head.innerHTML =
        (eyebrow ? `<p class="ccg-eyebrow">${esc(eyebrow)}</p>` : "") +
        (heading ? `<h2 class="ccg-title">${esc(heading)}</h2>` : "");
    }

    _renderLoading() {
      this._el.list.style.gridTemplateColumns = "";
      this._el.list.innerHTML = '<div class="ccg-skel" style="grid-column: 1 / -1" aria-hidden="true"></div>';
    }

    _renderList() {
      const videoLabel = this.getAttribute("video-label") || "Play video";
      const cols = this._cols || 4;
      this._el.list.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
      this._el.list.innerHTML = pack(this.gallery, cols)
        .map(({ g, span }) => {
          const n = g.media.length;
          const photos = g.media.filter((m) => m.type === "image").length;
          const videos = n - photos;
          const count = [photos ? plural(photos, "photo", "photos") : "", videos ? plural(videos, "video", "videos") : ""]
            .filter(Boolean)
            .join(" · ");
          // Stretched past its tiles: text beside them. On tablets a card's tiles
          // share one row (up to 4); on phones two a row, an odd last one full width.
          const landscape = videos === n;
          const wide = n < span && (!landscape || cols === 4);
          const tileCols = cols === 1 ? Math.min(n, 2) : cols === 2 ? Math.min(n, span * 2) : Math.min(n, span);
          const odd = cols === 1 && n > 1 && n % 2 === 1;
          const tiles = g.media
            .map((m, i) => {
              const alt = m.title ? `${g.title}: ${m.title}` : `${g.title}, ${m.type === "video" ? "video" : "photo"} ${i + 1}`;
              const label = m.title ? `<span class="ccg-tile-label">${esc(m.title)}</span>` : "";
              if (m.type === "video") {
                return `<button type="button" class="ccg-tile ccg-tile-video" data-open="${esc(g.id)}" data-i="${i}" aria-label="${esc(`${videoLabel}: ${alt}`)}">
                  ${(landscape && m.still) || m.thumb ? `<img src="${esc((landscape && m.still) || m.thumb)}" alt="" loading="lazy">` : ""}
                  <span class="ccg-badge">${PLAY}</span>${label}</button>`;
              }
              return `<button type="button" class="ccg-tile" data-open="${esc(g.id)}" data-i="${i}">
                <img src="${esc(m.thumb)}" alt="${esc(alt)}" loading="lazy">${label}</button>`;
            })
            .join("");
          // A wide video tile takes about two thirds of the card, text beside it.
          const tileFr = landscape ? span * 0.65 : videos ? Math.max(n, span * 0.4) : n;
          const blockStyle =
            `grid-column: span ${span};` + (wide ? ` grid-template-columns: minmax(0, ${span - tileFr}fr) minmax(0, ${tileFr}fr);` : "");
          return `
          <article class="ccg-block${wide ? " ccg-wide" : ""}${landscape ? " ccg-landscape" : ""}" style="${blockStyle}">
            <div class="ccg-text">
              <p class="ccg-count">${esc(count)}</p>
              <h3 class="ccg-name">${esc(g.title)}</h3>
              ${g.description ? `<p class="ccg-cap">${esc(g.description)}</p>` : ""}
            </div>
            <div class="ccg-tiles${odd ? " ccg-odd" : ""}" style="grid-template-columns: repeat(${tileCols}, minmax(0, 1fr))">${tiles}</div>
          </article>`;
        })
        .join("");
    }

    _open(id, index, opener) {
      const g = this.gallery.find((x) => x.id === id);
      if (!g) return;
      this._current = g;
      this._opener = opener || null;
      const many = g.media.length > 1;
      this._el.prev.hidden = !many;
      this._el.next.hidden = !many;
      this._el.vTitle.textContent = g.title;
      this._el.overlay.hidden = false;
      document.body.style.overflow = "hidden";
      this._show(index || 0);
      this._el.close.focus();
    }

    _show(i) {
      const g = this._current;
      if (!g) return;
      const n = g.media.length;
      this._index = ((i % n) + n) % n;
      const m = g.media[this._index];
      const frame = this._el.frame;
      const old = frame.querySelector("video");
      if (old) old.pause();
      const alt = m.title ? `${g.title}: ${m.title}` : `${g.title}, ${m.type === "video" ? "video" : "photo"} ${this._index + 1}`;
      if (m.type === "video") {
        frame.innerHTML = `<video controls playsinline preload="auto" ${m.poster ? `poster="${esc(m.poster)}"` : ""} aria-label="${esc(alt)}">
          ${m.sources.map((s) => `<source src="${esc(s)}" type="video/mp4">`).join("")}</video>`;
        const v = frame.querySelector("video");
        const p = v.play();
        if (p && p.catch) p.catch(() => {});
      } else {
        frame.innerHTML = `<img src="${esc(m.full)}" alt="${esc(alt)}">`;
      }
      this._el.vSub.textContent = [m.title, n > 1 ? `${this._index + 1} / ${n}` : ""].filter(Boolean).join(" · ");
    }

    _close() {
      const v = this._el.frame.querySelector("video");
      if (v) v.pause();
      this._el.frame.innerHTML = "";
      this._el.overlay.hidden = true;
      document.body.style.overflow = "";
      this._current = null;
      if (this._opener && this._opener.isConnected) this._opener.focus();
    }

    _trapFocus(e) {
      const nodes = [...this._el.overlay.querySelectorAll("button:not([hidden]), video")].filter((n) => n.offsetParent !== null);
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  customElements.define(TAG, CcGallery);
})();
