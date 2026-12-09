// Vercel serverless function: POST /api/rsvp
// Sends (1) a confirmation email to the guest and (2) a copy of the RSVP to the host.
// Keys live in environment variables — never in the React app.

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") return res.status(405).end();
  const { attending, guests, email, event } = req.body ?? {};

  const valid =
    Array.isArray(guests) && guests.length >= 1 && guests.length <= 10 &&
    guests.every((g: unknown) => typeof g === "string" && g.trim() && g.length <= 80) &&
    typeof email === "string" && /^\S+@\S+\.\S+$/.test(email) &&
    typeof event === "string" && event.length <= 120;
  if (!valid) return res.status(400).json({ error: "Invalid RSVP" });

  const { RESEND_API_KEY, FROM_EMAIL, HOST_EMAIL } = process.env;
  const yes = Boolean(attending);
  const list: string[] = guests;

  // Logs the provider's reason to the server terminal whenever a send fails.
  const sendEmail = async (to: string, subject: string, html: string) => {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM_EMAIL, to, subject, html }),
    });
    if (!r.ok) console.error(`[rsvp] Resend email to ${to} failed (${r.status}):`, await r.text());
    return r.ok;
  };

  const guestHtml = yes
    ? `<p>Thank you, ${esc(list[0])}! We've saved ${list.length} seat(s) for: ${list.map(esc).join(", ")}.</p><p>${esc(event)}</p>`
    : `<p>Thank you for letting us know, ${esc(list[0])}. You will be missed.</p>`;
  const hostHtml = `<p><b>${yes ? "ACCEPTED" : "DECLINED"}</b> — ${esc(event)}</p><p>Guests (${list.length}): ${list.map(esc).join(", ")}</p><p>${esc(email)}</p>`;

  const [mail, host] = await Promise.allSettled([
    sendEmail(email, yes ? `You're confirmed — ${event}` : `Your reply — ${event}`, guestHtml),
    sendEmail(HOST_EMAIL!, `RSVP ${yes ? "accepted" : "declined"}: ${list[0]}`, hostHtml),
  ]);
  const ok = (r: PromiseSettledResult<boolean>) => {
    if (r.status === "rejected") console.error("[rsvp] request error:", r.reason);
    return r.status === "fulfilled" && r.value;
  };

  // If nothing got through, tell the browser so the guest can try again.
  if (!ok(mail) && !ok(host)) return res.status(502).json({ error: "Could not send" });
  return res.status(200).json({ email: ok(mail) });
}