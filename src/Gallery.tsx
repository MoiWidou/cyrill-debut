import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { PHOTOS, type Photo } from "./config";

/** Image with a golden gradient fallback, so the wall looks good before real photos are added. */
function WallImg({ src, alt }: { src: string; alt: string }) {
  const [ok, setOk] = useState(true);
  return (
    <div className="wall-img">
      {ok && <img src={src} alt={alt} loading="lazy" onError={() => setOk(false)} />}
    </div>
  );
}

const ALL = "All";

/**
 * Photos taped to the wall, lined up in neat rows, with a category panel on top.
 * The categories come from the `category` field of each photo in config.ts.
 * Styles live in styles.css under "photo wall".
 */
export default function Gallery({ decor, divider }: { decor?: ReactNode; divider?: ReactNode }) {
  const [cat, setCat] = useState<string>(ALL);
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const categories = useMemo(() => [ALL, ...Array.from(new Set(PHOTOS.map((p) => p.category)))], []);
  const counts = useMemo(() => {
    const c: Record<string, number> = { [ALL]: PHOTOS.length };
    PHOTOS.forEach((p) => (c[p.category] = (c[p.category] ?? 0) + 1));
    return c;
  }, []);
  const shown: Photo[] = useMemo(() => (cat === ALL ? PHOTOS : PHOTOS.filter((p) => p.category === cat)), [cat]);

  const pick = (c: string) => { setCat(c); setOpenIdx(null); };
  const step = (d: number) => setOpenIdx((i) => (i === null ? i : (i + d + shown.length) % shown.length));

  useEffect(() => {
    if (openIdx === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenIdx(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [openIdx, shown.length]);

  const open = openIdx === null ? null : shown[openIdx];

  return (
    <section className="section tinted s-gallery wall-sec">
      {decor}
      <h2 className="center">Moments in Golden Light</h2>
      {divider}

      {/* category panel */}
      <div className="wall-panel" role="tablist" aria-label="Photo categories">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={cat === c}
            className={cat === c ? "on" : ""}
            onClick={() => pick(c)}
          >
            {c}
            <small>{counts[c]}</small>
          </button>
        ))}
      </div>

      {/* the wall: equal frames, straight rows, each held up by a strip of tape */}
      <div className="wall-grid" key={cat}>
        {shown.map((p, i) => (
          <button key={p.src} type="button" className="wall-item" style={{ "--i": i } as CSSProperties} onClick={() => setOpenIdx(i)}>
            <span className="wall-tape" aria-hidden="true" />
            <WallImg src={p.src} alt={p.caption} />
            <span className="wall-cap">{p.caption}</span>
          </button>
        ))}
      </div>

      {/* portal to <body> so the lightbox always sits above the later sections */}
      {open && createPortal(
        <div className="wall-lightbox" onClick={() => setOpenIdx(null)} role="dialog" aria-modal="true">
          <button type="button" className="wall-nav prev" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); step(-1); }}>‹</button>
          <figure onClick={(e) => e.stopPropagation()}>
            <span className="wall-tape" aria-hidden="true" />
            <WallImg src={open.src} alt={open.caption} />
            <figcaption>{open.caption}<small>{open.category} · {openIdx! + 1}/{shown.length}</small></figcaption>
          </figure>
          <button type="button" className="wall-nav next" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); step(1); }}>›</button>
        </div>,
        document.body,
      )}
    </section>
  );
}
