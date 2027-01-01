import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { CONFIG, EIGHTEEN, PROGRAM, RSVP } from "./config";
import Gallery from "./Gallery";

/* ---------- helpers ---------- */
const start = new Date(CONFIG.eventStartISO);
const end = new Date(start.getTime() + CONFIG.durationHours * 3600_000);
const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

function useCountdown() {
  const calc = () => Math.max(0, start.getTime() - Date.now());
  const [ms, setMs] = useState(calc);
  useEffect(() => { const t = setInterval(() => setMs(calc()), 1000); return () => clearInterval(t); }, []);
  const s = Math.floor(ms / 1000);
  return [["Days", Math.floor(s / 86400)], ["Hours", Math.floor(s / 3600) % 24],
    ["Minutes", Math.floor(s / 60) % 60], ["Seconds", s % 60]] as const;
}

function downloadICS() {
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "BEGIN:VEVENT", `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`, `SUMMARY:${CONFIG.celebration}`, `LOCATION:${CONFIG.venue}, ${CONFIG.address}`,
    "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  a.download = "golden-hour.ics"; a.click();
}

const mapQ = encodeURIComponent(`${CONFIG.venue} ${CONFIG.address}`);
const gcal = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(CONFIG.celebration)}&dates=${stamp(start)}/${stamp(end)}&location=${mapQ}`;

/** Image with a golden gradient fallback so the draft looks good before photos are added. */

function Img({ src, alt, className = "" }: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [ok, setOk] = useState(true);

  return (
    <div className={`img ${className}`}>
      {ok ? (
        <img
          src={src}
          alt={alt}
          loading="eager"
          decoding="async"
          onError={() => setOk(false)}
        />
      ) : (
        <div className="img-fallback" />
      )}
    </div>
  );
}


const Floral = ({ className }: { className: string }) => (
  <svg className={`floral ${className}`} viewBox="0 0 120 120" aria-hidden="true" fill="none" stroke="#C49A45" strokeWidth="1">
    <path d="M4 116C4 60 40 20 116 4M4 116C30 90 50 70 70 40M4 80c14-4 24-14 26-28M20 116c4-14 14-24 28-26" />
    <circle cx="70" cy="40" r="5" /><circle cx="30" cy="52" r="4" /><circle cx="48" cy="90" r="4" />
  </svg>
);

const Divider = () => <div className="divider" aria-hidden="true"><span>✦</span></div>;

/** Golden-hour atmosphere: drifting light, petals, sparkles… purely decorative. */
type Kind = "motes" | "bokeh" | "stars" | "confetti" | "light" | "bluebills" | "sunpetals";
const scatter: Kind[] = ["bokeh", "stars"];
function Deco({ kind, n = 12, children }: { kind?: Kind; n?: number; children?: ReactNode }) {
  return (
    <div className="deco" aria-hidden="true">
      {kind && Array.from({ length: n }).map((_, i) => (
        <i key={i} className={`d-${kind}`} style={{
          left: `${(i * 37 + 11) % 96}%`,
          ...(scatter.includes(kind) ? { top: `${(i * 53 + 7) % 90}%` } : {}),
          animationDelay: `${-((i * 1.9) % 14)}s`,
          animationDuration: `${kind === "stars" ? 2.5 + (i % 5) : 9 + (i % 6) * 2}s`,
          "--s": 0.6 + (i % 5) * 0.25,
        } as CSSProperties} />
      ))}
      {children}
    </div>
  );
}

/** Ribbon-wrapped gift boxes resting along the bottom of the Treasures section. */
const Gifts = () => (
  <>{[1, 9, 85, 93].map((l, i) => (
    <span key={l} className={`gift g${i % 2}`} style={{ left: `${l}%`, animationDelay: `${-i * 0.8}s` }} />
  ))}</>
);

/** Arched window of light behind the Blessings section. */
const Window = () => <span className="window" />;

const Sunflower = ({ className }: { className: string }) => (
  <svg className={`sunflower ${className}`} viewBox="-60 -60 120 120">
    {Array.from({ length: 16 }).map((_, i) => (
      <ellipse key={i} cx="0" cy="-39" rx="8" ry="20" fill={i % 2 ? "#F2B722" : "#FFD23F"} transform={`rotate(${i * 22.5})`} />
    ))}
    <circle r="25" fill="#5A3A1E" />
    <circle r="19" fill="none" stroke="#8A5F22" strokeWidth="5" strokeDasharray="2 4" />
  </svg>
);

/** Adds a "seen" flag the first time the section scrolls into view. */
function useReveal() {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
}

/* ---------- 01 envelope gate ---------- */
function Envelope({ onOpen }: { onOpen: () => void }) {
  const [opening, setOpening] = useState(false);
  const go = () => {
    if (opening) return;
    setOpening(true);
    onOpen(); // runs inside the click, so the browser allows audio to play
    setTimeout(() => {}, 0);
  };
  return (
    <div className={`gate ${opening ? "gate-out" : ""}`}>
      <p className="script">You are invited</p>
      <button className={`envelope ${opening ? "open" : ""}`} onClick={go} aria-label="Open invitation">
        <span className="env-back" />
        <span className="letter">
          <small>An afternoon to remember</small>
          <b>{CONFIG.firstName}</b>
          <small>turns eighteen</small>
        </span>
        <span className="env-front" />
        <span className="flap" />
        <span className="seal">C</span>
      </button>
      <p className="hint">Tap the envelope to open invitation</p>
    </div>
  );
}

/* ---------- sections ---------- */
function Hero() {
  return (
    <header className="hero">
      <Img src={CONFIG.heroPhoto} alt={CONFIG.name} className="hero-bg" />
      <div className="hero-overlay" />
      <Deco><i className="rays" /></Deco>
      {Array.from({ length: 18 }).map((_, i) => (
        <i key={i} className="mote" style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i * 0.9) % 9}s`, animationDuration: `${9 + (i % 5) * 2}s` }} />
      ))}
      <Floral className="tl" /><Floral className="tr" /><Floral className="bl" /><Floral className="br" />
      <div className="hero-copy">
        <p className="eyebrow">An afternoon to remember</p>
        <h1>{CONFIG.name}</h1>
        <p className="script big">Celebrating Eighteen Years</p>
        <p className="date">{CONFIG.dateLabel}</p>
        <p className="tag">Golden Hour — a celebration of life, love &amp; new beginnings</p>
      </div>
    </header>
  );
}

