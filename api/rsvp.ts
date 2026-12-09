
import nodemailer from "nodemailer";

// Vercel serverless function: POST /api/rsvp
// Sends an RSVP confirmation to the guest and a notification to the host.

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

  console.log("[rsvp] SMTP configuration:", {
    user: process.env.GMAIL_USER,
    passwordExists: Boolean(process.env.GMAIL_APP_PASSWORD),
    passwordLength: process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "").length,
    hostEmail: process.env.HOST_EMAIL,
  });

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: GMAIL_USER,
      pass: GMAIL_APP_PASSWORD.replace(/\s/g, ""),
    },
  });

  const yes = attending;
  const list: string[] = guests;

  const guestHtml = yes
    ? `<p>Thank you, ${esc(list[0])}! We've saved ${list.length} seat(s) for: ${list.map(esc).join(", ")}.</p>
       <p>${esc(event)}</p>`
    : `<p>Thank you for letting us know, ${esc(list[0])}. You will be missed.</p>
       <p>${esc(event)}</p>`;

  const hostHtml = `
    <p><b>${yes ? "ACCEPTED" : "DECLINED"}</b> — ${esc(event)}</p>
    <p>Guests (${list.length}): ${list.map(esc).join(", ")}</p>
    <p>Guest email: ${esc(email)}</p>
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

  if (!mail && !host) {
    return res.status(502).json({
      error: "Could not send",
    });
  }

  return res.status(200).json({
    email: mail,
    hostNotification: host,
  });
}
