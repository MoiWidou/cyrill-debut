
import nodemailer from "nodemailer";

// Vercel serverless function: POST /api/rsvp
// 1. Saves or updates the RSVP in Google Sheets.
// 2. Sends a confirmation email to the guest.
// 3. Sends a notification email to the host.

type SheetResult = {
  ok: boolean;
  action?: "created" | "updated";
  error?: string;
};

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

// Save the RSVP through the Google Apps Script Web App.
async function logToSheet(p: {
  attending: boolean;
  guests: string[];
  email: string;
  event: string;
}): Promise<SheetResult | null> {
  const url = process.env.SHEET_WEBHOOK_URL;
  const secret = process.env.SHEET_SECRET;

  if (!url || !secret) {
    console.warn("[rsvp] Sheet not configured.");
    return null;
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify({
        ...p,
        secret,
      }),
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
    });

    const json = (await response.json()) as SheetResult;

    if (json.ok !== true) {
      console.error(
        "[rsvp] Sheet rejected the reply:",
        json.error
      );

      return {
        ok: false,
        error: json.error,
      };
    }

    return {
      ok: true,
      action: json.action,
    };
  } catch (error) {
    console.error(
      "[rsvp] Saving to the sheet failed:",
      error
    );

    return {
      ok: false,
      error: "Could not save RSVP.",
    };
  }
}

export default async function handler(req: any, res: any) {
  // Only allow POST requests.
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed",
    });
  }

  const {
    attending,
    guests,
    email,
    event,
  } = req.body ?? {};

  // Normalize email.
  const normalizedEmail =
    typeof email === "string"
      ? email.trim().toLowerCase()
      : "";

  // Normalize guest names.
  const normalizedGuests: string[] =
    Array.isArray(guests)
      ? guests.map((g: unknown) =>
          typeof g === "string" ? g.trim() : ""
        )
      : [];

  // Validate submitted information.
  const valid =
    typeof attending === "boolean" &&
    normalizedGuests.length >= 1 &&
    normalizedGuests.length <= 2 &&
    normalizedGuests.every(
      (g) => g.length > 0 && g.length <= 80
    ) &&
    /^\S+@\S+\.\S+$/.test(normalizedEmail) &&
    typeof event === "string" &&
    event.trim().length > 0 &&
    event.trim().length <= 120;

  if (!valid) {
    return res.status(400).json({
      error: "Invalid RSVP",
    });
  }

  // Gmail environment variables.
  const {
    GMAIL_USER,
    GMAIL_APP_PASSWORD,
    HOST_EMAIL,
  } = process.env;

  if (
    !GMAIL_USER ||
    !GMAIL_APP_PASSWORD ||
    !HOST_EMAIL
  ) {
    console.error(
      "[rsvp] Missing Gmail environment variables."
    );

    return res.status(500).json({
      error: "Email service is not configured",
    });
  }

  const yes = attending;
  const list = normalizedGuests;
  const cleanEvent = event.trim();

  // Save the RSVP before sending emails.
  const saved = await logToSheet({
    attending: yes,
    guests: list,
    email: normalizedEmail,
    event: cleanEvent,
  });

  // Do not report success if the Google Sheet save failed.
  if (saved?.ok !== true) {
    console.error(
      "[rsvp] RSVP was not saved:",
      saved?.error ?? "Sheet configuration missing."
    );

    return res.status(502).json({
      error: "Your RSVP could not be saved. Please try again.",
      saved: false,
    });
  }

  // Configure Gmail transporter.
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: GMAIL_USER,
      pass: GMAIL_APP_PASSWORD.replace(/\s/g, ""),
    },
  });

  // Guest confirmation email.
  const guestHtml = yes
    ? `
      <p>Thank you, ${esc(list[0])}!</p>
      <p>We've saved ${list.length} seat(s) for:</p>
      <p><b>${list.map(esc).join(", ")}</b></p>
      <p>${esc(cleanEvent)}</p>
      <p>We look forward to celebrating with you!</p>
    `
    : `
      <p>Thank you for letting us know, ${esc(list[0])}.</p>
      <p>You will be missed.</p>
      <p>${esc(cleanEvent)}</p>
    `;

  // Identify whether this is a new or updated RSVP.
  const actionText =
  saved.action === "updated"
    ? "UPDATED RSVP"
    : saved.action === "created"
      ? "NEW RSVP"
      : "RSVP";

  // Host notification email.
  const hostHtml = `
    <p>
      <b>${yes ? "ACCEPTED" : "DECLINED"} — ${actionText}</b>
    </p>

    <p>${esc(cleanEvent)}</p>

    <p>
      <b>Guests (${list.length}):</b>
      ${list.map(esc).join(", ")}
    </p>

    <p>
      <b>Guest email:</b>
      ${esc(normalizedEmail)}
    </p>
  `;

  // Send email and return whether it succeeded.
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

      console.log(
        `[rsvp] Email successfully sent to ${to}`
      );

      return true;
    } catch (error) {
      console.error(
        `[rsvp] Email to ${to} failed:`,
        error
      );

      return false;
    }
  };

  // Send guest and host emails.
  const [mail, host] = await Promise.all([
    sendEmail(
      normalizedEmail,
      yes
        ? `You're confirmed — ${cleanEvent}`
        : `Your reply — ${cleanEvent}`,
      guestHtml
    ),

    sendEmail(
      HOST_EMAIL,
      `RSVP ${yes ? "accepted" : "declined"}: ${list[0]} (${actionText})`,
      hostHtml
    ),
  ]);

  // The RSVP is already saved, so email failures do not invalidate it.
  return res.status(200).json({
    email: mail,
    hostNotification: host,
    saved: true,
    action: saved.action ?? null,
  });
}
