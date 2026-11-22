import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CubeSize, Face, PaintState, StickerColor } from '../cube/types';

type PaintCube3DProps = {
  paintState: PaintState;
  palette: Record<StickerColor, string>;
  reduceMotion?: boolean;
  sceneBgHex: string;
  isDarkTheme?: boolean;
  focusFace: { face: Face; seq: number } | null;
  onStickerTap: (face: Face, idx: number) => void;
  heightClassName?: string;
};

type StickerEntry = {
  face: Face;
  idx: number;
  mesh: THREE.Mesh;
};

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createCubieBodyGeometry(cubieSize: number): THREE.BufferGeometry {
  const bevel = cubieSize * 0.04;
  const s = cubieSize * 0.48 - bevel;
  const r = cubieSize * 0.04;
  const shape = new THREE.Shape();
  shape.moveTo(-s + r, -s);
  shape.lineTo(s - r, -s);
  shape.quadraticCurveTo(s, -s, s, -s + r);
  shape.lineTo(s, s - r);
  shape.quadraticCurveTo(s, s, s - r, s);
  shape.lineTo(-s + r, s);
  shape.quadraticCurveTo(-s, s, -s, s - r);
  shape.lineTo(-s, -s + r);
  shape.quadraticCurveTo(-s, -s, -s + r, -s);

  const depth = cubieSize * 0.96 - bevel * 2;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 3,
  });
  geo.center();
  return geo;
}

function createStickerGeometry(cubieSize: number): THREE.BufferGeometry {
  const s = cubieSize * 0.41;
  const r = cubieSize * 0.045;
  const shape = new THREE.Shape();
  shape.moveTo(-s + r, -s);
  shape.lineTo(s - r, -s);
  shape.quadraticCurveTo(s, -s, s, -s + r);
  shape.lineTo(s, s - r);
  shape.quadraticCurveTo(s, s, s - r, s);
  shape.lineTo(-s + r, s);
  shape.quadraticCurveTo(-s, s, -s, s - r);
  shape.lineTo(-s, -s + r);
  shape.quadraticCurveTo(-s, -s, -s + r, -s);
  return new THREE.ShapeGeometry(shape, 3);
}

function stickerCoordsToFaceIdx(
  size: CubeSize,
  face: Face,
  x: number,
  y: number,
  z: number
): number {
  const max = size - 1;
  let row = 0;
  let col = 0;
  switch (face) {
    case 'U':
      col = x;
      row = z;
      break;
    case 'D':
      col = x;
      row = max - z;
      break;
    case 'F':
      col = x;
      row = max - y;
      break;
    case 'B':
      col = max - x;
      row = max - y;
      break;
    case 'R':
      col = max - z;
      row = max - y;
      break;
    case 'L':
      col = z;
      row = max - y;
      break;
  }
  return row * size + col;
}

const FACE_CAMERA_TARGETS: Record<Face, [number, number, number]> = {
  U: [0.6, 7.1, 1.8],
  D: [0.6, -7.1, 1.8],
  F: [1.3, 1.3, 7.1],
  B: [-1.3, 1.3, -7.1],
  R: [7.1, 1.3, 1.3],
  L: [-7.1, 1.3, 1.3],
};

const _scratchCamPos = new THREE.Vector3();