const Note = () => (
  <section className="section split s-note">
    <Deco kind="bokeh" n={6}><Floral className="tl" /><Floral className="br" /></Deco>
    <Img src={CONFIG.portraitPhoto} alt="Portrait" className="portrait" />
    <div>
      <h2>A Beautiful New Chapter</h2>
      <Divider />
      <p className="note-text">{CONFIG.note}</p>
      <blockquote>“{CONFIG.quote}”</blockquote>
      <p className="sign">With love, {CONFIG.firstName}</p>
    </div>
  </section>
);

/* Gallery (taped photo wall + category panel) lives in ./Gallery.tsx */

/* Edit these to change the suggested dress colours. */
const PASTELS: [string, string][] = [["Blush", "#F4C2C2"], ["Peach", "#FFCBA4"], ["Lavender", "#D7C6EC"],
  ["Baby blue", "#BBD7F0"], ["Mint", "#C4E8D2"], ["Sage", "#C5D1B8"]];

const DressGuide = () => (
  <div className="dress">
    <ul className="swatches" aria-label="Suggested colors">
      {PASTELS.map(([name, color]) => (
        <li key={name} style={{ background: color }} title={name} aria-label={name} />
      ))}
    </ul>
    <p>Kindly wear soft pastels, and skip yellow for this one.</p>
  </div>
);

