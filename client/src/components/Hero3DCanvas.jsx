import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { Rocket, Layers, Clock } from 'lucide-react';
import ElqyraLogo from './ElqyraLogo';

function createRoundedRectShape(width, height, radius) {
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);

  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

function createQuadrantArcShape(outerRadius, innerRadius, startAngle, endAngle) {
  const shape = new THREE.Shape();
  const x1 = Math.cos(startAngle) * innerRadius;
  const y1 = Math.sin(startAngle) * innerRadius;
  shape.moveTo(x1, y1);
  shape.lineTo(Math.cos(startAngle) * outerRadius, Math.sin(startAngle) * outerRadius);
  shape.absarc(0, 0, outerRadius, startAngle, endAngle, false);
  shape.lineTo(Math.cos(endAngle) * innerRadius, Math.sin(endAngle) * innerRadius);
  shape.absarc(0, 0, innerRadius, endAngle, startAngle, true);
  shape.closePath();
  return shape;
}

function createCircleShape(radius) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, radius, 0, Math.PI * 2, false);
  return shape;
}

function createEllipseShape(rx, ry) {
  const shape = new THREE.Shape();
  shape.absellipse(0, 0, rx, ry, 0, Math.PI * 2, false, 0);
  return shape;
}

function createTriangleShape(size) {
  const shape = new THREE.Shape();
  shape.moveTo(0, size * 0.62);
  shape.lineTo(size * 0.56, -size * 0.42);
  shape.lineTo(-size * 0.56, -size * 0.42);
  shape.closePath();
  return shape;
}

function createCoreGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0, 200, 158, 0.55)');
  grad.addColorStop(0.35, 'rgba(0, 139, 116, 0.24)');
  grad.addColorStop(0.68, 'rgba(224, 242, 254, 0.22)');
  grad.addColorStop(1, 'rgba(247, 250, 250, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function buildElqyraEmblemGroup(geometries, materials) {
  const group = new THREE.Group();
  const scale = 0.0235;
  const toX = (svgX) => (svgX - 31.5) * scale;
  const toY = (svgY) => (32 - svgY) * scale;

  const topRibbon = new THREE.Shape();
  topRibbon.moveTo(toX(15), toY(21));
  topRibbon.bezierCurveTo(toX(18), toY(11), toX(31), toY(8), toX(49), toY(12));
  topRibbon.bezierCurveTo(toX(52), toY(12.7), toX(52.5), toY(16.5), toX(49), toY(18.2));
  topRibbon.bezierCurveTo(toX(38), toY(23.2), toX(26), toY(19.5), toX(19.5), toY(26));
  topRibbon.bezierCurveTo(toX(16.8), toY(28.7), toX(13.8), toY(24.8), toX(15), toY(21));

  const midRibbon = new THREE.Shape();
  midRibbon.moveTo(toX(11), toY(33.5));
  midRibbon.bezierCurveTo(toX(13.5), toY(25.5), toX(27), toY(24.5), toX(42.5), toY(29.5));
  midRibbon.bezierCurveTo(toX(45.2), toY(30.4), toX(45), toY(34.4), toX(41.8), toY(35.6));
  midRibbon.bezierCurveTo(toX(31.5), toY(39.4), toX(21.5), toY(36.2), toX(15.2), toY(40.5));
  midRibbon.bezierCurveTo(toX(12.5), toY(42.3), toX(9.8), toY(37.5), toX(11), toY(33.5));

  const botRibbon = new THREE.Shape();
  botRibbon.moveTo(toX(15.5), toY(47.5));
  botRibbon.bezierCurveTo(toX(19.5), toY(41.2), toX(31.5), toY(41.5), toX(49.5), toY(45.2));
  botRibbon.bezierCurveTo(toX(52.6), toY(45.8), toX(52.8), toY(50.2), toX(49.2), toY(51.8));
  botRibbon.bezierCurveTo(toX(36.5), toY(57.5), toX(22.5), toY(55.8), toX(15.5), toY(47.5));

  const extrudeOpts = {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.026,
    bevelSegments: 5,
    curveSegments: 32
  };

  const emblemMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.18,
    metalness: 0.14,
    clearcoat: 0.95,
    clearcoatRoughness: 0.12
  });
  materials.push(emblemMat);

  const cSpine = new THREE.Color('#032E26');
  const cMid = new THREE.Color('#008B74');
  const cTip = new THREE.Color('#00C89E');
  const tempColor = new THREE.Color();

  [topRibbon, midRibbon, botRibbon].forEach((ribbon) => {
    const geo = new THREE.ExtrudeGeometry(ribbon, extrudeOpts);
    geo.translate(0, 0, -extrudeOpts.depth / 2);
    geo.computeBoundingBox();

    const posAttr = geo.attributes.position;
    const minX = geo.boundingBox.min.x;
    const maxX = geo.boundingBox.max.x;
    const spanX = Math.max(maxX - minX, 0.0001);
    const colors = new Float32Array(posAttr.count * 3);

    for (let i = 0; i < posAttr.count; i += 1) {
      const t = THREE.MathUtils.clamp((posAttr.getX(i) - minX) / spanX, 0, 1);
      if (t < 0.5) {
        tempColor.lerpColors(cSpine, cMid, t * 2);
      } else {
        tempColor.lerpColors(cMid, cTip, (t - 0.5) * 2);
      }
      colors[i * 3] = tempColor.r;
      colors[i * 3 + 1] = tempColor.g;
      colors[i * 3 + 2] = tempColor.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometries.push(geo);
    group.add(new THREE.Mesh(geo, emblemMat));
  });

  return group;
}

