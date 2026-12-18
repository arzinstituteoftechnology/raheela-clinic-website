"use client";
import { useEffect } from "react";
import { WELCOME_AUDIO } from "@/lib/welcomeAudio";

export default function WelcomeVoice() {
  useEffect(() => {
    let played = false;
    const audio = new Audio(WELCOME_AUDIO);
    audio.preload = "auto";
    const tryPlay = () => {
      if (played) return;
      audio.play().then(() => { played = true; cleanup(); }).catch(() => {});
    };
    const cleanup = () => {
      ["pointerdown","touchstart","click","keydown","wheel","scroll"].forEach(e => window.removeEventListener(e, tryPlay));
    };
    // Try immediately (works if browser allows), else on first interaction
    tryPlay();
    ["pointerdown","touchstart","click","keydown","wheel","scroll"].forEach(e => window.addEventListener(e, tryPlay, { passive: true }));
    return cleanup;
  }, []);
  return null;
}
