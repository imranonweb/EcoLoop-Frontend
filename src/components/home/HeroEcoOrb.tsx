"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const MATERIAL_NODES = [
  { name: "Plastic", color: 0x34d399, radius: 1.95, speed: 0.55, yAmp: 0.28, phase: 0 },
  { name: "Paper", color: 0xfde68a, radius: 2.15, speed: 0.45, yAmp: 0.24, phase: 1.05 },
  { name: "Glass", color: 0x6ee7b7, radius: 1.85, speed: 0.62, yAmp: 0.32, phase: 2.1 },
  { name: "Metal", color: 0xe2e8f0, radius: 2.25, speed: 0.4, yAmp: 0.22, phase: 3.15 },
  { name: "E-Waste", color: 0x38bdf8, radius: 2.0, speed: 0.52, yAmp: 0.3, phase: 4.2 },
  { name: "Organic", color: 0x86efac, radius: 1.9, speed: 0.48, yAmp: 0.26, phase: 5.25 },
];

export function HeroEcoOrb() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setFallbackMode(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setFallbackMode(true);
      return;
    }

    const width = container.clientWidth || 380;
    const height = container.clientHeight || 380;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.2, 6.2);

    // Lighting — soft emerald studio rim lighting
    const ambientLight = new THREE.AmbientLight(0xdcfce7, 0.85);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0x86efac, 2.2);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x10b981, 3.2, 16);
    rimLight.position.set(-4, -2, 3);
    scene.add(rimLight);

    const accentLight = new THREE.PointLight(0x38bdf8, 1.4, 14);
    accentLight.position.set(3, -3, -2);
    scene.add(accentLight);

    // Root sculpture group (receives damped pointer parallax)
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    // 1. Central Circular-Economy TorusKnot Core
    const knotGeo = new THREE.TorusKnotGeometry(0.92, 0.27, 110, 20, 2, 3);
    const knotMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x064e3b,
      emissiveIntensity: 0.45,
      roughness: 0.24,
      metalness: 0.35,
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    rootGroup.add(knotMesh);
    geometries.push(knotGeo);
    materials.push(knotMat);

    // Subtle glowing wireframe cage around core
    const wireGeo = new THREE.IcosahedronGeometry(1.52, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x86efac,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    rootGroup.add(wireMesh);
    geometries.push(wireGeo);
    materials.push(wireMat);

    // 2. Two counter-rotating glass/mint orbital rings
    const ring1Geo = new THREE.TorusGeometry(1.98, 0.022, 16, 96);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: 0x86efac,
      transparent: true,
      opacity: 0.42,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = Math.PI * 0.36;
    ring1.rotation.y = Math.PI * 0.12;
    rootGroup.add(ring1);
    geometries.push(ring1Geo);
    materials.push(ring1Mat);

    const ring2Geo = new THREE.TorusGeometry(2.26, 0.016, 16, 96);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0xd1fae5,
      transparent: true,
      opacity: 0.26,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = -Math.PI * 0.32;
    ring2.rotation.z = Math.PI * 0.2;
    rootGroup.add(ring2);
    geometries.push(ring2Geo);
    materials.push(ring2Mat);

    // 3. Six orbiting material stream nodes
    const nodeGeo = new THREE.SphereGeometry(0.115, 20, 20);
    geometries.push(nodeGeo);

    const orbitingNodes = MATERIAL_NODES.map((cfg) => {
      const mat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        emissive: cfg.color,
        emissiveIntensity: 0.45,
        roughness: 0.2,
        metalness: 0.25,
      });
      materials.push(mat);
      const mesh = new THREE.Mesh(nodeGeo, mat);
      rootGroup.add(mesh);
      return { mesh, cfg };
    });

    // Smooth pointer parallax state
    const targetRot = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      targetRot.y = THREE.MathUtils.clamp(nx * 0.32, -0.35, 0.35);
      targetRot.x = THREE.MathUtils.clamp(ny * 0.22, -0.25, 0.25);
    };
    const onPointerLeave = () => {
      targetRot.x = 0;
      targetRot.y = 0;
    };

    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave, { passive: true });

    // Pause animation loop when scrolled off-screen or tab hidden
    let isVisible = true;
    let lastTime = performance.now();
    let elapsed = 0;

    const renderFrame = () => {
      if (!isVisible || document.hidden) {
        lastTime = performance.now();
        return;
      }

      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += delta;

      // Smooth damped pointer parallax
      const damp = 1 - Math.exp(-5 * delta);
      rootGroup.rotation.y += (targetRot.y - rootGroup.rotation.y) * damp;
      rootGroup.rotation.x += (targetRot.x - rootGroup.rotation.x) * damp;

      // Procedural sculpture motion
      knotMesh.rotation.x += delta * 0.28;
      knotMesh.rotation.y += delta * 0.42;
      knotMesh.position.y = Math.sin(elapsed * 1.4) * 0.1;

      wireMesh.rotation.y -= delta * 0.16;
      wireMesh.rotation.z += delta * 0.09;

      ring1.rotation.z += delta * 0.22;
      ring2.rotation.z -= delta * 0.17;

      for (const { mesh, cfg } of orbitingNodes) {
        const angle = elapsed * cfg.speed + cfg.phase;
        mesh.position.x = Math.cos(angle) * cfg.radius;
        mesh.position.z = Math.sin(angle) * cfg.radius * 0.72;
        mesh.position.y = Math.sin(angle * 1.5 + cfg.phase) * cfg.yAmp;
      }

      renderer.render(scene, camera);
    };

    renderer.setAnimationLoop(renderFrame);

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const onResize = () => {
      const w = container.clientWidth || 380;
      const h = container.clientHeight || 380;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      renderer.setAnimationLoop(null);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallbackMode) {
    return (
      <div className="relative flex h-full w-full items-center justify-center">
        <div className="relative flex h-56 w-56 items-center justify-center rounded-full border border-[#86EFAC]/30 bg-emerald-500/10">
          <div className="h-36 w-36 rounded-full border border-[#34D399]/40 bg-emerald-400/15 shadow-[0_0_60px_rgba(16,185,129,0.35)]" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="h-full w-full cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D circular recycling loop animation"
      role="img"
    />
  );
}
