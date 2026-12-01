"use client";
export const submitForm = async (formData, setFormStatus, setLoading) => {
  setFormStatus(null);
  setLoading(true);
  const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITEKEY;

  window.grecaptcha.ready(async () => {
    try {
      const token = await window.grecaptcha.execute(SITE_KEY, {
        action: "submit",
      });
      const response = await fetch("/api/mail", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ form: formData, recaptcha_response: token }),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const responseData = await response.json(); // Parse the JSON response

      if (responseData.status && responseData.status === 200) {
        setFormStatus(200);
      } else {
        console.error(
          "Error sending form:",
          responseData.error || "Unknown error",
        );
        setFormStatus(responseData.status || 500);
      }
    } catch (error) {
      console.error("An error occurred:", error.message);
      setFormStatus(500);
    } finally {
      setLoading(false);
    }
  });
};