function SaveTheDate() {
  const t = useCountdown();
  const rows: [string, string][] = [["Celebration", CONFIG.celebration], ["Time", CONFIG.timeLabel],
    ["Venue", CONFIG.venue], ["Address", CONFIG.address], ["Dress code", CONFIG.dressCode], ["Color motif", CONFIG.motif]];
  return (
    <section className="section gold">
      <Deco kind="motes" n={10}><i className="rays" /><i className="sun" /></Deco>
      <h2 className="center">Save the Date</h2>
      <p className="bigdate">{CONFIG.dateLabel}</p>
      <div className="count">
        {t.map(([l, v]) => <div key={l}><b>{String(v).padStart(2, "0")}</b><small>{l}</small></div>)}
      </div>
      <div className="details">
        <Img src={CONFIG.venuePhoto} alt={CONFIG.venue} className="venue" />
        <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </div>
      <DressGuide />
      <iframe className="map" title="Venue map" loading="lazy" src={`https://www.google.com/maps?q=${mapQ}&output=embed`} />
      <div className="actions">
        <a className="btn" href={`https://www.google.com/maps/dir/?api=1&destination=${mapQ}`} target="_blank" rel="noreferrer">Get directions</a>
        <a className="btn ghost" href={gcal} target="_blank" rel="noreferrer">Add to Google Calendar</a>
        {/* <button className="btn ghost" onClick={downloadICS}>Download .ics</button> */}
      </div>
    </section>
  );
}

const Program = () => (
  <section className="section s-program">
    <Deco kind="motes" n={10}><Floral className="tr" /><Floral className="bl" /></Deco>
    <h2 className="center">An Afternoon of Golden Memories</h2><Divider />
    <ol className="timeline">
      {PROGRAM.map(([time, what]) => <li key={what}><time>{time}</time><span>{what}</span></li>)}
    </ol>
  </section>
);


function Eighteen({ k }: { k: keyof typeof EIGHTEEN }) {
  const group = EIGHTEEN[k];
  const [ref, seen] = useReveal();
  const decor = {
    roses: (
        <Deco kind="sunpetals" n={14}>
        <Sunflower className="sf1" />
        <Sunflower className="sf2" />
        <Sunflower className="sf3" />
        <Sunflower className="sf4" />
        </Deco>
    ),

    candles: (
        <Deco kind="confetti" n={22}>
        <Gifts />
        </Deco>
    ),

    blessings: (
        <Deco kind="light" n={14}>
        <Window />
        </Deco>
    ),

    bills: (
        <>
        <Deco kind="stars" n={12} />
        <Deco kind="bluebills" n={9} />
        </>
    ),
  }[k];
  return (
    <section ref={ref} className={`section names-sec ns-${k} ${seen ? "seen" : ""}`}>
      {decor}
      <h2 className="center">{group.label}</h2><Divider />
      <p className="blurb">{group.blurb}</p>
      <ol className="names">
        {group.names.map((n, i) => <li key={n} style={{ "--i": i } as CSSProperties}>{n}</li>)}
      </ol>
    </section>
  );
}

