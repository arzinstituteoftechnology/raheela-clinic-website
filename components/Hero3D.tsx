"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/** Soft green 3D hero: floating leaf particles + rotating leaf sphere, mouse parallax. */
export default function Hero3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.set(0, 0, 16);
    scene.add(new THREE.AmbientLight(0xffffff, 1.1));
    const sun = new THREE.DirectionalLight(0xffffff, 2.2);
    sun.position.set(6, 8, 10);
    scene.add(sun);

    // Leaf sprite texture (procedural)
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const ctx = c.getContext("2d")!;
    ctx.translate(64, 64); ctx.rotate(-0.6);
    const g = ctx.createLinearGradient(0, -50, 0, 50);
    g.addColorStop(0, "#4ade80"); g.addColorStop(1, "#15803d");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -52);
    ctx.bezierCurveTo(34, -20, 34, 26, 0, 52);
    ctx.bezierCurveTo(-34, 26, -34, -20, 0, -52);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.65)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(0, 48); ctx.stroke();
    const leafTex = new THREE.CanvasTexture(c);

    // Rotating sphere of leaves
    const sphere = new THREE.Group();
    const leafMat = new THREE.SpriteMaterial({ map: leafTex, transparent: true, opacity: 0.95, depthWrite: false });
    for (let i = 0; i < 260; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 260);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 3.6;
      const sp = new THREE.Sprite(leafMat);
      sp.position.set(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
      const s = 0.55 + Math.random() * 0.5;
      sp.scale.set(s, s, 1);
      sphere.add(sp);
    }
    sphere.position.set(4.6, 0.2, 0);
    scene.add(sphere);
    const core = new THREE.Mesh(new THREE.SphereGeometry(3.1, 48, 32),
      new THREE.MeshStandardMaterial({ color: 0xbbf7d0, roughness: 0.6, transparent: true, opacity: 0.55 }));
    core.position.copy(sphere.position);
    scene.add(core);

    // Floating leaf particles
    const leaves: { sp: THREE.Sprite; speed: number; phase: number }[] = [];
    for (let i = 0; i < 90; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: leafTex, transparent: true, opacity: 0.35 + Math.random() * 0.5, depthWrite: false }));
      sp.position.set((Math.random() - 0.5) * 26, (Math.random() - 0.5) * 14, -4 + Math.random() * 6);
      const s = 0.3 + Math.random() * 0.7;
      sp.scale.set(s, s, 1);
      scene.add(sp);
      leaves.push({ sp, speed: 0.15 + Math.random() * 0.35, phase: Math.random() * Math.PI * 2 });
    }

    let mx = 0, my = 0;
    const onMouse = (e: MouseEvent) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMouse);
    const resize = () => {
      const w = mount.clientWidth, h = mount.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      sphere.position.x = w < 720 ? 0 : 4.6;
      core.position.x = sphere.position.x;
      sphere.position.y = w < 720 ? 2.6 : 0.2;
      core.position.y = sphere.position.y;
    };
    resize();
    window.addEventListener("resize", resize);
    const clock = new THREE.Clock();
    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      sphere.rotation.y = t * 0.18;
      sphere.rotation.x = Math.sin(t * 0.3) * 0.12;
      sphere.position.y += Math.sin(t * 0.9) * 0.0016;
      core.rotation.y = -t * 0.05;
      leaves.forEach((l) => {
        l.sp.position.y += Math.sin(t * l.speed + l.phase) * 0.004 + 0.002;
        l.sp.position.x += Math.cos(t * l.speed * 0.7 + l.phase) * 0.003;
        (l.sp.material as THREE.SpriteMaterial).rotation = Math.sin(t * 0.5 + l.phase) * 0.7;
        if (l.sp.position.y > 8) l.sp.position.y = -8;
      });
      camera.position.x += (mx * 1.4 - camera.position.x) * 0.04;
      camera.position.y += (-my * 0.9 - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };
    animate();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("resize", resize);
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);
  return <div ref={mountRef} className="hero3d" aria-hidden="true" />;
}
