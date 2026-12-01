import { NextResponse } from "next/server";

// SubscribeForm prints `message` straight into the page, so everything set
// here is visitor-facing copy, not diagnostics. It used to answer a missing
// API key with "Mailchimp API key not configured", which put our server
// configuration in red text under Peninsula's own sign-up form. The specifics
// belong in the server log; the visitor gets something they can act on.
const UNAVAILABLE =
  "Sorry, we couldn't sign you up just now. Please try again shortly.";

export async function POST(request) {
  try {
    const formData = await request.formData();
    const email = formData.get("email")?.toString().trim();
    const firstName = formData.get("name")?.toString().trim() || "";
    const lastName = formData.get("field_6a987c7")?.toString().trim() || "";

    if (!email) {
      return NextResponse.json(
        { success: false, message: "Email is required" },
        { status: 400 },
      );
    }

    // Checked before Mailchimp is touched: anything that fails here never
    // reaches Peninsula's real list. A missing secret fails closed, so a
    // misconfigured deploy turns sign-ups away rather than letting bots in.
    const SECRET = process.env.RECAPTCHA_SECRETKEY;
    const token = formData.get("recaptcha_response")?.toString();
    if (!SECRET) {
      console.error("[subscribe] missing RECAPTCHA_SECRETKEY");
      return NextResponse.json(
        { success: false, message: UNAVAILABLE },
        { status: 500 },
      );
    }
    if (!token) {
      return NextResponse.json(
        { success: false, message: UNAVAILABLE },
        { status: 400 },
      );
    }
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
      return NextResponse.json(
        { success: false, message: UNAVAILABLE },
        { status: 400 },
      );
    }

    const API_KEY = process.env.MAILCHIMP_API_KEY;
    const LIST_ID = process.env.MAILCHIMP_LIST_ID; // set this in .env

    if (!API_KEY || !LIST_ID) {
      console.error(
        `[subscribe] missing ${!API_KEY ? "MAILCHIMP_API_KEY" : "MAILCHIMP_LIST_ID"}`,
      );
      return NextResponse.json(
        { success: false, message: UNAVAILABLE },
        { status: 500 },
      );
    }

    const DATACENTER = API_KEY.split("-")[1];

    const payload = {
      email_address: email,
      status: "subscribed",
      merge_fields: {
        FNAME: firstName,
        LNAME: lastName,
      },
    };

    const response = await fetch(
      `https://${DATACENTER}.api.mailchimp.com/3.0/lists/${LIST_ID}/members`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `apikey ${API_KEY}`,
        },
        body: JSON.stringify(payload),
      },
    );
    const data = await response.json();

    // Already subscribed?
    if (response.status === 400 && data.title === "Member Exists") {
      return NextResponse.json(
        { success: true, message: "You're already subscribed!" },
        { status: 200 },
      );
    }

    if (response.ok) {
      return NextResponse.json(
        { success: true, message: "Thanks for subscribing!" },
        { status: 200 },
      );
    }

    console.error("[subscribe] Mailchimp error:", data);
    return NextResponse.json(
      { success: false, message: UNAVAILABLE },
      { status: 400 },
    );
  } catch (err) {
    console.error("Subscription error:", err);
    return NextResponse.json(
      { success: false, message: UNAVAILABLE },
      { status: 500 },
    );
  }
}
