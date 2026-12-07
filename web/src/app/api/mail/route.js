import { Resend } from "resend";
import { NextResponse } from "next/server";

// Enquiry form (the Freestyle form block) → an email to ECT via Resend.
// submitForm.js treats any non-2xx as a failure, so every reply carries a real
// HTTP status. Specifics go to the server log, never to the browser.
const reply = (status, message) =>
  NextResponse.json({ status, message }, { status });

const LIMITS = { name: 200, email: 254, phone: 50, message: 5000 };

// Everything a visitor types goes into the email's HTML, so it is escaped.
const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const field = (form, name) =>
  typeof form?.[name] === "string" ? form[name].trim().slice(0, LIMITS[name]) : "";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return reply(400, "Invalid request");
  }

  const form = body?.form;
  const name = field(form, "name");
  const email = field(form, "email");
  const phone = field(form, "phone");
  const message = field(form, "message");
  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return reply(400, "Missing or invalid fields");
  }

  // Fails closed: a deploy without the secret turns enquiries away rather
  // than letting bots through.
  const secret = process.env.RECAPTCHA_SECRETKEY;
  const token = body?.recaptcha_response;
  if (!secret) {
    console.error("[mail] missing RECAPTCHA_SECRETKEY");
    return reply(500, "Unavailable");
  }
  if (typeof token !== "string" || !token) return reply(400, "Invalid request");
  try {
    const verify = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
    }).then((r) => r.json());
    // submitForm.js requests the token with action "submit".
    if (!verify.success || verify.action !== "submit" || verify.score <= 0.5) {
      console.warn("[mail] reCAPTCHA rejected:", verify);
      return reply(400, "Invalid request");
    }
  } catch (err) {
    console.error("[mail] reCAPTCHA check failed", err);
    return reply(502, "Unavailable");
  }

  if (!process.env.RESEND_API_KEY) {
    console.error("[mail] missing RESEND_API_KEY");
    return reply(500, "Unavailable");
  }
  const resend = new Resend(process.env.RESEND_API_KEY);

  const colour = "#295569";
  const row = (label, value) => `
          <div style="font-weight: bold; color: ${colour};">${label}</div>
          <div style="margin-bottom: 10px; color: #000;">${value}</div>`;

  const html = `
      <div style="max-width: 600px; margin: 20px auto; background-color: #ffffff; padding: 20px; border-radius: 5px;">
        <div style="background-color: ${colour}; color: #ffffff; padding: 10px; text-align: center; border-radius: 5px 5px 0 0;">
          <h2>New website enquiry</h2>
        </div>
        <div style="margin-top: 20px;">${row("Name", escapeHtml(name))}${row("Email", escapeHtml(email))}${row("Phone", phone ? escapeHtml(phone) : "Not provided")}
          <div style="background-color: #f6f8f9; padding: 10px; border-radius: 5px; margin-top: 20px;">
            <h3 style="color: ${colour}; margin-top: 0;">Message</h3>
            <div style="margin-bottom: 10px; color: #000; white-space: pre-wrap;">${escapeHtml(message)}</div>
          </div>
        </div>
      </div>`;

  try {
    // Resend reports failures (bad key, unverified sender) in `error` rather
    // than throwing, so without this check a lost enquiry looked like a sent one.
    const { error } = await resend.emails.send({
      to: [process.env.CONTACT_EMAIL || "info@ectltd.com.au"],
      from: "ECT Website <relay@jaz.com.au>",
      replyTo: email,
      // No line breaks in a header value.
      subject: `${name.replace(/[\r\n]+/g, " ")} sent an enquiry from the website`,
      html,
    });
    if (error) throw error;
    return reply(200, "Message sent");
  } catch (err) {
    console.error("[mail] Resend error", err);
    return reply(502, "Unavailable");
  }
}