export default function Hero3DCanvas() {
  const containerRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    let frameId = null;
    let resizeObserver = null;
    let intersectionObserver = null;
    let isInView = true;
    let isTabVisible = typeof document !== 'undefined' ? !document.hidden : true;

    const geometries = [];
    const materials = [];
    const textures = [];

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch {
      setWebglFailed(true);
      return undefined;
    }

    if (!renderer || !renderer.getContext()) {
      setWebglFailed(true);
      return undefined;
    }

    const initialWidth = container.clientWidth || 460;
    const initialHeight = container.clientHeight || 440;
    const maxDpr = initialWidth < 640 ? 1.25 : 1.5;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    const width = initialWidth;
    const height = initialHeight;
    renderer.setSize(width, height);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0.25, 0.16, width < 480 ? 7.6 : 6.2);
    camera.lookAt(0, 0, 0);

    // Pure Light-Mode Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.55);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(4.5, 6, 5.5);
    scene.add(keyLight);

    const skyFillLight = new THREE.DirectionalLight(0xe0f2fe, 1.25);
    skyFillLight.position.set(-5, 3, 4);
    scene.add(skyFillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.35);
    rimLight.position.set(0, 3, -5);
    scene.add(rimLight);

    const amberWarmLight = new THREE.DirectionalLight(0xfef3c7, 0.7);
    amberWarmLight.position.set(4, -3, 3);
    scene.add(amberWarmLight);

    const coreLight = new THREE.PointLight(0x00c89e, 1.1, 6);
    coreLight.position.set(0, 0, 0.45);
    scene.add(coreLight);

    // Root Architectural Sculpture Pivot
    const sculptureRoot = new THREE.Group();
    sculptureRoot.rotation.set(0.1, -0.24, 0);
    scene.add(sculptureRoot);

    // =========================================================================
    // 1. CENTRAL ROTATING 3D ELQYRA EMBLEM & CORE RADIAL GLOW
    // =========================================================================
    const elqyraEmblem = buildElqyraEmblemGroup(geometries, materials);
    elqyraEmblem.position.set(0, 0, 0.16);
    sculptureRoot.add(elqyraEmblem);

    const glowTexture = createCoreGlowTexture();
    textures.push(glowTexture);
    const glowSpriteMat = new THREE.SpriteMaterial({
      map: glowTexture,
      transparent: true,
      opacity: 0.9,
      depthWrite: false
    });
    materials.push(glowSpriteMat);
    const coreGlowSprite = new THREE.Sprite(glowSpriteMat);
    coreGlowSprite.position.set(0, 0, -0.05);
    coreGlowSprite.scale.set(2.4, 2.4, 1);
    sculptureRoot.add(coreGlowSprite);

    // =========================================================================
    // 2. MODULAR OVERLAPPING FROSTED-GLASS GEOMETRY (8+ EXPLODABLE LAYERS)
    // =========================================================================
    const whiteFrostedMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8fcfc,
      transparent: true,
      opacity: 0.66,
      transmission: 0.42,
      thickness: 0.35,
      ior: 1.42,
      roughness: 0.24,
      metalness: 0.02,
      clearcoat: 0.85,
      clearcoatRoughness: 0.16
    });

    const mintFrostedMat = new THREE.MeshPhysicalMaterial({
      color: 0xeff9f7,
      transparent: true,
      opacity: 0.62,
      transmission: 0.45,
      thickness: 0.32,
      ior: 1.42,
      roughness: 0.28,
      metalness: 0.02,
      clearcoat: 0.85,
      clearcoatRoughness: 0.18
    });

    const blueGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.68,
      transmission: 0.4,
      thickness: 0.28,
      ior: 1.42,
      roughness: 0.2,
      metalness: 0.03,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14
    });

    const amberGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xfef3c7,
      transparent: true,
      opacity: 0.72,
      transmission: 0.35,
      thickness: 0.26,
      ior: 1.42,
      roughness: 0.18,
      metalness: 0.04,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12
    });

    const whiteEdgeMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.85
    });

    const mintEdgeMat = new THREE.LineBasicMaterial({
      color: 0x008b74,
      transparent: true,
      opacity: 0.32
    });

    const blueEdgeMat = new THREE.LineBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.55
    });

    const amberEdgeMat = new THREE.LineBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.42
    });

    materials.push(
      whiteFrostedMat,
      mintFrostedMat,
      blueGlassMat,
      amberGlassMat,
      whiteEdgeMat,
      mintEdgeMat,
      blueEdgeMat,
      amberEdgeMat
    );

    const glassLayers = [];

    function addGlassSlab({
      shape,
      depth,
      bevel,
      material,
      edgeMat,
      basePos,
      explodeOffset,
      sharedGeo,
      sharedEdgesGeo
    }) {
      const geo =
        sharedGeo ||
        (() => {
          const built = new THREE.ExtrudeGeometry(shape, {
            depth,
            bevelEnabled: true,
            bevelThickness: bevel,
            bevelSize: bevel,
            bevelSegments: 3,
            curveSegments: 32
          });
          built.translate(0, 0, -depth / 2);
          geometries.push(built);
          return built;
        })();

      const edgesGeo =
        sharedEdgesGeo ||
        (() => {
          const builtEdges = new THREE.EdgesGeometry(geo, 20);
          geometries.push(builtEdges);
          return builtEdges;
        })();

      const slabGroup = new THREE.Group();
      slabGroup.add(new THREE.Mesh(geo, material));
      slabGroup.add(new THREE.LineSegments(edgesGeo, edgeMat));
      slabGroup.position.set(basePos[0], basePos[1], basePos[2]);

      sculptureRoot.add(slabGroup);
      glassLayers.push({
        object: slabGroup,
        basePos: new THREE.Vector3(...basePos),
        explodeOffset: new THREE.Vector3(...explodeOffset)
      });
      return { group: slabGroup, geo, edgesGeo };
    }

    // 1. Center Core Primary Square Frame
    addGlassSlab({
      shape: createRoundedRectShape(2.1, 2.1, 0.24),
      depth: 0.08,
      bevel: 0.02,
      material: whiteFrostedMat,
      edgeMat: whiteEdgeMat,
      basePos: [0, 0, -0.34],
      explodeOffset: [0, 0, -0.68]
    });

    // 2. Nested Inner Frosted Square Plate
    addGlassSlab({
      shape: createRoundedRectShape(1.42, 1.42, 0.18),
      depth: 0.06,
      bevel: 0.016,
      material: mintFrostedMat,
      edgeMat: mintEdgeMat,
      basePos: [0, 0, -0.16],
      explodeOffset: [0, 0, -0.32]
    });

    // 3. Top-Left Quadrant Arc Plate + Emerald Directional Arc
    const { group: topLeftQuad } = addGlassSlab({
      shape: createQuadrantArcShape(1.52, 0.72, Math.PI * 0.52, Math.PI * 0.98),
      depth: 0.055,
      bevel: 0.015,
      material: mintFrostedMat,
      edgeMat: whiteEdgeMat,
      basePos: [-0.14, 0.14, -0.02],
      explodeOffset: [-0.48, 0.44, 0.24]
    });

    const emeraldArcMat = new THREE.MeshStandardMaterial({
      color: 0x008b74,
      roughness: 0.28,
      metalness: 0.25
    });
    materials.push(emeraldArcMat);

    const sharedArcGeo = new THREE.TorusGeometry(1.63, 0.014, 12, 48, Math.PI * 0.36);
    geometries.push(sharedArcGeo);
    const tlArcMesh = new THREE.Mesh(sharedArcGeo, emeraldArcMat);
    tlArcMesh.rotation.z = Math.PI * 0.57;
    topLeftQuad.add(tlArcMesh);

    // 4. Bottom-Right Quadrant Arc Plate + Emerald Directional Arc (shares arc geometry)
    const { group: bottomRightQuad } = addGlassSlab({
      shape: createQuadrantArcShape(1.52, 0.72, -Math.PI * 0.48, -Math.PI * 0.02),
      depth: 0.055,
      bevel: 0.015,
      material: mintFrostedMat,
      edgeMat: whiteEdgeMat,
      basePos: [0.14, -0.14, -0.02],
      explodeOffset: [0.48, -0.44, 0.24]
    });

    const brArcMesh = new THREE.Mesh(sharedArcGeo, emeraldArcMat);
    brArcMesh.rotation.z = -Math.PI * 0.43;
    bottomRightQuad.add(brArcMesh);

    // 5. Upper-Right Cool Blue Glass Tab (#E0F2FE)
    const { geo: sharedBlueTabGeo, edgesGeo: sharedBlueTabEdges } = addGlassSlab({
      shape: createRoundedRectShape(0.86, 0.54, 0.12),
      depth: 0.055,
      bevel: 0.014,
      material: blueGlassMat,
      edgeMat: blueEdgeMat,
      basePos: [1.05, 0.92, 0.18],
      explodeOffset: [0.54, 0.46, 0.52]
    });

    // 6. Lower-Left Cool Blue Glass Tab (#E0F2FE) - reuses tab geometry & edges
    addGlassSlab({
      material: blueGlassMat,
      edgeMat: blueEdgeMat,
      basePos: [-1.05, -0.9, 0.16],
      explodeOffset: [-0.54, -0.46, 0.48],
      sharedGeo: sharedBlueTabGeo,
      sharedEdgesGeo: sharedBlueTabEdges
    });

    // 7. Mid-Right Warm Champagne-Amber Prismatic Triangle (#FEF3C7)
    addGlassSlab({
      shape: createTriangleShape(0.62),
      depth: 0.05,
      bevel: 0.014,
      material: amberGlassMat,
      edgeMat: amberEdgeMat,
      basePos: [1.28, -0.04, 0.28],
      explodeOffset: [0.64, 0.04, 0.68]
    });

    // 8. Lower-Center Warm Champagne-Amber Elliptical Lens (#FEF3C7)
    addGlassSlab({
      shape: createEllipseShape(0.46, 0.23),
      depth: 0.045,
      bevel: 0.014,
      material: amberGlassMat,
      edgeMat: amberEdgeMat,
      basePos: [0.02, -1.16, 0.26],
      explodeOffset: [0.02, -0.52, 0.64]
    });

    // 9. Upper-Center-Right Circular Optical Lens Disc
    addGlassSlab({
      shape: createCircleShape(0.42),
      depth: 0.045,
      bevel: 0.015,
      material: whiteFrostedMat,
      edgeMat: whiteEdgeMat,
      basePos: [0.52, 0.58, 0.34],
      explodeOffset: [0.28, 0.32, 0.82]
    });

    // =========================================================================
    // 3. RADIATING CIRCUIT TRACES & TRAVELING LIGHT PULSES
    // =========================================================================
    const traceGroup = new THREE.Group();
    sculptureRoot.add(traceGroup);

    const traceMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x00c89e,
      emissiveIntensity: 0.38,
      roughness: 0.25
    });
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0x00c89e,
      emissive: 0x00dca8,
      emissiveIntensity: 0.9,
      roughness: 0.2
    });
    const pulseMat = new THREE.MeshBasicMaterial({
      color: 0xffffff
    });
    materials.push(traceMat, nodeMat, pulseMat);

    const nodeGeo = new THREE.SphereGeometry(0.036, 16, 16);
    const pulseGeo = new THREE.SphereGeometry(0.028, 12, 12);
    geometries.push(nodeGeo, pulseGeo);

    const traceDefinitions = [
      [
        new THREE.Vector3(0.18, 0.18, 0.12),
        new THREE.Vector3(0.55, 0.45, 0.26),
        new THREE.Vector3(1.06, 0.88, 0.22)
      ],
      [
        new THREE.Vector3(-0.18, 0.22, 0.12),
        new THREE.Vector3(-0.62, 0.56, 0.18),
        new THREE.Vector3(-1.12, 0.94, 0.08)
      ],
      [
        new THREE.Vector3(0.24, 0.0, 0.14),
        new THREE.Vector3(0.75, -0.06, 0.24),
        new THREE.Vector3(1.24, -0.04, 0.32)
      ],
      [
        new THREE.Vector3(-0.22, -0.18, 0.12),
        new THREE.Vector3(-0.66, -0.54, 0.18),
        new THREE.Vector3(-1.05, -0.88, 0.2)
      ],
      [
        new THREE.Vector3(0.02, -0.24, 0.14),
        new THREE.Vector3(0.04, -0.72, 0.22),
        new THREE.Vector3(0.02, -1.14, 0.3)
      ],
      [
        new THREE.Vector3(0.16, -0.2, 0.14),
        new THREE.Vector3(0.62, -0.54, 0.16),
        new THREE.Vector3(1.02, -0.86, 0.08)
      ]
    ];

    const animatedTraces = traceDefinitions.map((pts, idx) => {
      const curve = new THREE.CatmullRomCurve3(pts);
      const tubeGeo = new THREE.TubeGeometry(curve, 28, 0.011, 8, false);
      geometries.push(tubeGeo);
      traceGroup.add(new THREE.Mesh(tubeGeo, traceMat));

      const endPoint = pts[pts.length - 1];
      const terminalNode = new THREE.Mesh(nodeGeo, nodeMat);
      terminalNode.position.copy(endPoint);
      traceGroup.add(terminalNode);

      const pulseMesh = new THREE.Mesh(pulseGeo, pulseMat);
      traceGroup.add(pulseMesh);

      return {
        curve,
        pulseMesh,
        speed: 0.32 + idx * 0.04,
        phase: idx * 0.17
      };
    });

    // =========================================================================
    // 4. INTERACTION: DRAG TO INSPECT (360° YAW) + POINTER PARALLAX
    // =========================================================================
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragYaw = 0;
    let targetDragYaw = 0;
    let dragPitch = 0;
    let targetDragPitch = 0;

    let parallaxX = 0;
    let parallaxY = 0;
    let targetParallaxX = 0;
    let targetParallaxY = 0;

    const tempTargetPos = new THREE.Vector3();

    function handlePointerDown(event) {
      isDragging = true;
      dragStartX = event.clientX;
      dragStartY = event.clientY;
      container.setPointerCapture?.(event.pointerId);
    }

    function handlePointerMove(event) {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      if (isDragging) {
        const dx = event.clientX - dragStartX;
        const dy = event.clientY - dragStartY;
        dragStartX = event.clientX;
        dragStartY = event.clientY;
        targetDragYaw += dx * 0.011;
        targetDragPitch = THREE.MathUtils.clamp(targetDragPitch + dy * 0.006, -0.45, 0.45);
      } else if (event.pointerType !== 'touch' && !prefersReducedMotion) {
        const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
        targetParallaxY = nx * 0.18;
        targetParallaxX = ny * 0.12;
      }
    }

    function handlePointerUp(event) {
      isDragging = false;
      if (container.hasPointerCapture?.(event.pointerId)) {
        container.releasePointerCapture(event.pointerId);
      }
    }

    function handlePointerLeave() {
      isDragging = false;
      targetParallaxX = 0;
      targetParallaxY = 0;
    }

    container.addEventListener('pointerdown', handlePointerDown);
    container.addEventListener('pointermove', handlePointerMove);
    container.addEventListener('pointerup', handlePointerUp);
    container.addEventListener('pointercancel', handlePointerUp);
    container.addEventListener('pointerleave', handlePointerLeave);

    resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          const nextMaxDpr = w < 640 ? 1.25 : 1.5;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, nextMaxDpr));
          camera.position.z = w < 480 ? 7.6 : 6.2;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
          renderer.render(scene, camera);
        }
      }
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();

    function stopLoop() {
      if (frameId !== null) {
        cancelAnimationFrame(frameId);
        frameId = null;
      }
    }

    function animate() {
      if (!isInView || !isTabVisible) {
        frameId = null;
        return;
      }

      frameId = requestAnimationFrame(animate);
      clock.getDelta();
      const elapsed = clock.elapsedTime;

      // Smoothly damp drag rotation back into automatic 3D sweep after pointer release
      if (!isDragging) {
        targetDragYaw *= 0.96;
        targetDragPitch *= 0.96;
      }

      dragYaw += (targetDragYaw - dragYaw) * 0.1;
      dragPitch += (targetDragPitch - dragPitch) * 0.1;
      parallaxX += (targetParallaxX - parallaxX) * 0.07;
      parallaxY += (targetParallaxY - parallaxY) * 0.07;

      const explodeProgress = prefersReducedMotion
        ? 0
        : Math.pow(Math.sin(elapsed * 0.42), 2);

      glassLayers.forEach((layer) => {
        tempTargetPos.copy(layer.basePos).add(layer.explodeOffset);
        layer.object.position.lerpVectors(layer.basePos, tempTargetPos, explodeProgress);
      });

      if (!prefersReducedMotion) {
        // Action 1: Continuous 360-degree Y-axis rotation of central ELQYRA emblem + counter-rotating outer emerald arcs
        elqyraEmblem.rotation.y = elapsed * 0.9;
        elqyraEmblem.position.y = Math.sin(elapsed * 1.45) * 0.065;

        tlArcMesh.rotation.z = Math.PI * 0.57 - elapsed * 0.35;
        brArcMesh.rotation.z = -Math.PI * 0.43 - elapsed * 0.35;

        // Action 3: Automatic Interactive View 3D angle sweep + pointer parallax & drag blend
        const autoYaw = Math.sin(elapsed * 0.34) * 0.32;
        const autoPitch = Math.cos(elapsed * 0.26) * 0.14;
        sculptureRoot.rotation.y = -0.24 + autoYaw + parallaxY + dragYaw;
        sculptureRoot.rotation.x = 0.08 + autoPitch + parallaxX + dragPitch;

        coreGlowSprite.material.opacity = 0.78 + Math.sin(elapsed * 1.8) * 0.12;
        coreLight.intensity = 1.05 + Math.sin(elapsed * 1.8) * 0.2;

        animatedTraces.forEach((trace) => {
          const t = (elapsed * trace.speed + trace.phase) % 1;
          trace.pulseMesh.position.copy(trace.curve.getPointAt(t));
        });
      } else {
        sculptureRoot.rotation.y = -0.24 + parallaxY + dragYaw;
        sculptureRoot.rotation.x = 0.1 + parallaxX + dragPitch;
      }

      renderer.render(scene, camera);
    }

    function startLoop() {
      if (frameId === null && isInView && isTabVisible) {
        clock.getDelta();
        frameId = requestAnimationFrame(animate);
      }
    }

    function handleVisibilityChange() {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            isInView = entry.isIntersecting;
            if (isInView) {
              startLoop();
            } else {
              stopLoop();
            }
          }
        },
        { threshold: 0.05 }
      );
      intersectionObserver.observe(container);
    }

    renderer.render(scene, camera);
    startLoop();

    return () => {
      stopLoop();
      if (resizeObserver) resizeObserver.disconnect();
      if (intersectionObserver) intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      container.removeEventListener('pointerdown', handlePointerDown);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerup', handlePointerUp);
      container.removeEventListener('pointercancel', handlePointerUp);
      container.removeEventListener('pointerleave', handlePointerLeave);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div id="hero-3d-stage" className="relative mx-auto w-full max-w-[580px] select-none">
      {/* Subtle Mint-Aurora Radial Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle_at_center,rgba(0,200,158,0.16)_0%,rgba(224,242,254,0.55)_46%,transparent_76%)]"
      />

      {webglFailed ? (
        <div className="relative z-10 rounded-3xl border border-[#DCE8E6] bg-white p-8 shadow-elevated text-center">
          <ElqyraLogo variant="stacked" />
          <p className="mt-4 text-sm text-[#4A585D]">
            3+ Projects Delivered · 3 Pillars (Web · AI · Academy) · 24h Proposal Turnaround
          </p>
        </div>
      ) : (
        <div
          ref={containerRef}
          style={{ touchAction: 'pan-y' }}
          aria-label="Interactive 3D Modular Frosted-Glass Architectural Sculpture with rotating ELQYRA emblem"
          className="relative z-10 h-[320px] xs:h-[360px] sm:h-[420px] lg:h-[470px] w-full cursor-grab active:cursor-grabbing"
        />
      )}

      {/* Three Floating Frosted-Glass Metric Pills (Domain Color-Coded Light Mode) */}
      <div className="mt-3 grid grid-cols-1 gap-2 xs:grid-cols-3 sm:gap-3 lg:mt-0 lg:block">
        {/* Middle-Left Floating Card: Emerald-Teal */}
        <Link
          to="/solutions"
          className="animate-float-slow z-20 flex min-h-[44px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-[#DCE8E6] bg-white/90 px-2.5 py-2.5 text-center shadow-lg backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#008B74] sm:flex-row sm:justify-start sm:gap-3 sm:px-4 sm:text-left lg:absolute lg:top-1/2 lg:-left-4 lg:-translate-y-1/2"
        >
          <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF9F7] text-[#008B74] border border-[#DCE8E6]">
            <Rocket className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="font-heading text-xs sm:text-sm font-extrabold text-[#12171A] leading-tight">
              3+
            </p>
            <p className="text-[10px] sm:text-[11px] font-medium text-[#4A585D] leading-tight">
              Projects Delivered
            </p>
          </div>
        </Link>

        {/* Top-Right Floating Card: Royal Indigo */}
        <Link
          to="/services"
          className="animate-float-reverse z-20 flex min-h-[44px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-[#DCE8E6] bg-white/90 px-2.5 py-2.5 text-center shadow-lg backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#4F46E5]/60 sm:flex-row sm:justify-start sm:gap-3 sm:px-4 sm:text-left lg:absolute lg:top-6 lg:-right-2"
        >
          <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5] border border-[#818CF8]/30">
            <Layers className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="font-heading text-xs sm:text-sm font-extrabold text-[#12171A] leading-tight">
              3 Pillars
            </p>
            <p className="text-[10px] sm:text-[11px] font-medium text-[#4A585D] leading-tight">
              Web · AI · Academy
            </p>
          </div>
        </Link>

        {/* Bottom-Right Floating Card: Warm Amber */}
        <Link
          to="/contact"
          className="animate-float-slow z-20 flex min-h-[44px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-[#DCE8E6] bg-white/90 px-2.5 py-2.5 text-center shadow-lg backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D97706]/60 sm:flex-row sm:justify-start sm:gap-3 sm:px-4 sm:text-left lg:absolute lg:bottom-16 lg:-right-2"
        >
          <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#D97706] border border-[#F59E0B]/30">
            <Clock className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="font-heading text-xs sm:text-sm font-extrabold text-[#12171A] leading-tight">
              24h
            </p>
            <p className="text-[10px] sm:text-[11px] font-medium text-[#4A585D] leading-tight">
              Proposal Turnaround
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}