/* ---------- RSVP ---------- */
function Rsvp() {
  const [attending, setAttending] = useState(true);
  const [count, setCount] = useState(1);
  const [names, setNames] = useState<string[]>([""]);
  const [email, setEmail] = useState("");
  const [trap, setTrap] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  const setGuests = (n: number) => {
    setCount(n);

    setNames((p) =>
      Array.from(
        { length: n },
        (_, i) => p[i] ?? ""
      )
    );
  };

  const shown = attending ? names.slice(0, count) : names.slice(0, 1);

  const submit = async (e: FormEvent) => {
    e.preventDefault();

    if (trap) return;

    const guests = shown.map((n) => n.trim());

    if (guests.some((n) => !n)) {
      return setError(
        attending
          ? "Please enter every guest's name."
          : "Please enter your name."
      );
    }

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      return setError("Enter a valid email address.");
    }

    setError("");
    setStatus("sending");

    try {
      const res = await fetch(RSVP.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          attending,
          guests,
          email: email.trim(),
          event: CONFIG.celebration,
        }),
      });

      if (!res.ok) {
        throw new Error("RSVP submission failed.");
      }

      const r: {
        email?: boolean;
        saved?: boolean;
        action?: "created" | "updated" | null;
      } = await res.json();

      if (!r.saved) {
        throw new Error("RSVP could not be saved.");
      }

      const actionText =
        r.action === "updated"
          ? "Your RSVP has been updated."
          : "Your RSVP has been registered.";

      setNote(
        r.email
          ? `${actionText} We've sent a confirmation email to ${email.trim()}.`
          : `${actionText} However, we couldn't send the confirmation email. We'll reach out soon.`
      );

      setStatus("done");
    } catch {
      setError(
        "We couldn't save your reply. Please check your connection and try again."
      );

      setStatus("idle");
    }
  };

  return (
    <section className="section s-rsvp">
      <Deco kind="motes" n={10}>
        <Floral className="tl" />
        <Floral className="br" />
      </Deco>

      <h2 className="center">Kindly Reply</h2>
      <Divider />

      <p className="blurb">
        Please respond by {RSVP.deadline}. We'll send your confirmation by email.
      </p>

      {status === "done" ? (
        <div className="rsvp-card thanks" role="status">
          <h3>
            {attending ? "See you there!" : "You will be missed"}
          </h3>

          <p>
            {attending
              ? `Thank you, ${names[0].trim()}. ${shown.length} seat(s) are saved for your group.`
              : "Thank you for letting us know."}
          </p>

          <p>{note}</p>
        </div>
      ) : (
        <form
          className="rsvp-card"
          onSubmit={submit}
          noValidate
        >
          <div
            className="choice"
            role="radiogroup"
            aria-label="Will you attend?"
          >
            <button
              type="button"
              role="radio"
              aria-checked={attending}
              className={attending ? "on" : ""}
              onClick={() => {
                setAttending(true);
                setError("");
              }}
            >
              Joyfully accept
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={!attending}
              className={!attending ? "on" : ""}
              onClick={() => {
                setAttending(false);
                setError("");
              }}
            >
              Regretfully decline
            </button>
          </div>

          <label>
            Email
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          {attending && (
            <div className="stepper">
              <span>How many are attending?</span>

              <button
                type="button"
                aria-label="Fewer guests"
                disabled={count <= 1}
                onClick={() => setGuests(count - 1)}
              >
                −
              </button>

              <b aria-live="polite">{count}</b>

              <button
                type="button"
                aria-label="More guests"
                disabled={count >= RSVP.maxGuests}
                onClick={() => setGuests(count + 1)}
              >
                +
              </button>
            </div>
          )}

          <div className="guests">
            {shown.map((n, i) => (
              <label key={i}>
                {attending
                  ? i === 0
                    ? "Guest 1 (you)"
                    : `Guest ${i + 1}`
                  : "Your name"}

                <input
                  value={n}
                  autoComplete={i === 0 ? "name" : "off"}
                  onChange={(e) =>
                    setNames((p) =>
                      p.map((x, j) =>
                        j === i ? e.target.value : x
                      )
                    )
                  }
                />
              </label>
            ))}
          </div>

          <input
            className="hp"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={trap}
            onChange={(e) => setTrap(e.target.value)}
          />

          {error && (
            <p className="rsvp-error" role="alert">
              {error}
            </p>
          )}

          <button
            className="btn"
            disabled={status === "sending"}
          >
            {status === "sending"
              ? "Sending…"
              : attending
                ? "Confirm attendance"
                : "Send reply"}
          </button>
        </form>
      )}
    </section>
  );
}

/* ---------- app ---------- */
export default function App() {
  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);

  const open = () => {
    audio.current?.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    setTimeout(() => setOpened(true), 1800); // let the envelope animation finish
  };
  const toggle = () => {
    const a = audio.current; if (!a) return;
    if (a.paused) { a.play(); setPlaying(true); } else { a.pause(); setPlaying(false); }
  };

  useEffect(() => { document.body.style.overflow = opened ? "" : "hidden"; }, [opened]);

  return (
    <>
      <audio ref={audio} src={CONFIG.music} loop preload="auto" />
      {!opened && <Envelope onOpen={open} />}
      {opened && (
        <main className="reveal">
          <button className="music" onClick={toggle} aria-label={playing ? "Pause music" : "Play music"}>{playing ? "❚❚" : "♪"}</button>
          <Hero />
          <Note />
          <SaveTheDate />
          <Gallery decor={<Deco kind="bokeh" n={9} />} divider={<Divider />} />
          <Program />
          <Eighteen k="bills" />
          <Eighteen k="candles" />
          <Eighteen k="blessings" />
          <Eighteen k="roses" />
          <Rsvp />
          <footer>With love, {CONFIG.firstName} · {CONFIG.theme}</footer>
        </main>
      )}
    </>
  );
}