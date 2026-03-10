import { useRef, useEffect, useMemo } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

// ─── Underwater Distortion Shader ────────────────────────────────────────────
const UnderwaterDistortionShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uTime: { value: 0 },
    uStrength: { value: 0.003 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uStrength;
    varying vec2 vUv;

    void main() {
      vec2 uv = vUv;

      // Layered sine distortion — simulates looking through water
      uv.x += sin(uv.y * 12.0 + uTime * 0.8) * uStrength;
      uv.y += cos(uv.x * 10.0 + uTime * 0.6) * uStrength * 0.7;

      // Secondary high-frequency ripple
      uv.x += sin(uv.y * 30.0 + uTime * 1.5) * uStrength * 0.15;
      uv.y += cos(uv.x * 25.0 + uTime * 1.2) * uStrength * 0.12;

      gl_FragColor = texture2D(tDiffuse, uv);
    }
  `,
};

export default function PostProcessing() {
  const { gl, scene, camera, size } = useThree();
  const composerRef = useRef<EffectComposer | null>(null);
  const distortionRef = useRef<ShaderPass | null>(null);

  const composer = useMemo(() => {
    const c = new EffectComposer(gl);

    const renderPass = new RenderPass(scene, camera);
    c.addPass(renderPass);

    const bloom = new UnrealBloomPass(
      new THREE.Vector2(size.width, size.height),
      0.55,   // strength — subtle glow
      0.8,    // radius
      0.35    // threshold
    );
    c.addPass(bloom);

    const distortion = new ShaderPass(UnderwaterDistortionShader);
    c.addPass(distortion);
    distortionRef.current = distortion;

    const output = new OutputPass();
    c.addPass(output);

    composerRef.current = c;
    return c;
  }, [gl, scene, camera]);

  // Handle resize
  useEffect(() => {
    composer.setSize(size.width, size.height);
    composer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  }, [composer, size]);

  // Cleanup
  useEffect(() => {
    return () => {
      composer.dispose();
    };
  }, [composer]);

  // Render via composer at priority 1 — disables R3F's default render
  useFrame((_, delta) => {
    if (distortionRef.current) {
      distortionRef.current.uniforms.uTime.value += delta;
    }
    composer.render(delta);
  }, 1);

  return null;
}
