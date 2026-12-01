"use client";

import { useState, useEffect } from "react";

export function useGeoLocation() {
  const [countryCode, setCountryCode] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const detectLocation = async () => {
      try {
        const response = await fetch("https://ipapi.co/json/");
        if (!response.ok) {
          throw new Error("Failed to fetch location data");
        }
        const data = await response.json();
        setCountryCode(data.country_code);

        return;
      } catch (err) {
        setError(err.message);
        setCountryCode(null);
      } finally {
        setIsLoading(false);
      }
    };

    detectLocation();
  }, []);

  const allowedCountries = ["AU", "CA", "DE", "HK", "NZ", "SG", "CH", "GB"];
  const isFromAllowedCountry = allowedCountries.includes(countryCode);

  return {
    countryCode,
    isFromAU: countryCode === "AU",
    isFromAllowedCountry,
    isLoading,
    error,
  };
}
