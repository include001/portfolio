import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from 'framer-motion';

/**
 * Lightweight Three.js hero backdrop featuring a floating wireframe geometric
 * assembly, secondary floating shards at varied depths, and a subtle particle
 * field that responds smoothly to both pointer movement and page scroll.
 */
export default function HeroCanvas() {
  const containerRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || shouldReduceMotion) return;

    let renderer;
    let animationFrameId;
    let scene;
    let camera;

    try {
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;
      const isMobile = width < 768;

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
      camera.position.z = isMobile ? 9.5 : 7.5;

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isMobile,
        powerPreference: 'high-performance',
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
      container.appendChild(renderer.domElement);

      // Primary geometric assembly
      const group = new THREE.Group();
      const baseX = isMobile ? 0 : 2.1;
      const baseY = isMobile ? 1.1 : 0.15;
      group.position.set(baseX, baseY, 0);
      scene.add(group);

      // Core wireframe icosahedron
      const icoGeo = new THREE.IcosahedronGeometry(isMobile ? 1.35 : 1.75, 1);
      const icoWire = new THREE.WireframeGeometry(icoGeo);
      const icoMat = new THREE.LineBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.24,
      });
      const icoMesh = new THREE.LineSegments(icoWire, icoMat);
      group.add(icoMesh);

      // Inner octahedron accent
      const innerGeo = new THREE.OctahedronGeometry(isMobile ? 0.72 : 0.92, 0);
      const innerWire = new THREE.WireframeGeometry(innerGeo);
      const innerMat = new THREE.LineBasicMaterial({
        color: 0x8b5cf6,
        transparent: true,
        opacity: 0.35,
      });
      const innerMesh = new THREE.LineSegments(innerWire, innerMat);
      group.add(innerMesh);

      // Orbital ring
      const ringGeo = new THREE.TorusGeometry(isMobile ? 1.85 : 2.45, 0.012, 8, 96);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x3b82f6,
        transparent: true,
        opacity: 0.28,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2.7;
      ringMesh.rotation.y = Math.PI / 6;
      group.add(ringMesh);

      // Secondary floating geometric shards for multi-depth 3D parallax (desktop only)
      const shardGeo = new THREE.OctahedronGeometry(0.28, 0);
      const shardWire = new THREE.WireframeGeometry(shardGeo);
      const shardMat = new THREE.LineBasicMaterial({
        color: 0x60a5fa,
        transparent: true,
        opacity: 0.22,
      });
      const shardA = new THREE.LineSegments(shardWire, shardMat);
      shardA.position.set(-3.4, 1.8, -1.5);
      const shardB = new THREE.LineSegments(shardWire, shardMat);
      shardB.position.set(-1.6, -2.1, -0.8);
      if (!isMobile) {
        scene.add(shardA);
        scene.add(shardB);
      }

      // Subtle particle field
      const particleCount = isMobile ? 65 : 140;
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 16;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
      }
      const particlesGeo = new THREE.BufferGeometry();
      particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const particlesMat = new THREE.PointsMaterial({
        color: 0x93c5fd,
        size: isMobile ? 0.04 : 0.035,
        transparent: true,
        opacity: 0.45,
      });
      const particles = new THREE.Points(particlesGeo, particlesMat);
      scene.add(particles);

      const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
      const scrollState = { progress: 0, smooth: 0 };

      const handlePointerMove = (e) => {
        if (window.innerWidth < 768) return;
        pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 0.6;
        pointer.targetY = (e.clientY / window.innerHeight - 0.5) * 0.4;
      };
      window.addEventListener('pointermove', handlePointerMove, { passive: true });

      const handleScroll = () => {
        const vh = Math.max(window.innerHeight || 800, 1);
        scrollState.progress = Math.min(Math.max(window.scrollY / vh, 0), 1.4);
      };
      handleScroll();
      window.addEventListener('scroll', handleScroll, { passive: true });

      const handleResize = () => {
        if (!container || !renderer || !camera) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        const mobile = w < 768;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        group.position.x = mobile ? 0 : 2.1;
      };
      window.addEventListener('resize', handleResize);

      const clock = new THREE.Clock();
      const animate = () => {
        animationFrameId = requestAnimationFrame(animate);
        const elapsed = clock.getElapsedTime();

        pointer.x += (pointer.targetX - pointer.x) * 0.04;
        pointer.y += (pointer.targetY - pointer.y) * 0.04;
        scrollState.smooth += (scrollState.progress - scrollState.smooth) * 0.06;

        const mobile = window.innerWidth < 768;
        const baseCamZ = mobile ? 9.5 : 7.5;
        camera.position.z = baseCamZ + scrollState.smooth * (mobile ? 1.1 : 2.1);

        icoMesh.rotation.y = elapsed * 0.14 + pointer.x + scrollState.smooth * 0.95;
        icoMesh.rotation.x = elapsed * 0.09 + pointer.y + scrollState.smooth * 0.45;

        innerMesh.rotation.y = -elapsed * 0.22 + pointer.x * 0.5 - scrollState.smooth * 1.2;
        innerMesh.rotation.z = elapsed * 0.12;

        ringMesh.rotation.z = elapsed * 0.08 + scrollState.smooth * 0.7;
        group.position.y =
          (mobile ? 1.1 : 0.15) +
          Math.sin(elapsed * 0.9) * 0.14 +
          scrollState.smooth * (mobile ? 0.5 : 0.9);
        group.position.z = -scrollState.smooth * 1.2;

        if (!mobile) {
          shardA.rotation.x = elapsed * 0.3;
          shardA.rotation.y = elapsed * 0.24;
          shardA.position.y = 1.8 + Math.sin(elapsed * 0.8) * 0.22 + scrollState.smooth * 1.4;

          shardB.rotation.x = -elapsed * 0.26;
          shardB.rotation.z = elapsed * 0.2;
          shardB.position.y = -2.1 + Math.cos(elapsed * 0.7) * 0.18 + scrollState.smooth * 1.8;
        }

        particles.rotation.y = elapsed * 0.02 + pointer.x * 0.15 + scrollState.smooth * 0.2;
        particles.rotation.x = pointer.y * 0.1;

        renderer.render(scene, camera);
      };
      animate();

      return () => {
        cancelAnimationFrame(animationFrameId);
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('scroll', handleScroll);
        window.removeEventListener('resize', handleResize);
        icoGeo.dispose();
        icoWire.dispose();
        icoMat.dispose();
        innerGeo.dispose();
        innerWire.dispose();
        innerMat.dispose();
        ringGeo.dispose();
        ringMat.dispose();
        shardGeo.dispose();
        shardWire.dispose();
        shardMat.dispose();
        particlesGeo.dispose();
        particlesMat.dispose();
        if (renderer) {
          renderer.dispose();
          if (renderer.domElement && renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
        }
      };
    } catch {
      queueMicrotask(() => setWebglFailed(true));
    }
  }, [shouldReduceMotion]);

  if (shouldReduceMotion || webglFailed) {
    return (
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute right-[10%] top-1/2 h-64 w-64 -translate-y-1/2 rounded-full border border-sky-400/20 bg-gradient-to-tr from-blue-500/10 to-violet-500/10 blur-xl" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-90"
      aria-hidden="true"
    />
  );
}
