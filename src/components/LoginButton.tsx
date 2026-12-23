
"use client";

import { useState } from "react";
import Image from "next/image";
import { CreateRequestToken } from "@/services/auth.services";

export default function LoginButton() {
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    try {
      setLoading(true);

      const response = await CreateRequestToken();

      if (!response.success || !response.request_token) {
        throw new Error("Failed to create TMDB request token");
      }

      const baseURL = window.location.origin;


      const callbackURL = encodeURIComponent(
  `${baseURL}/callback`
);

      const authURL = `https://www.themoviedb.org/authenticate/${response.request_token}?redirect_to=${callbackURL}`;

      window.location.href = authURL;
    } catch (error) {
      console.error("TMDB Login Error:", error);
      alert("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleLogin}
      disabled={loading}
      className="w-full flex items-center justify-center gap-3 py-4 px-6 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-semibold text-lg transition-all duration-300 hover:-translate-y-1"
    >
      <span className="bg-white rounded-lg p-1.5 flex items-center justify-center">
        <Image
          src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_square_2-d537fb228cf3ded904ef09b136fe3fec72548ebc1fea3fbbd1ad9e36364db38b.svg"
          alt="TMDB"
          width={32}
          height={32}
          unoptimized
          className="w-8 h-8 object-contain"
        />
      </span>

      {loading ? "Connecting to TMDB..." : "Continue with TMDB"}
    </button>
  );
}
