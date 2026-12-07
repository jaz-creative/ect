"use client";

import { useId, useState } from "react";
import Script from "next/script";
import PortableContent from "@/components/atoms/PortableContent";
import { cn } from "@/lib/utils";
import { HEADING_SIZES } from "./tokens";

const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITEKEY;

// reCAPTCHA v3 runs invisibly: the token is fetched at submit time, and
// /api/subscribe checks it before anything reaches Mailchimp.
const recaptchaToken = () =>
  new Promise((resolve, reject) => {
    if (!SITE_KEY || !window.grecaptcha) {
      return reject(new Error("reCAPTCHA not loaded"));
    }
    window.grecaptcha.ready(() =>
      window.grecaptcha
        .execute(SITE_KEY, { action: "subscribe" })
        .then(resolve, reject),
    );
  });

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// The Freestyle email sign-up (fsSubscribe): an email field beside a ghost
// .btn, wrapping under it on a narrow screen. Adds the visitor to ECT's
// Mailchimp audience.
const SubscribeBlock = ({
  heading,
  headingLevel,
  intro,
  fieldLabel,
  buttonLabel,
  successMessage,
  note,
  onDark,
  formId,
}) => {
  // The footer passes a fixed id: a generated one came out different on the
  // server and in the browser there (a hydration mismatch).
  const generated = useId();
  const id = formId || generated;
  const [email, setEmail] = useState("");
  const [state, setState] = useState({ status: "idle", message: "" });
  const Tag = headingLevel === "h2" ? "h2" : "h3";

  const onSubmit = async (e) => {
    e.preventDefault();
    const value = email.trim();
    if (!EMAIL.test(value)) {
      setState({ status: "invalid", message: "Enter an email address, like name@example.com." });
      return;
    }
    setState({ status: "sending", message: "" });
    try {
      const body = new FormData();
      body.append("email", value);
      body.append("recaptcha_response", await recaptchaToken());
      const res = await fetch("/api/subscribe", { method: "POST", body });
      const data = await res.json();
      if (res.ok && data.success) {
        setState({
          status: "done",
          message: data.existing ? data.message : successMessage || data.message,
        });
        setEmail("");
      } else {
        setState({ status: "error", message: data.message });
      }
    } catch (err) {
      console.error("[subscribe]", err);
      setState({
        status: "error",
        message: "Sorry, we couldn't sign you up just now. Please try again shortly.",
      });
    }
  };

  const muted = onDark ? "text-white/80" : "text-brand-grey";
  const invalid = state.status === "invalid";

  return (
    <div>
      {SITE_KEY && (
        <Script
          src={`https://www.google.com/recaptcha/api.js?render=${SITE_KEY}`}
          strategy="lazyOnload"
        />
      )}
      {heading && (
        <Tag
          className={cn(
            "mb-3 font-heading font-semibold",
            headingLevel === "h2" ? HEADING_SIZES.large : HEADING_SIZES.base,
            onDark ? "text-white" : "text-brand-text",
          )}
        >
          {heading}
        </Tag>
      )}
      {intro && <p className={cn("mb-5 max-w-[52ch] text-[16px]", muted)}>{intro}</p>}

      {state.status === "done" ? (
        <p
          role="status"
          className={cn(
            "m-0 border-l-[3px] border-brand-primary py-2 pl-4 text-[16px] font-medium",
            onDark ? "text-white" : "text-brand-text",
          )}
        >
          {state.message}
        </p>
      ) : (
        <form onSubmit={onSubmit} noValidate className="max-w-[640px]">
          <label htmlFor={`${id}-email`} className={cn("mb-2 block text-[14px] font-medium", muted)}>
            {fieldLabel || "Email address"}
          </label>
          <div className="flex flex-wrap gap-3">
            <input
              id={`${id}-email`}
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={invalid || undefined}
              aria-describedby={state.message ? `${id}-msg` : undefined}
              className={cn(
                "min-w-0 flex-[1_1_240px] rounded-[4px] border bg-white px-4 py-[15px] text-[16px] leading-none text-brand-text outline-none",
                "focus-visible:border-brand-primary focus-visible:ring-1 focus-visible:ring-brand-primary",
                invalid ? "border-[#b3261e]" : "border-brand-rule",
              )}
            />
            <button
              type="submit"
              disabled={state.status === "sending"}
              className={cn("btn ghost cursor-pointer disabled:opacity-60", onDark && "on-dark")}
            >
              {state.status === "sending" ? "Signing you up…" : buttonLabel || "Subscribe"}
            </button>
          </div>
          {state.message && (
            <p
              id={`${id}-msg`}
              role="alert"
              className={cn("mt-2 mb-0 text-[14px]", onDark ? "text-white" : "text-[#b3261e]")}
            >
              {state.message}
            </p>
          )}
        </form>
      )}

      {Array.isArray(note) && note.length > 0 && (
        <div className={cn("small mt-3 [&_p]:m-0 [&_p]:!text-[14px]", onDark ? "[&_a]:!text-white [&_p]:!text-white/70" : "[&_p]:!text-brand-grey")}>
          <PortableContent value={note} />
        </div>
      )}
      {/* globals.css hides the reCAPTCHA badge; Google's terms then require
          this notice beside the form. */}
      {SITE_KEY && state.status !== "done" && (
        <p className={cn("mt-2 mb-0 text-[12px]", onDark ? "text-white/60" : "text-brand-grey")}>
          Protected by reCAPTCHA. Google&rsquo;s{" "}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="underline">
            Privacy Policy
          </a>{" "}
          and{" "}
          <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer" className="underline">
            Terms of Service
          </a>{" "}
          apply.
        </p>
      )}
    </div>
  );
};

export default SubscribeBlock;