export function PaintCube3D({
  paintState,
  palette,
  reduceMotion = false,
  sceneBgHex,
  isDarkTheme = false,
  focusFace,
  onStickerTap,
  heightClassName = 'h-[280px] sm:h-[380px] lg:h-[440px]',
}: PaintCube3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const paintStateRef = useRef(paintState);
  const paletteRef = useRef(palette);
  const reduceMotionRef = useRef(reduceMotion);
  const sceneBgRef = useRef(sceneBgHex);
  const isDarkRef = useRef(isDarkTheme);
  const onStickerTapRef = useRef(onStickerTap);

  paintStateRef.current = paintState;
  paletteRef.current = palette;
  reduceMotionRef.current = reduceMotion;
  sceneBgRef.current = sceneBgHex;
  isDarkRef.current = isDarkTheme;
  onStickerTapRef.current = onStickerTap;

  const sceneApiRef = useRef<{
    rebuildGeometry: (size: CubeSize) => void;
    syncStickerMaterials: (state: PaintState) => void;
    updateAppearance: (
      pal: Record<StickerColor, string>,
      bgHex: string,
      dark: boolean
    ) => void;
    focusOnFace: (face: Face) => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(sceneBgRef.current);

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 280;
    const aspect = width / height;
    const baseTan = Math.tan(THREE.MathUtils.degToRad(36 / 2));
    const initialFov =
      aspect < 1
        ? THREE.MathUtils.radToDeg(2 * Math.atan(baseTan / Math.max(aspect, 0.5)))
        : 36;

    const camera = new THREE.PerspectiveCamera(initialFov, aspect, 0.1, 100);
    camera.position.set(4.8, 3.9, 5.4);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.9;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = false;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.style.cursor = 'grab';

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const hemi = new THREE.HemisphereLight(0xffffff, 0xd8d8d8, 0.75);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(0xfffaf2, 0.55);
    keyLight.position.set(6, 10, 7);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xf0f4ff, 0.3);
    fillLight.position.set(-7, -4, -6);
    scene.add(fillLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.minDistance = 4.2;
    controls.maxDistance = 12;
    controls.minPolarAngle = 0.08;
    controls.maxPolarAngle = Math.PI - 0.08;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;

    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: 0x161616,
      roughness: 0.45,
      metalness: 0.05,
    });

    const unpaintedMaterial = new THREE.MeshLambertMaterial({
      // Bronze makes untouched stickers clearly different from the white
      // sticker color selected from the painting palette.
      color: isDarkRef.current ? 0x8f5b32 : 0xb87945,
    });

    const stickerMaterials: Record<StickerColor, THREE.MeshLambertMaterial> = {
      W: new THREE.MeshLambertMaterial({ color: paletteRef.current.W }),
      Y: new THREE.MeshLambertMaterial({ color: paletteRef.current.Y }),
      G: new THREE.MeshLambertMaterial({ color: paletteRef.current.G }),
      B: new THREE.MeshLambertMaterial({ color: paletteRef.current.B }),
      R: new THREE.MeshLambertMaterial({ color: paletteRef.current.R }),
      O: new THREE.MeshLambertMaterial({ color: paletteRef.current.O }),
    };

    const cubeRoot = new THREE.Group();
    scene.add(cubeRoot);

    let stickerEntries: StickerEntry[] = [];
    let stickerMeshes: THREE.Mesh[] = [];
    let currentBodyGeo: THREE.BufferGeometry | null = null;
    let currentStickerGeo: THREE.BufferGeometry | null = null;
    let builtSize: CubeSize | null = null;

    let camTargetPos: THREE.Vector3 | null = null;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;

        const now = performance.now();
        const dt = Math.min((now - lastTime) / 1000, 0.064);
        lastTime = now;

        if (camTargetPos) {
          if (reduceMotionRef.current) {
            camera.position.copy(camTargetPos);
            camera.lookAt(0, 0, 0);
            camTargetPos = null;
          } else {
            // Keep the orientation change slow enough for scan users to
            // physically follow the cube's next face and its roll.
            const alpha = 1 - Math.exp(-2.2 * dt);
            _scratchCamPos.copy(camera.position).lerp(camTargetPos, alpha);
            camera.position.copy(_scratchCamPos);
            camera.lookAt(0, 0, 0);
            if (camera.position.distanceTo(camTargetPos) < 0.02) {
              camera.position.copy(camTargetPos);
              camera.lookAt(0, 0, 0);
              camTargetPos = null;
            } else {
              renderDirty = true;
            }
          }
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && renderDirty) {
            requestRender();
          }
        };
        // Do not wait for the software-GPU fence while the camera is moving.
        // That extra polling delay makes the orientation tutorial visibly
        // stutter on phones and low-power devices.
        if (isSoftwareGl && !camTargetPos && !renderDirty) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    function syncStickerMaterials(state: PaintState) {
      for (const entry of stickerEntries) {
        const c = state.faces[entry.face][entry.idx];
        entry.mesh.material = c ? stickerMaterials[c] : unpaintedMaterial;
      }
      requestRender();
    }

    function rebuildGeometry(size: CubeSize) {
      if (builtSize === size) return;
      builtSize = size;

      while (cubeRoot.children.length > 0) {
        cubeRoot.remove(cubeRoot.children[0]);
      }
      stickerEntries = [];
      stickerMeshes = [];
      currentBodyGeo?.dispose();
      currentStickerGeo?.dispose();

      const totalWidth = 2.75;
      const spacing = totalWidth / size;
      const cubieSize = spacing * 0.96;

      currentBodyGeo = createCubieBodyGeometry(cubieSize);
      currentStickerGeo = createStickerGeometry(cubieSize);
      const stickerOffset = cubieSize * 0.486;

      const faceSpecs: Array<{
        face: Face;
        pos: [number, number, number];
        rot: [number, number, number];
        isExt: (x: number, y: number, z: number) => boolean;
      }> = [
        {
          face: 'U',
          pos: [0, stickerOffset, 0],
          rot: [-Math.PI / 2, 0, 0],
          isExt: (_x, y) => y === size - 1,
        },
        {
          face: 'D',
          pos: [0, -stickerOffset, 0],
          rot: [Math.PI / 2, 0, 0],
          isExt: (_x, y) => y === 0,
        },
        {
          face: 'F',
          pos: [0, 0, stickerOffset],
          rot: [0, 0, 0],
          isExt: (_x, _y, z) => z === size - 1,
        },
        {
          face: 'B',
          pos: [0, 0, -stickerOffset],
          rot: [0, Math.PI, 0],
          isExt: (_x, _y, z) => z === 0,
        },
        {
          face: 'R',
          pos: [stickerOffset, 0, 0],
          rot: [0, Math.PI / 2, 0],
          isExt: (x) => x === size - 1,
        },
        {
          face: 'L',
          pos: [-stickerOffset, 0, 0],
          rot: [0, -Math.PI / 2, 0],
          isExt: (x) => x === 0,
        },
      ];

      for (let x = 0; x < size; x++) {
        for (let y = 0; y < size; y++) {
          for (let z = 0; z < size; z++) {
            const isExterior =
              x === 0 ||
              x === size - 1 ||
              y === 0 ||
              y === size - 1 ||
              z === 0 ||
              z === size - 1;
            if (!isExterior) continue;

            const group = new THREE.Group();
            group.position.set(
              (x - (size - 1) / 2) * spacing,
              (y - (size - 1) / 2) * spacing,
              (z - (size - 1) / 2) * spacing
            );

            const bodyMesh = new THREE.Mesh(currentBodyGeo, bodyMaterial);
            group.add(bodyMesh);

            for (const spec of faceSpecs) {
              if (!spec.isExt(x, y, z)) continue;
              const idx = stickerCoordsToFaceIdx(size, spec.face, x, y, z);
              const mesh = new THREE.Mesh(currentStickerGeo, unpaintedMaterial);
              mesh.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
              mesh.rotation.set(spec.rot[0], spec.rot[1], spec.rot[2]);
              mesh.userData = { face: spec.face, idx };
              group.add(mesh);
              stickerMeshes.push(mesh);
              stickerEntries.push({ face: spec.face, idx, mesh });
            }

            cubeRoot.add(group);
          }
        }
      }

      syncStickerMaterials(paintStateRef.current);
    }

    function updateAppearance(
      pal: Record<StickerColor, string>,
      bgHex: string,
      dark: boolean
    ) {
      (Object.keys(stickerMaterials) as StickerColor[]).forEach((c) => {
        stickerMaterials[c].color.set(pal[c]);
      });
      unpaintedMaterial.color.set(dark ? 0x8f5b32 : 0xb87945);
      scene.background = new THREE.Color(bgHex);
      requestRender();
    }

    function focusOnFace(face: Face) {
      const [x, y, z] = FACE_CAMERA_TARGETS[face];
      camTargetPos = new THREE.Vector3(x, y, z);
      lastTime = performance.now();
      requestRender();
    }

    sceneApiRef.current = {
      rebuildGeometry,
      syncStickerMaterials,
      updateAppearance,
      focusOnFace,
    };

    // Cancel camera tween if user begins manual orbit
    const onControlsStart = () => {
      camTargetPos = null;
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', requestRender);

    // Tap/click sticker raycasting (OrbitControls still owns drags)
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let pointerActive = false;

    const updateNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
      pointerActive = true;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerActive) return;
      pointerActive = false;
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved > 6) return; // Dragged to orbit cube, not a sticker tap

      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(stickerMeshes, false);
      if (hits.length > 0) {
        const { face, idx } = hits[0].object.userData as {
          face?: Face;
          idx?: number;
        };
        if (face !== undefined && idx !== undefined) {
          if (paintStateRef.current.size === 3 && idx === 4) return;
          onStickerTapRef.current(face, idx);
        }
      }
    };

    let lastHoverCheck = 0;
    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 60) return;
      lastHoverCheck = now;
      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(stickerMeshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData?.idx;
        const locked = paintStateRef.current.size === 3 && idx === 4;
        renderer.domElement.style.cursor = locked ? 'not-allowed' : 'pointer';
      } else {
        renderer.domElement.style.cursor = 'grab';
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      const asp = w / h;
      const fov =
        asp < 1
          ? THREE.MathUtils.radToDeg(2 * Math.atan(baseTan / Math.max(asp, 0.5)))
          : 36;
      camera.fov = fov;
      camera.aspect = asp;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    rebuildGeometry(paintStateRef.current.size);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', requestRender);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      controls.dispose();
      currentBodyGeo?.dispose();
      currentStickerGeo?.dispose();
      bodyMaterial.dispose();
      unpaintedMaterial.dispose();
      Object.values(stickerMaterials).forEach((m) => m.dispose());
      envTexture.dispose();
      renderer.dispose();
      sceneApiRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneApiRef.current?.rebuildGeometry(paintState.size);
    sceneApiRef.current?.syncStickerMaterials(paintState);
  }, [paintState]);

  useEffect(() => {
    sceneApiRef.current?.updateAppearance(palette, sceneBgHex, isDarkTheme);
  }, [palette, sceneBgHex, isDarkTheme]);

  useEffect(() => {
    if (focusFace) {
      sceneApiRef.current?.focusOnFace(focusFace.face);
    }
  }, [focusFace]);

  return (
    <div
      ref={mountRef}
      data-testid="paint-cube-3d-canvas"
      data-cube-size={paintState.size}
      className={`w-full max-w-full min-w-0 ${heightClassName} border border-[var(--border)] rounded-[12px] bg-[var(--surface-alt)] overflow-hidden select-none ui-transition`}
    />
  );
}
