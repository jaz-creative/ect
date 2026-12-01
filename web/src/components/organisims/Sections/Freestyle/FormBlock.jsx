"use client";

import { useState } from "react";
import Script from "next/script";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { submitForm } from "@/lib/submitForm";
import { cn } from "@/lib/utils";

// The Freestyle enquiry form. Editors control every word a visitor reads;
// the fields and the sending stay in code (see the fsForm schema for why).
// Moved here from the old hardcoded Contact template, which also checked for
// a "success" status that submitForm never sets (it sets 200), so the sent
// confirmation could never show.

const formSchema = z.object({
  name: z.string().min(1, "Enter your name so we know who is writing"),
  email: z.string().email("Enter an email address we can reply to"),
  phone: z.string(),
  message: z.string().min(1, "Tell us what you need"),
  formName: z.string(),
});

// A field on a hairline rather than in a rounded box. The label is always
// visible: placeholder-only labels vanish the moment someone starts typing,
// which is precisely when they are needed.
const Field = ({ label, error, hint, onDark, children }) => (
  <label className="block">
    <span
      className={cn(
        "font-heading mb-2 flex items-baseline justify-between gap-3 text-[13px] font-semibold uppercase tracking-[0.12em]",
        onDark ? "text-white/70" : "text-brand-primary-dark/70",
      )}
    >
      {label}
      {hint && (
        <span
          className={cn(
            "font-body text-[12px] font-normal normal-case tracking-normal",
            onDark ? "text-white/50" : "text-brand-primary-dark/45",
          )}
        >
          {hint}
        </span>
      )}
    </span>
    {children}
    {error && (
      <span
        className={cn(
          "mt-2 block font-body text-[13px]",
          onDark ? "text-brand-accent" : "text-[#b3261e]",
        )}
      >
        {error}
      </span>
    )}
  </label>
);

const inputClass = (invalid, onDark) =>
  cn(
    "w-full border-0 border-b bg-transparent px-0 py-2.5 font-body text-[16px] transition-colors focus:outline-none",
    onDark
      ? "text-white placeholder:text-white/40"
      : "text-brand-primary-dark placeholder:text-brand-primary-dark/30",
    invalid
      ? cn("border-b-2", onDark ? "border-brand-accent" : "border-[#b3261e]")
      : onDark
        ? "border-b border-white/30 focus:border-b-2 focus:border-brand-accent"
        : "border-b border-brand-primary-dark/25 focus:border-b-2 focus:border-brand-primary",
  );

const FormBlock = ({
  formName,
  nameLabel,
  emailLabel,
  phoneLabel,
  messageLabel,
  submitLabel,
  successHeading,
  successMessage,
  errorMessage,
  onDark,
}) => {
  const [formStatus, setFormStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITEKEY;
  const source = formName || "Enquiry form";

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", phone: "", email: "", message: "", formName: source },
  });
  const { errors } = form.formState;

  const onSubmit = async (formData) => {
    setLoading(true);
    formData.source = source;
    await submitForm(formData, setFormStatus, setLoading);
  };

  if (formStatus === 200) {
    return (
      <div
        className={cn(
          "flex flex-col items-start justify-center border-l-[3px] border-brand-accent p-8 lg:p-10",
          onDark ? "bg-white/10" : "bg-white",
        )}
      >
        <h3
          className={cn(
            "font-heading text-[24px] font-semibold",
            onDark ? "text-white" : "text-brand-primary-dark",
          )}
        >
          {successHeading || "Message sent"}
        </h3>
        {successMessage && (
          <p
            className={cn(
              "font-body mt-3 max-w-[40ch] text-[16px] leading-[26px]",
              onDark ? "text-white/80" : "text-brand-primary-dark/75",
            )}
          >
            {successMessage}
          </p>
        )}
        <button
          type="button"
          onClick={() => {
            form.reset();
            setFormStatus(null);
          }}
          className={cn(
            "font-heading mt-6 rounded-full border-2 px-6 py-2.5 text-[15px] font-semibold transition-colors",
            onDark
              ? "border-white text-white hover:bg-white hover:text-brand-primary-dark"
              : "border-brand-primary text-brand-primary hover:bg-brand-primary hover:text-white",
          )}
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <>
      {SITE_KEY && (
        <Script
          src={`https://www.google.com/recaptcha/api.js?render=${SITE_KEY}`}
          strategy="lazyOnload"
        />
      )}
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="grid gap-7 text-left sm:grid-cols-2"
      >
        <Field label={nameLabel || "Your name"} error={errors.name?.message} onDark={onDark}>
          <input
            type="text"
            autoComplete="name"
            className={inputClass(errors.name, onDark)}
            {...form.register("name")}
          />
        </Field>
        <Field label={emailLabel || "Email"} error={errors.email?.message} onDark={onDark}>
          <input
            type="email"
            autoComplete="email"
            className={inputClass(errors.email, onDark)}
            {...form.register("email")}
          />
        </Field>
        <div className="sm:col-span-2">
          <Field label={phoneLabel || "Phone"} hint="Optional" onDark={onDark}>
            <input
              type="tel"
              autoComplete="tel"
              className={inputClass(false, onDark)}
              {...form.register("phone")}
            />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label={messageLabel || "Message"} error={errors.message?.message} onDark={onDark}>
            <textarea
              rows={5}
              className={cn(inputClass(errors.message, onDark), "resize-y")}
              {...form.register("message")}
            />
          </Field>
        </div>

        <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className={cn(
              "font-heading rounded-full px-8 py-3 text-[16px] font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60",
              onDark
                ? "bg-brand-accent text-brand-primary-dark hover:bg-white"
                : "bg-brand-primary text-white hover:bg-brand-primary-dark",
            )}
          >
            {loading ? "Sending…" : submitLabel || "Send message"}
          </button>
          {formStatus && formStatus !== 200 && (
            <p
              className={cn(
                "font-body text-[14px]",
                onDark ? "text-brand-accent" : "text-[#b3261e]",
              )}
            >
              {errorMessage || "That didn’t send. Please try again."}
            </p>
          )}
        </div>
      </form>
    </>
  );
};

export default FormBlock;
