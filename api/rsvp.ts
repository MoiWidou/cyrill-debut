import nodemailer from "nodemailer";

// Vercel serverless function: POST /api/rsvp
// 1) saves the reply to the Google Sheet guest list (if configured)
// 2) sends a confirmation to the guest and a notification to the host.

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) =>
    ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[c]!
  );

/**
 * Appends the reply to the Google Sheet through the Apps Script web app (see SETUP.md).
 * Returns true = saved, false = tried and failed, null = not configured (env vars missing).
 */
async function logToSheet(p: {
  attending: boolean;
  guests: string[];
  email: string;
}): Promise<boolean | null> {
  const url = process.env.SHEET_WEBHOOK_URL;
  const secret = process.env.SHEET_SECRET;
  if (!url || !secret) {
    console.warn("[rsvp] Sheet not configured (SHEET_WEBHOOK_URL / SHEET_SECRET).");
    return null;
  }
  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" }, // plain text avoids a CORS preflight
      body: JSON.stringify({ ...p, secret }),
      redirect: "follow", // Apps Script answers through a redirect
      signal: AbortSignal.timeout(8000),
    });
    const json = (await r.json()) as { ok?: boolean; error?: string };
    if (json.ok !== true) console.error("[rsvp] Sheet rejected the reply:", json.error);
    return json.ok === true;
  } catch (error) {
    console.error("[rsvp] Saving to the sheet failed:", error);
    return false;
  }
}

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { attending, guests, email, event } = req.body ?? {};

  const valid =
    typeof attending === "boolean" &&
    Array.isArray(guests) &&
    guests.length >= 1 &&
    guests.length <= 10 &&
    guests.every(
      (g: unknown) =>
        typeof g === "string" && g.trim().length > 0 && g.length <= 80
    ) &&
    typeof email === "string" &&
    /^\S+@\S+\.\S+$/.test(email) &&
    typeof event === "string" &&
    event.length <= 120;

  if (!valid) {
    return res.status(400).json({ error: "Invalid RSVP" });
  }

  const { GMAIL_USER, GMAIL_APP_PASSWORD, HOST_EMAIL } = process.env;

  if (!GMAIL_USER || !GMAIL_APP_PASSWORD || !HOST_EMAIL) {
    console.error("[rsvp] Missing Gmail environment variables.");

    return res.status(500).json({
      error: "Email service is not configured",
    });
  }

  const yes = attending;
  const list: string[] = guests;

  // Save to the guest list first, so the host email can warn if it didn't go through.
  const saved = await logToSheet({ attending: yes, guests: list, email });

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: GMAIL_USER,
      pass: GMAIL_APP_PASSWORD.replace(/\s/g, ""),
    },
  });

  const guestHtml = yes
    ? `<p>Thank you, ${esc(list[0])}! We've saved ${list.length} seat(s) for: ${list.map(esc).join(", ")}.</p>
       <p>${esc(event)}</p>`
    : `<p>Thank you for letting us know, ${esc(list[0])}. You will be missed.</p>
       <p>${esc(event)}</p>`;

  const hostHtml = `
    <p><b>${yes ? "ACCEPTED" : "DECLINED"}</b> — ${esc(event)}</p>
    <p>Guests (${list.length}): ${list.map(esc).join(", ")}</p>
    <p>Guest email: ${esc(email)}</p>
    ${saved === false ? "<p><b>⚠ This reply could not be saved to the guest list sheet. Please add it by hand.</b></p>" : ""}
  `;

  const sendEmail = async (
    to: string,
    subject: string,
    html: string
  ): Promise<boolean> => {
    try {
      await transporter.sendMail({
        from: `"Golden Hour Invitation" <${GMAIL_USER}>`,
        to,
        subject,
        html,
      });

      console.log(`[rsvp] Email successfully sent to ${to}`);
      return true;
    } catch (error) {
      console.error(`[rsvp] Email to ${to} failed:`, error);
      return false;
    }
  };

  const [mail, host] = await Promise.all([
    sendEmail(
      email,
      yes ? `You're confirmed — ${event}` : `Your reply — ${event}`,
      guestHtml
    ),
    sendEmail(
      HOST_EMAIL,
      `RSVP ${yes ? "accepted" : "declined"}: ${list[0]}`,
      hostHtml
    ),
  ]);

  // Fail only if nothing worked at all. A saved reply with a failed email is still a success
  // (the website then tells the guest "your reply is saved, but we couldn't send the email").
  if (!mail && !host && !saved) {
    return res.status(502).json({
      error: "Could not send",
    });
  }

  return res.status(200).json({
    email: mail,
    hostNotification: host,
    saved,
  });
}
