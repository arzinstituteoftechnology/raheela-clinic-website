"use client";
import { useEffect } from "react";
export default function ScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".card,.section-title,.section-sub,.stat,.review-card");
    els.forEach((el, i) => { el.classList.add("reveal"); (el as HTMLElement).style.transitionDelay = `${(i % 4) * 0.12}s`; });
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("revealed"); io.unobserve(e.target); } }), { threshold: 0.12 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
