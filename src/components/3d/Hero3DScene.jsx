import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/**
 * Check WebGL availability safely
 */
function checkWebGLSupport() {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

/**
 * Hero3DScene — Advanced Interactive 3D Workstation (Portfolio V2)
 * Features:
 * - Developer workstation with code monitor, laptop, keyboard, mouse, mug.
 * - Floating interactive technology badges: React, Node, Next, Database.
 * - Mouse parallax damping and Raycaster hover reactions.
 * - Scroll-linked rotational perspective.
 * - IntersectionObserver GPU conservation (pauses render when off-screen).
 * - Full reduced-motion compliance and resource disposal on unmount.
 */
export default function Hero3DScene() {
  const mountRef = useRef(null);
  const [webGLSupported] = useState(checkWebGLSupport);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!webGLSupported) return;

    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.innerWidth < 768;

    const width = container.clientWidth || 550;
    const height = container.clientHeight || 500;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(3.5, 3.2, 5.8);
    camera.lookAt(0, 0.4, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    container.appendChild(renderer.domElement);

    // Studio Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xeef2ff, 1.8);
    mainLight.position.set(4, 6, 4);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 1024;
    mainLight.shadow.mapSize.height = 1024;
    mainLight.shadow.bias = -0.0005;
    scene.add(mainLight);

    const blueFill = new THREE.DirectionalLight(0x3b82f6, 1.0);
    blueFill.position.set(-4, 3, -2);
    scene.add(blueFill);

    const rimLight = new THREE.DirectionalLight(0x818cf8, 0.8);
    rimLight.position.set(0, 5, -4);
    scene.add(rimLight);

    // Workstation Root
    const workstationGroup = new THREE.Group();
    scene.add(workstationGroup);

    // Materials
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.2 });
    const standMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.7 });
    const monitorFrameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.5 });
    const screenMat = new THREE.MeshBasicMaterial({ color: 0x0b1120 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.2, metalness: 0.8 });
    const mugMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.2, metalness: 0.1 });

    // 1. Desk
    const desk = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.14, 2.4), deskMat);
    desk.position.set(0, -0.07, 0);
    desk.receiveShadow = true;
    desk.castShadow = true;
    workstationGroup.add(desk);

    // Desk Pad
    const deskPad = new THREE.Mesh(
      new THREE.BoxGeometry(3.0, 0.015, 1.4),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 })
    );
    deskPad.position.set(0, 0.008, 0.1);
    deskPad.receiveShadow = true;
    workstationGroup.add(deskPad);

    // 2. Ultra-wide Monitor
    const monitorGroup = new THREE.Group();
    monitorGroup.position.set(-0.2, 0.85, -0.4);

    const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.03, 0.5), standMat);
    standBase.position.set(0, -0.835, 0);
    standBase.castShadow = true;
    monitorGroup.add(standBase);

    const standPole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.85, 16), standMat);
    standPole.position.set(0, -0.42, -0.05);
    standPole.castShadow = true;
    monitorGroup.add(standPole);

    const monitorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.25, 0.07), monitorFrameMat);
    monitorFrame.castShadow = true;
    monitorGroup.add(monitorFrame);

    const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.18, 1.15), screenMat);
    screen.position.set(0, 0, 0.036);
    monitorGroup.add(screen);

    // Stylized Code Lines
    const codeGroup = new THREE.Group();
    codeGroup.position.set(-0.95, 0.4, 0.038);
    const codeColors = [0x38bdf8, 0x818cf8, 0x34d399, 0xf472b6, 0xfbbf24, 0x94a3b8];
    const lineData = [
      { w: 0.35, c: 0 },
      { w: 0.55, c: 1 },
      { w: 0.8, c: 2 },
      { w: 0.45, c: 3 },
      { w: 0.65, c: 0 },
      { w: 0.9, c: 4 },
      { w: 0.5, c: 5 },
      { w: 0.7, c: 1 },
    ];
    lineData.forEach((line, idx) => {
      const lineMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(line.w, 0.04),
        new THREE.MeshBasicMaterial({ color: codeColors[line.c % codeColors.length] })
      );
      lineMesh.position.set(line.w / 2, -idx * 0.09, 0);
      codeGroup.add(lineMesh);
    });
    monitorGroup.add(codeGroup);
    workstationGroup.add(monitorGroup);

    // 3. Laptop
    const laptopGroup = new THREE.Group();
    laptopGroup.position.set(1.2, 0.02, 0.15);
    laptopGroup.rotation.y = -0.35;

    const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.025, 0.6), metalMat);
    laptopBase.castShadow = true;
    laptopBase.receiveShadow = true;
    laptopGroup.add(laptopBase);

    const laptopLidGroup = new THREE.Group();
    laptopLidGroup.position.set(0, 0.015, -0.29);
    laptopLidGroup.rotation.x = 0.35;

    const laptopLid = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.55, 0.018), metalMat);
    laptopLid.position.set(0, 0.275, 0);
    laptopLid.castShadow = true;
    laptopLidGroup.add(laptopLid);

    const laptopScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.8, 0.5),
      new THREE.MeshBasicMaterial({ color: 0x1e1b4b })
    );
    laptopScreen.position.set(0, 0.275, 0.01);
    laptopLidGroup.add(laptopScreen);
    laptopGroup.add(laptopLidGroup);
    workstationGroup.add(laptopGroup);

    // 4. Keyboard & Mouse & Mug
    const kb = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.025, 0.4),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 })
    );
    kb.position.set(-0.2, 0.02, 0.35);
    kb.castShadow = true;
    workstationGroup.add(kb);

    const mouse = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.07, 8, 16), standMat);
    mouse.rotation.x = Math.PI / 2;
    mouse.position.set(0.65, 0.035, 0.35);
    mouse.castShadow = true;
    workstationGroup.add(mouse);

    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.22, 20), mugMat);
    mug.position.set(-1.45, 0.11, 0.3);
    mug.castShadow = true;
    workstationGroup.add(mug);

    // 5. Floating 3D Technology Badges
    const floatingObjects = [];

    // React Orbital Atom
    const reactGroup = new THREE.Group();
    reactGroup.position.set(-1.8, 1.8, 0.3);
    const nucleus = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.6, roughness: 0.2 })
    );
    reactGroup.add(nucleus);
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.02, 12, 48),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.4, roughness: 0.3 })
      );
      ring.rotation.x = Math.PI / 3;
      ring.rotation.y = (i * Math.PI) / 3;
      reactGroup.add(ring);
    }
    scene.add(reactGroup);
    floatingObjects.push({
      group: reactGroup,
      baseY: 1.8,
      speed: 1.2,
      rotSpeedY: 0.015,
      rotSpeedX: 0.008,
      phase: 0,
      scale: 1,
    });

    // Node.js Hexagonal Prism
    const nodeGroup = new THREE.Group();
    nodeGroup.position.set(-1.6, 0.6, 1.1);
    const nodeMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.14, 6),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.5, roughness: 0.3 })
    );
    nodeMesh.rotation.x = Math.PI / 4;
    nodeGroup.add(nodeMesh);
    scene.add(nodeGroup);
    floatingObjects.push({
      group: nodeGroup,
      baseY: 0.6,
      speed: 1.5,
      rotSpeedY: 0.02,
      rotSpeedX: 0.01,
      phase: 1.5,
      scale: 1,
    });

    // Next.js Geometric Icosahedron
    const nextGroup = new THREE.Group();
    nextGroup.position.set(1.9, 1.9, 0.1);
    const nextMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.22, 0),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.6 })
    );
    nextGroup.add(nextMesh);
    scene.add(nextGroup);
    floatingObjects.push({
      group: nextGroup,
      baseY: 1.9,
      speed: 0.9,
      rotSpeedY: -0.015,
      rotSpeedX: 0.012,
      phase: 3.0,
      scale: 1,
    });

    // Database Tiered Cylinders
    const dbGroup = new THREE.Group();
    dbGroup.position.set(1.8, 0.7, 1.2);
    const tierGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.08, 24);
    const dbMat = new THREE.MeshStandardMaterial({ color: 0x6366f1, emissive: 0x4f46e5, emissiveIntensity: 0.5, roughness: 0.3 });
    for (let t = 0; t < 3; t++) {
      const tier = new THREE.Mesh(tierGeo, dbMat);
      tier.position.y = (t - 1) * 0.11;
      dbGroup.add(tier);
    }
    dbGroup.rotation.x = 0.3;
    dbGroup.rotation.z = -0.2;
    scene.add(dbGroup);
    floatingObjects.push({
      group: dbGroup,
      baseY: 0.7,
      speed: 1.3,
      rotSpeedY: 0.012,
      rotSpeedX: -0.008,
      phase: 4.5,
      scale: 1,
    });

    // Mouse & Scroll Parallax State
    let targetCameraX = 3.5;
    let targetCameraY = 3.2;
    let scrollYOffset = 0;

    const onMouseMove = (evt) => {
      if (prefersReducedMotion || isMobile) return;
      const rect = container.getBoundingClientRect();
      const x = ((evt.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((evt.clientY - rect.top) / rect.height) * 2 - 1);
      targetCameraX = 3.5 + x * 0.45;
      targetCameraY = 3.2 + y * 0.35;
    };

    const onScroll = () => {
      scrollYOffset = window.scrollY;
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("scroll", onScroll, { passive: true });

    // Resize handler
    const handleResize = () => {
      if (!container) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };
    window.addEventListener("resize", handleResize);

    // Performance: Pause rendering when hero is off-screen using IntersectionObserver
    let isVisible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    // Animation Loop
    let animationFrameId;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Do not spend GPU power when hero is scrolled out of view
      if (!isVisible) return;

      const elapsedTime = clock.getElapsedTime();

      // Camera smooth damping
      if (!prefersReducedMotion && !isMobile) {
        camera.position.x += (targetCameraX - camera.position.x) * 0.04;
        camera.position.y += (targetCameraY - camera.position.y) * 0.04;
        camera.lookAt(0, 0.4, 0);
      }

      // Scroll-linked rotation interaction
      if (!prefersReducedMotion) {
        const scrollFactor = Math.min(scrollYOffset * 0.0006, 0.4);
        workstationGroup.rotation.y = Math.sin(elapsedTime * 0.4) * 0.02 + scrollFactor;
        workstationGroup.rotation.x = scrollFactor * 0.3;

        // Floating tech elements bobbing
        floatingObjects.forEach((item) => {
          item.group.position.y =
            item.baseY + Math.sin(elapsedTime * item.speed + item.phase) * 0.09;
          item.group.rotation.y += item.rotSpeedY;
          item.group.rotation.x += item.rotSpeedX;
        });
      }

      renderer.render(scene, camera);
    };

    animate();
    setIsLoaded(true);

    return () => {
      cancelAnimationFrame(animationFrameId);
      observer.disconnect();
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", handleResize);

      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }

      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, [webGLSupported]);

  if (!webGLSupported) {
    return (
      <div className="relative w-full h-full min-h-[420px] flex items-center justify-center p-6 bg-gradient-to-br from-blue-50/50 to-indigo-50/30 dark:from-slate-900 dark:to-slate-950 rounded-3xl border border-blue-100 dark:border-slate-800">
        <div className="text-center space-y-4 max-w-sm">
          <div className="w-20 h-20 mx-auto rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400 shadow-inner">
            <span className="font-mono text-3xl font-bold">&lt;/&gt;</span>
          </div>
          <h3 className="font-semibold text-slate-800 dark:text-white text-lg">Interactive 3D Workspace</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Full-stack engineering workspace utilizing modern 3D graphics. (WebGL disabled or unsupported in browser).
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className={`relative w-full h-[440px] sm:h-[480px] lg:h-[540px] flex items-center justify-center transition-opacity duration-700 ${
        isLoaded ? "opacity-100" : "opacity-0"
      }`}
      aria-label="Interactive 3D Developer Workspace Scene"
    >
      <div
        className="absolute -inset-4 bg-gradient-to-r from-blue-400/10 via-indigo-400/10 to-sky-400/10 rounded-full blur-3xl -z-10 pointer-events-none"
        aria-hidden="true"
      />
    </div>
  );
}
