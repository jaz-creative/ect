import { createHash } from "node:crypto";
import { NextResponse } from "next/server";

// Email sign-up (the Freestyle "Email sign-up" block) → ECT's Mailchimp
// audience. Every `message` here is shown to the visitor, so it is plain
// copy; the specifics go to the server log.
const UNAVAILABLE =
  "Sorry, we couldn't sign you up just now. Please try again shortly.";

const reply = (status, success, message, extra = {}) =>
  NextResponse.json({ success, message, ...extra }, { status });

export async function POST(request) {
  try {
    const formData = await request.formData();
    const email = formData.get("email")?.toString().trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return reply(400, false, "Enter an email address, like name@example.com.");
    }

    // Checked before Mailchimp is touched. A missing secret fails closed, so
    // a misconfigured deploy turns sign-ups away rather than letting bots in.
    const SECRET = process.env.RECAPTCHA_SECRETKEY;
    const token = formData.get("recaptcha_response")?.toString();
    if (!SECRET) {
      console.error("[subscribe] missing RECAPTCHA_SECRETKEY");
      return reply(500, false, UNAVAILABLE);
    }
    if (!token) return reply(400, false, UNAVAILABLE);
    const verify = await fetch(
      "https://www.google.com/recaptcha/api/siteverify",
      {
        method: "POST",
        body: new URLSearchParams({ secret: SECRET, response: token }),
      },
    ).then((r) => r.json());
    // Same 0.5 threshold as /api/mail.
    if (!verify.success || verify.action !== "subscribe" || verify.score <= 0.5) {
      console.warn("[subscribe] reCAPTCHA rejected:", verify);
      return reply(400, false, UNAVAILABLE);
    }

    const API_KEY = process.env.MAILCHIMP_API_KEY;
    const LIST_ID = process.env.MAILCHIMP_LIST_ID;
    if (!API_KEY || !LIST_ID) {
      console.error(
        `[subscribe] missing ${!API_KEY ? "MAILCHIMP_API_KEY" : "MAILCHIMP_LIST_ID"}`,
      );
      return reply(500, false, UNAVAILABLE);
    }

    // The data centre is the key's suffix: "…-us10" → us10.api.mailchimp.com.
    const DATACENTER = API_KEY.split("-")[1];
    const LIST = `https://${DATACENTER}.api.mailchimp.com/3.0/lists/${LIST_ID}/members`;
    const hash = createHash("md5").update(email.toLowerCase()).digest("hex");
    const mailchimp = (path, method, body) =>
      fetch(`${LIST}${path}`, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `apikey ${API_KEY}`,
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });

    // ECT's audience uses double opt-in, so a new address is added as
    // "pending" and Mailchimp emails a confirmation link; it only becomes a
    // subscriber once that is clicked.
    const CONFIRM =
      "Thanks. Check your inbox for an email from ECT and click the link to confirm.";
    const res = await mailchimp("", "POST", {
      email_address: email,
      status: "pending",
      tags: ["Website"],
    });
    const data = await res.json();

    if (res.ok) return reply(200, true, CONFIRM);

    if (data.title === "Member Exists") {
      const member = await mailchimp(`/${hash}`, "GET").then((r) => r.json());
      if (member.status === "subscribed") {
        return reply(200, true, "You're already on the list. Thanks!", { existing: true });
      }
      if (member.status === "pending") {
        return reply(200, true, CONFIRM, { existing: true });
      }
      // Unsubscribed earlier: asking again sends a fresh confirmation email,
      // which is the only way Mailchimp lets them back on.
      const again = await mailchimp(`/${hash}`, "PATCH", { status: "pending" });
      if (again.ok) return reply(200, true, CONFIRM, { existing: true });
      const detail = await again.json();
      console.warn(`[subscribe] re-subscribe refused for member ${hash}:`, detail.title);
      return reply(
        400,
        false,
        "This address was unsubscribed earlier, so we can't add it again from here. Please email info@ectltd.com.au and we'll sort it out.",
      );
    }

    // Someone who unsubscribed can't be re-added through the API; Mailchimp
    // requires them to confirm through its own hosted form.
    if (data.title === "Member In Compliance State" || data.title === "Forgotten Email Not Subscribed") {
      console.warn(`[subscribe] ${data.title} for member ${hash}`);
      return reply(
        400,
        false,
        "This address was unsubscribed earlier, so we can't add it again from here. Please email info@ectltd.com.au and we'll sort it out.",
      );
    }

    console.error("[subscribe] Mailchimp error:", data.status, data.title, data.detail);
    return reply(502, false, UNAVAILABLE);
  } catch (err) {
    console.error("[subscribe]", err);
    return reply(500, false, UNAVAILABLE);
  }
}
