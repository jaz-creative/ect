"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Loader2 } from "lucide-react";
import Script from "next/script";
import { cn } from "@/lib/utils";

const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITEKEY;

// Email alerts band — Figma nodes 32:7, 32:8 (arcs), 32:116, 32:146–32:161.
//
// A flat PEL Blue band with the concentric-arc decoration bleeding off its
// right edge, and a 2×2 grid of pill fields: First Name / Last Name over
// Email / Subscribe. The Subscribe pill takes the fourth cell rather than
// sitting beneath the form, which is why the grid is 2×2 and not 3+1.
//
// The fields are native inputs rather than the shadcn Form primitives the
// template used: those carry their own border, radius and focus ring, and
// every one of them had to be overridden to reach a white-outlined pill on a
// coloured band. react-hook-form and the zod schema are unchanged.

const formSchema = z.object({
  name: z.string().optional(),
  // The provider's own field name for "last name" — kept as-is so the POST
  // body still matches what /api/subscribe forwards.
  field_6a987c7: z.string().optional(),
  email: z.string().email({ message: "Please enter a valid email address" }),
});

const FIELD =
  "h-[45px] w-full rounded-full border-2 border-white bg-transparent px-7 font-heading text-[16px] font-medium tracking-[1.28px] text-white placeholder:text-white/90 focus:outline-none focus:ring-2 focus:ring-white/60";

export default function SubscriptionBlock({ section }) {
  const { subscriptionBlockTitle, subscriptionFormSuccessMessage } = section;

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", field_6a987c7: "", email: "" },
  });

  async function onSubmit(values) {
    setSubmitting(true);
    setMessage("");
    setIsError(false);

    try {
      const formData = new FormData();
      formData.append("name", values.name || "");
      formData.append("field_6a987c7", values.field_6a987c7 || "");
      formData.append("email", values.email);
      // reCAPTCHA v3 token; /api/subscribe refuses the sign-up without one.
      const token = await new Promise((resolve, reject) => {
        if (!window.grecaptcha) return reject(new Error("reCAPTCHA not loaded"));
        window.grecaptcha.ready(() =>
          window.grecaptcha
            .execute(SITE_KEY, { action: "subscribe" })
            .then(resolve, reject),
        );
      });
      formData.append("recaptcha_response", token);

      const response = await fetch("/api/subscribe", {
        method: "POST",
        body: formData,
      });
      const result = await response.json();

      if (response.ok && result.success) {
        setMessage(
          result.message ||
            subscriptionFormSuccessMessage ||
            "Thank you for subscribing.",
        );
        setIsError(false);
        form.reset();
      } else {
        setMessage(
          result.message || "Failed to subscribe. Please try again later.",
        );
        setIsError(true);
      }
    } catch (error) {
      console.error("Subscription error:", error);
      setMessage("An unexpected error occurred. Please try again later.");
      setIsError(true);
    } finally {
      setSubmitting(false);
    }
  }

  const emailError = form.formState.errors.email;

  return (
    <div className="relative overflow-hidden bg-brand-primary py-16 lg:pb-[115px] lg:pt-[144px]">
      <Script
        src={`https://www.google.com/recaptcha/api.js?render=${SITE_KEY}`}
      />
      {/* Concentric arcs, bleeding off the right edge and below the band —
          the SVG carries its own 10% opacity, so it needs no extra tinting. */}
      <img
        src="/brand/arc-decoration.svg"
        alt=""
        aria-hidden
        // Sized as a fraction of the viewport, not in pixels: in the 2000px
        // design it is 37% of the band's width, and pinning it to 745px would
        // make it swallow a 1280px screen and get lost on a 2560px one.
        className="pointer-events-none absolute right-[5.7%] top-[109px] hidden w-[37vw] max-w-none lg:block"
      />

      <div className="relative mx-auto max-w-site px-6">
        {/* The design centres a ~795px block and left-aligns everything in it. */}
        <div className="mx-auto w-full max-w-[795px]">
          <h2 className="font-heading text-[24px] font-semibold leading-[1.1] text-white lg:text-[30px]">
            {subscriptionBlockTitle}
          </h2>

          {message ? (
            <p
              role="status"
              className={cn(
                "mt-10 rounded-full border-2 px-7 py-3 font-heading text-[16px] font-medium",
                isError
                  ? "border-white bg-white/10 text-white"
                  : "border-brand-accent bg-brand-accent text-brand-primary-dark",
              )}
            >
              {message}
            </p>
          ) : (
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="mt-10 grid grid-cols-1 gap-x-9 gap-y-7 sm:grid-cols-2"
              noValidate
            >
              <div>
                <label htmlFor="subscribe-first-name" className="sr-only">
                  First name
                </label>
                <input
                  id="subscribe-first-name"
                  placeholder="First Name"
                  autoComplete="given-name"
                  className={FIELD}
                  {...form.register("name")}
                />
              </div>

              <div>
                <label htmlFor="subscribe-last-name" className="sr-only">
                  Last name
                </label>
                <input
                  id="subscribe-last-name"
                  placeholder="Last Name"
                  autoComplete="family-name"
                  className={FIELD}
                  {...form.register("field_6a987c7")}
                />
              </div>

              <div>
                <label htmlFor="subscribe-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="subscribe-email"
                  type="email"
                  placeholder="Email"
                  autoComplete="email"
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={emailError ? "subscribe-email-error" : undefined}
                  className={FIELD}
                  {...form.register("email")}
                />
                {emailError && (
                  <p
                    id="subscribe-email-error"
                    className="font-body mt-2 px-7 text-[14px] text-white"
                  >
                    {emailError.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex h-[45px] w-full items-center justify-center gap-2 rounded-full bg-brand-accent font-heading text-[18px] font-bold text-brand-primary-dark transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {submitting ? "Subscribing…" : "Subscribe"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
