"use client";
import { useEffect } from "react";
import { SHOP_AUDIO } from "@/lib/shopVoice";

// Plays once per visit when the medicine shop or courses page opens.
// Browsers block autoplay with sound, so if the immediate attempt fails
// it plays on the visitor's first interaction (tap/click/scroll/key).
export default function ShopVoice() {
  useEffect(() => {
    let played = false;
    const audio = new Audio(SHOP_AUDIO);
    audio.preload = "auto";
    const tryPlay = () => {
      if (played) return;
      audio.play().then(() => { played = true; cleanup(); }).catch(() => {});
    };
    const cleanup = () => {
      ["pointerdown","touchstart","click","keydown","wheel","scroll"].forEach(e => window.removeEventListener(e, tryPlay));
    };
    tryPlay();
    ["pointerdown","touchstart","click","keydown","wheel","scroll"].forEach(e => window.addEventListener(e, tryPlay, { passive: true }));
    return cleanup;
  }, []);
  return null;
}
