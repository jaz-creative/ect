import { Resend } from "resend";
import { NextResponse } from "next/server";

export const runtime = "edge";

// eslint-disable-next-line import/no-anonymous-default-export
export async function POST(request) {
  const req = await request.json();
  const { recaptcha_response } = req;

  if (request.method !== "POST") {
    console.error("Must be a POST request");
    return NextResponse.json({
      message: "Must be a POST request",
      status: 401,
    });
  }

  if (!req.form)
    return NextResponse.json({ message: "No form data", status: 401 });

  if (!recaptcha_response)
    return NextResponse.json({ message: "No recaptcha response", status: 401 });
  // Verify reCAPTCHA
  const secretKey = process.env.RECAPTCHA_SECRETKEY;
  try {
    const recaptchaResponse = await fetch(
      "https://www.google.com/recaptcha/api/siteverify",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          secret: secretKey,
          response: recaptcha_response,
        }),
      },
    );

    const recaptchaData = await recaptchaResponse.json();

    if (!recaptchaData.success || recaptchaData.score <= 0.5) {
      return NextResponse.json({
        error: "reCAPTCHA validation failed",
        status: 400,
      });
    }
  } catch (error) {
    return NextResponse.json({
      error: "Error validating reCAPTCHA",
      status: 500,
    });
  }

  // RESEND_API_KEY, not RESEND_API: the shorter name was never set anywhere,
  // so Resend was being constructed with undefined and every enquiry would
  // have failed once reCAPTCHA was configured and submissions got this far.
  const resend = new Resend(process.env.RESEND_API_KEY);

  const fileData = req.form.file_485
    ? req.form.file_485.split(";base64,").pop()
    : null;

  let attachments = [];
  if (fileData) {
    // Assuming req.form.file_485 is your base64-encoded file data
    attachments.push({
      filename: "attachment.pdf", // Make sure to adjust this based on actual file name if possible
      content: fileData, // Directly use the base64 string
    });
  }

  const emailDetails = {
    to: [process.env.CONTACT_EMAIL || "info@ectltd.com.au"],
    from: "ECT Website <relay@jaz.com.au>",
    mainColor: "#007fb3",
  };

  let subject = `${req.form.name} has sent a message from your website.`;
  let htmlContent = `
      <div style="max-width: 600px; margin: 20px auto; background-color: #ffffff; padding: 20px; border-radius: 5px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
        <div style="background-color: ${
          emailDetails.mainColor
        }; color: #ffffff; padding: 10px; text-align: center; border-radius: 5px 5px 0 0;">
          <h2>New Contact Submission</h2>
        </div>
        <div style="margin-top: 20px;">
          <div style="font-weight: bold; color: ${
            emailDetails.mainColor
          };">Name:</div>
          <div style="margin-bottom: 10px; color: #000;">${req.form.name}</div>

          <div style="font-weight: bold; color: ${
            emailDetails.mainColor
          };">Email:</div>
          <div style="margin-bottom: 10px; color: #000;">${req.form.email}</div>

          <div style="font-weight: bold; color: ${
            emailDetails.mainColor
          };">Phone:</div>
          <div style="margin-bottom: 10px; color: #000;">${
            req.form.phone || "Not provided"
          }</div>

          <div style="background-color: #E5EDEE; padding: 10px; border-radius: 5px; margin-top: 20px;">
            <h3 style="color: ${
              emailDetails.mainColor
            }; margin-top: 0;">Message</h3>
            <div style="margin-bottom: 10px; color: #000;">${
              req.form.message
            }</div>
          </div>
        </div>
      </div>
    `;

  const msg = {
    to: emailDetails.to,
    from: emailDetails.from,
    subject: subject,
    html: htmlContent,
    attachments: attachments,
  };

  // send email via Resend
  try {
    // Resend reports failures (bad key, unverified sender) in `error` rather
    // than throwing, so without this check a lost enquiry looked like a sent one.
    const { data, error } = await resend.emails.send(msg);
    if (error) throw error;
    console.log("Email sent successfully", data);
    return NextResponse.json({
      message: "Message sent successfully",
      status: 200,
    });
  } catch (err) {
    console.error("Error sending email", err);
    return NextResponse.json({
      error: "Error sending email",
      errorData: err,
      status: 500,
    });
  }
}
