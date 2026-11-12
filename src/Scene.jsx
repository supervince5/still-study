import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export default function Scene({ power, brightness, warmth, rotating, temperature, noise, lux }) {
  const host = useRef(null);
  const sceneRef = useRef(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    const container = host.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
    catch { setError(true); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#101419');
    scene.fog = new THREE.FogExp2('#101419', 0.035);
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(4.8, 4.1, 10.5);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.05, 0);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.minPolarAngle = 0.65;
    controls.maxPolarAngle = 1.4;
    controls.minAzimuthAngle = -0.75;
    controls.maxAzimuthAngle = 0.75;
    const model = new THREE.Group();
    scene.add(model);
    const shell = new THREE.MeshStandardMaterial({ color: '#dfded6', metalness: 0.24, roughness: 0.32 });
    const edge = new THREE.MeshStandardMaterial({ color: '#b7b8ad', metalness: 0.5, roughness: 0.3 });
    const dark = new THREE.MeshStandardMaterial({ color: '#242b28', roughness: 0.48 });
    const led = new THREE.MeshStandardMaterial({ color: '#fff2d2', emissive: '#ffda91', emissiveIntensity: 2 });
    function box(w, h, d, x, y, z, material, radius = 0.05) {
      const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, radius), material);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      model.add(mesh);
      return mesh;
    }
    box(1.66, 1.22, 1.45, 0, 0.69, 0, shell, 0.16);
    box(1.48, 0.075, 1.28, 0, 0.1, 0, dark, 0.03);
    box(1.4, 0.025, 1.16, 0, 1.305, 0, edge, 0.01);
    box(0.38, 2.45, 0.19, 0, 2.03, -0.59, shell, 0.055);
    box(0.59, 0.15, 1.85, 0, 3.25, 0.18, shell, 0.055);
    box(0.44, 0.025, 1.53, 0, 3.166, 0.26, led, 0.012);
    box(1.18, 0.56, 0.04, 0, 0.78, 0.727, dark, 0.055);
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 768;
    screenCanvas.height = 320;
    const texture = new THREE.CanvasTexture(screenCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const screenMaterial = new THREE.MeshBasicMaterial({ map: texture });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.44), screenMaterial);
    screen.position.set(0, 0.78, 0.751);
    model.add(screen);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 11; col++) {
        const hole = new THREE.Mesh(new THREE.CircleGeometry(0.013, 8), dark);
        hole.position.set(-0.3 + col * 0.06, 0.29 + row * 0.048, 0.727);
        model.add(hole);
      }
    }
    const button = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.016, 32), edge);
    button.position.set(0.45, 1.327, 0.3);
    model.add(button);
    const spot = new THREE.SpotLight('#ffdf9a', 12, 14, Math.PI / 3.1, 0.7, 1.3);
    spot.position.set(0, 3.12, 0.32);
    spot.target.position.set(0, 0, 1.6);
    spot.castShadow = true;
    spot.shadow.mapSize.set(2048, 2048);
    spot.shadow.normalBias = 0.025;
    spot.shadow.radius = 4;
    spot.shadow.bias = -0.001;
    model.add(spot, spot.target);
    scene.add(new THREE.HemisphereLight('#91aac7', '#15100d', 0.32));
    const key = new THREE.DirectionalLight('#c3d5ef', 0.65);
    key.position.set(-3, 7, 5);
    key.castShadow = false;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -5; key.shadow.camera.right = 5;
    key.shadow.camera.top = 6; key.shadow.camera.bottom = -5;
    key.shadow.bias = -0.0008;
    key.shadow.normalBias = 0.03;
    key.shadow.radius = 5;
    scene.add(key);
    const rim = new THREE.DirectionalLight('#799dcb', 0.6);
    rim.position.set(3, 4, -4);
    scene.add(rim);
    const woodCanvas = document.createElement('canvas');
    woodCanvas.width = 1024;
    woodCanvas.height = 512;
    const woodContext = woodCanvas.getContext('2d');
    woodContext.fillStyle = '#493328';
    woodContext.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 700; i++) {
      const y = i * 0.733;
      woodContext.strokeStyle = `rgba(${i % 3 === 0 ? '20,10,5' : '150,109,71'},${0.04 + (i % 7) * 0.015})`;
      woodContext.lineWidth = 0.5 + (i % 4) * 0.35;
      woodContext.beginPath();
      for (let x = 0; x <= 1024; x += 16) {
        const wave = y + Math.sin(x * 0.008 + i * 0.35) * 2.8 + Math.sin(x * 0.025 + i) * 0.6;
        if (!x) woodContext.moveTo(x, wave); else woodContext.lineTo(x, wave);
      }
      woodContext.stroke();
    }
    const woodTexture = new THREE.CanvasTexture(woodCanvas);
    woodTexture.colorSpace = THREE.SRGBColorSpace;
    woodTexture.wrapS = woodTexture.wrapT = THREE.RepeatWrapping;
    woodTexture.repeat.set(2, 2);
    woodTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const wood = new THREE.MeshStandardMaterial({ map: woodTexture, roughness: 0.6, metalness: 0.02 });
    const charcoal = new THREE.MeshStandardMaterial({ color: '#151b21', roughness: 0.75 });
    function furniture(w, h, d, x, y, z, material, radius = 0.025) {
      const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, radius), material);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
      return mesh;
    }
    furniture(11, 0.275, 5.8, 0, -0.075, 0.6, wood, 0.06);
    for (const x of [-4.65, 4.65]) for (const z of [-1.65, 2.8]) {
      furniture(0.14, 2.6, 0.14, x, -1.5, z, charcoal);
    }
    const wallMaterial = new THREE.MeshStandardMaterial({ color: '#252b32', roughness: 0.95 });
    furniture(40, 14, 0.2, 0, 3, -4.3, wallMaterial);
    furniture(40, 0.1, 30, 0, -2.85, 4, charcoal);
    const trim = new THREE.MeshStandardMaterial({ color: '#161c24', roughness: 0.7 });
    furniture(40, 0.17, 0.12, 0, -2.65, -4.15, trim);
    const paper = new THREE.MeshStandardMaterial({ color: '#d9c9a5', roughness: 0.95 });
    const cover = new THREE.MeshStandardMaterial({ color: '#404c3c', roughness: 0.9 });
    const notebook = furniture(1.55, 0.12, 2, 2.25, 0.14, 1.1, cover);
    notebook.rotation.y = -0.18;
    const pages = furniture(1.47, 0.06, 1.92, 2.25, 0.22, 1.1, paper, 0.01);
    pages.rotation.y = -0.18;
    const pencil = furniture(0.055, 0.055, 1.4, 2.65, 0.28, 1.1, new THREE.MeshStandardMaterial({ color: '#a58142', roughness: 0.6 }), 0.012);
    pencil.rotation.y = -0.27;
    const ceramic = new THREE.MeshStandardMaterial({ color: '#76746d', roughness: 0.38 });
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.66, 48, 1, true), ceramic);
    mug.position.set(-2.4, 0.4, 0.1);
    mug.castShadow = true; mug.receiveShadow = true;
    scene.add(mug);
    const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.305, 48), new THREE.MeshStandardMaterial({ color: '#100904', roughness: 0.22 }));
    coffee.rotation.x = -Math.PI / 2;
    coffee.position.set(-2.4, 0.67, 0.1);
    scene.add(coffee);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.06, 12, 32), ceramic);
    handle.position.set(-2.76, 0.42, 0.1);
    handle.castShadow = true;
    scene.add(handle);
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = shadowCanvas.height = 128;
    const shadowContext = shadowCanvas.getContext('2d');
    const gradient = shadowContext.createRadialGradient(64, 64, 10, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(45, 48, 37, 0.25)');
    gradient.addColorStop(0.4, 'rgba(45, 48, 37, 0.12)');
    gradient.addColorStop(1, 'rgba(45, 48, 37, 0)');
    shadowContext.fillStyle = gradient;
    shadowContext.fillRect(0, 0, 128, 128);
    const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 3.5), new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0.064;
    ground.receiveShadow = true;
    scene.add(ground);
    sceneRef.current = { led, spot, screenCanvas, texture, model, rotating: true };
    let dragging = false;
    controls.addEventListener('start', () => { dragging = true; });
    controls.addEventListener('end', () => { dragging = false; });
    const observer = new ResizeObserver(() => {
      const { width, height } = container.getBoundingClientRect();
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    });
    observer.observe(container);
    const clock = new THREE.Clock();
    renderer.setAnimationLoop(() => {
      const delta = Math.min(clock.getDelta(), 0.05);
      if (sceneRef.current?.rotating && !dragging) model.rotation.y += delta * 0.18;
      controls.update();
      renderer.render(scene, camera);
    });
    return () => {
      renderer.setAnimationLoop(null);
      observer.disconnect(); controls.dispose();
      scene.traverse(object => {
        object.geometry?.dispose();
        if (object.material) object.material.dispose();
      });
      texture.dispose(); shadowTexture.dispose(); woodTexture.dispose(); renderer.dispose(); renderer.domElement.remove();
      sceneRef.current = null;
    };
  }, []);
  useEffect(() => {
    const state = sceneRef.current;
    if (!state) return;
    const color = new THREE.Color('#ffbd66').lerp(new THREE.Color('#e1edff'), (warmth - 2700) / 3800);
    state.led.emissive.copy(color);
    state.led.color.set(power && brightness > 0 ? '#fff4d8' : '#d9d8cf');
    state.led.emissiveIntensity = power ? brightness / 100 * 3 : 0;
    state.spot.color.copy(color);
    state.spot.intensity = power ? brightness / 100 * 55 : 0;
    state.rotating = rotating;
    const ctx = state.screenCanvas.getContext('2d');
    ctx.fillStyle = '#18221e'; ctx.fillRect(0, 0, 768, 320);
    if (power) {
      ctx.fillStyle = '#aabcae'; ctx.font = '28px sans-serif';
      ctx.fillText('S T I L L', 38, 55);
      ctx.fillStyle = '#dcebd6'; ctx.font = '76px sans-serif';
      ctx.fillText(`${temperature.toFixed(1)}°`, 38, 162);
      ctx.font = '44px sans-serif';
      ctx.fillText(`${lux} lx`, 365, 141);
      ctx.fillText(`${noise} dB`, 365, 206);
      ctx.fillStyle = '#92a68e'; ctx.font = '24px sans-serif';
      ctx.fillText('YOUR SPACE, IN BALANCE', 38, 278);
    }
    state.texture.needsUpdate = true;
    host.current.dataset.power = String(power);
    host.current.dataset.lightIntensity = String(state.spot.intensity);
  }, [power, brightness, warmth, rotating, temperature, noise, lux]);
  return <div ref={host} className="scene" role="img" aria-label={`Interactive rotating study lamp. ${power ? `On at ${brightness}% brightness` : 'Powered off'}. Drag to orbit.`}>{error && <div className="render-error">Your browser could not start the 3D view. Enable hardware acceleration and reload. The controls still work.</div>}</div>;
}
