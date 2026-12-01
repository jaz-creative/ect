"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { submitForm } from "@/lib/submitForm";
import Script from "next/script";
import { z } from "zod";

const formSchema = z.object({
  name: z.string().min(1, "Full name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string(),
  message: z.string().min(1, "Message is required"),
  formName: z.string(),
});

const ContactForm = ({ source }) => {
  const [formStatus, setFormStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITEKEY;

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      message: "",
      formName: "Contact",
    },
  });

  const onSubmit = async (formData) => {
    setLoading(true);
    formData.source = source;
    const result = await submitForm(formData, setFormStatus, setLoading);
  };

  return (
    <>
      <Script
        src={`https://www.google.com/recaptcha/api.js?render=${SITE_KEY}`}
      />
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="flex gap-4 lg:gap-4 flex-col">
            <FormField
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <FormItem className="space-y-3">
                  <FormLabel htmlFor="name">Full Name</FormLabel>
                  <FormControl>
                    <Input
                      className="border-2 border-gray-300"
                      {...field}
                      id="name"
                    />
                  </FormControl>
                  {fieldState.error && (
                    <FormMessage>{fieldState.error.message}</FormMessage>
                  )}
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field, fieldState }) => (
                <FormItem className="space-y-3">
                  <FormLabel htmlFor="phone">Phone Number</FormLabel>
                  <FormControl>
                    <Input
                      className="border-2 border-gray-300"
                      {...field}
                      id="phone"
                    />
                  </FormControl>
                  {fieldState.error && (
                    <FormMessage>{fieldState.error.message}</FormMessage>
                  )}
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field, fieldState }) => (
                <FormItem className="space-y-3">
                  <FormLabel htmlFor="email">Email</FormLabel>
                  <FormControl>
                    <Input
                      className="border-2 border-gray-300"
                      {...field}
                      id="email"
                      type="email"
                    />
                  </FormControl>
                  {fieldState.error && (
                    <FormMessage>{fieldState.error.message}</FormMessage>
                  )}
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="message"
              render={({ field, fieldState }) => (
                <FormItem className="space-y-3">
                  <FormLabel htmlFor="message">Message</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      id="message"
                      rows="4"
                      className="border-2 border-gray-300 rounded-3xl"
                    />
                  </FormControl>
                  {fieldState.error && (
                    <FormMessage>{fieldState.error.message}</FormMessage>
                  )}
                </FormItem>
              )}
            />
          </div>

          <Button type="submit" variant="outline-orange" className="mt-4">
            {loading ? "Sending..." : "Send"}
          </Button>

          {formStatus === 200 && (
            <p className="text-left text-teal-600">
              Thank you for your message!
            </p>
          )}
          {formStatus === 500 && (
            <p className="text-left text-red-400">
              There was an error, please refresh and try again.
            </p>
          )}
        </form>
      </Form>
    </>
  );
};

export default ContactForm;
