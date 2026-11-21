import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { parseMove, STICKER_HEX } from '../cube/engine';
import { Axis, CubeSize, CubeState, Face, StickerColor } from '../cube/types';

export type CubeCanvasHandle = {
  animateMove: (moveStr: string, secondsPerMoveOverride?: number) => void;
  animateMoves: (moves: string[], secondsPerMoveOverride?: number) => void;
  clearQueue: () => void;
};

type CubeCanvasProps = {
  state: CubeState;
  syncVersion: number;
  secondsPerMove: number; // 0.5 to 5.0 seconds per move
  disabled?: boolean;
  palette?: Record<StickerColor, string>;
  reduceMotion?: boolean;
  autoRotate?: boolean;
  sceneBgHex?: string;
  heightClassName?: string;
  testId?: string;
  onMoveApplied?: (moveStr: string) => void;
  onQueueIdle?: () => void;
};

type CubieData = {
  group: THREE.Group;
  gx: number;
  gy: number;
  gz: number;
  stickers: Partial<Record<Face, THREE.Mesh>>;
};

type QueuedMove = {
  moveStr: string;
  // The move shown/applied to the logical cube. A move ending in 2 may be
  // rendered as two quarter-turn queue entries but must notify the parent once.
  appliedMoveStr: string;
  notifyOnFinish: boolean;
  axis: Axis;
  layers: number[];
  targetAngle: number;
  secondsPerMoveOverride?: number;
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

function layerAxisMoveName(
  size: CubeSize,
  axis: Axis,
  layer: number,
  sign: 1 | -1
): string | null {
  const max = size - 1;
  if (axis === 'x') {
    if (layer === max) return sign === -1 ? 'R' : "R'";
    if (layer === 0) return sign === 1 ? 'L' : "L'";
    if (size === 3 && layer === 1) return sign === 1 ? 'M' : "M'";
    if (size === 4 && layer === 2) return sign === -1 ? '2R' : "2R'";
    if (size === 4 && layer === 1) return sign === 1 ? '2L' : "2L'";
    return null;
  }
  if (axis === 'y') {
    if (layer === max) return sign === -1 ? 'U' : "U'";
    if (layer === 0) return sign === 1 ? 'D' : "D'";
    if (size === 3 && layer === 1) return sign === 1 ? 'E' : "E'";
    if (size === 4 && layer === 2) return sign === -1 ? '2U' : "2U'";
    if (size === 4 && layer === 1) return sign === 1 ? '2D' : "2D'";
    return null;
  }
  if (layer === max) return sign === -1 ? 'F' : "F'";
  if (layer === 0) return sign === 1 ? 'B' : "B'";
  if (size === 3 && layer === 1) return sign === -1 ? 'S' : "S'";
  if (size === 4 && layer === 2) return sign === -1 ? '2F' : "2F'";
  if (size === 4 && layer === 1) return sign === 1 ? '2B' : "2B'";
  return null;
}

const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecC = new THREE.Vector3();
const _normalMat = new THREE.Matrix3();
const _quat = new THREE.Quaternion();

export const CubeCanvas = forwardRef<CubeCanvasHandle, CubeCanvasProps>(
  function CubeCanvas(
    {
      state,
      syncVersion,
      secondsPerMove,
      disabled = false,
      palette = STICKER_HEX,
      reduceMotion = false,
      autoRotate = false,
      sceneBgHex = '#f3f2ed',
      heightClassName = 'h-[280px] sm:h-[380px] lg:h-[480px]',
      testId = 'cube-canvas-container',
      onMoveApplied,
      onQueueIdle,
    },
    ref
  ) {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const secondsPerMoveRef = useRef(secondsPerMove);
    const disabledRef = useRef(disabled);
    const stateRef = useRef(state);
    const paletteRef = useRef(palette);
    const reduceMotionRef = useRef(reduceMotion);
    const autoRotateRef = useRef(autoRotate);
    const sceneBgRef = useRef(sceneBgHex);
    const onMoveAppliedRef = useRef(onMoveApplied);
    const onQueueIdleRef = useRef(onQueueIdle);

    secondsPerMoveRef.current = secondsPerMove;
    disabledRef.current = disabled;
    stateRef.current = state;
    paletteRef.current = palette;
    reduceMotionRef.current = reduceMotion;
    autoRotateRef.current = autoRotate;
    sceneBgRef.current = sceneBgHex;
    onMoveAppliedRef.current = onMoveApplied;
    onQueueIdleRef.current = onQueueIdle;

    const sceneApiRef = useRef<{
      rebuildCube: (s: CubeState) => void;
      enqueueMoves: (moves: string[], secondsPerMoveOverride?: number) => void;
      clearQueue: () => void;
      updateAppearance: (pal: Record<StickerColor, string>, bgHex: string, rot: boolean) => void;
    } | null>(null);

    useImperativeHandle(ref, () => ({
      animateMove: (moveStr: string, secondsPerMoveOverride?: number) => {
        sceneApiRef.current?.enqueueMoves([moveStr], secondsPerMoveOverride);
      },
      animateMoves: (moves: string[], secondsPerMoveOverride?: number) => {
        sceneApiRef.current?.enqueueMoves(moves, secondsPerMoveOverride);
      },
      clearQueue: () => {
        sceneApiRef.current?.clearQueue();
      },
    }));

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

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTexture;
      pmremGenerator.dispose();

      // Balanced studio lighting for flat matte stickers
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
      controls.autoRotate = autoRotateRef.current && !reduceMotionRef.current;
      controls.autoRotateSpeed = 1.6;

      // Materials (shared, flat matte stickers + satin black body)
      const bodyMaterial = new THREE.MeshStandardMaterial({
        color: 0x161616,
        roughness: 0.45,
        metalness: 0.05,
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

      const pivotGroup = new THREE.Group();
      cubeRoot.add(pivotGroup);

      let cubies: CubieData[] = [];
      let raycastTargets: THREE.Mesh[] = [];
      let currentBodyGeo: THREE.BufferGeometry | null = null;
      let currentStickerGeo: THREE.BufferGeometry | null = null;
      let currentSize: CubeSize = stateRef.current.size;
      let currentSpacing = 1;

      const queue: QueuedMove[] = [];
      let activeAnim: {
        move: QueuedMove;
        cubies: CubieData[];
        elapsedMs: number;
        durationMs: number;
      } | null = null;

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

      function gridToWorld(coord: number, size: CubeSize, spacing: number): number {
        return (coord - (size - 1) / 2) * spacing;
      }

      function snapCubieTransform(c: CubieData, size: CubeSize, spacing: number) {
        c.group.position.set(
          gridToWorld(c.gx, size, spacing),
          gridToWorld(c.gy, size, spacing),
          gridToWorld(c.gz, size, spacing)
        );
        // Snap quaternion to exact 90-degree axes to eliminate drift
        const m = new THREE.Matrix4().makeRotationFromQuaternion(c.group.quaternion);
        const e = m.elements;
        for (let i = 0; i < 16; i++) {
          if (Math.abs(e[i]) < 0.5) e[i] = 0;
          else e[i] = e[i] > 0 ? 1 : -1;
        }
        e[12] = 0;
        e[13] = 0;
        e[14] = 0;
        e[15] = 1;
        c.group.quaternion.setFromRotationMatrix(m);
      }

      function startNextMoveIfNeeded() {
        if (activeAnim || queue.length === 0) return;
        const next = queue.shift()!;
        const layerSet = new Set(next.layers);
        const movingCubies = cubies.filter((c) => {
          const coord =
            next.axis === 'x' ? c.gx : next.axis === 'y' ? c.gy : c.gz;
          return layerSet.has(coord);
        });

        pivotGroup.rotation.set(0, 0, 0);
        pivotGroup.quaternion.identity();
        pivotGroup.updateMatrixWorld();

        for (const c of movingCubies) {
          cubeRoot.remove(c.group);
          pivotGroup.add(c.group);
        }

        if (reduceMotionRef.current) {
          activeAnim = {
            move: next,
            cubies: movingCubies,
            elapsedMs: 1,
            durationMs: 1,
          };
          finishActiveAnim();
          return;
        }

        // Turn animation smoothly completes within 140ms..550ms; auto-play waits remaining interval
        const spm = next.secondsPerMoveOverride ?? secondsPerMoveRef.current;
        const baseMs = Math.min(550, Math.max(120, Math.round(spm * 320)));
        const turns = Math.abs(next.targetAngle) > Math.PI * 0.75 ? 1.3 : 1;
        activeAnim = {
          move: next,
          cubies: movingCubies,
          elapsedMs: 0,
          durationMs: Math.min(700, Math.round(baseMs * turns)),
        };
        lastTime = performance.now();
      }

      function finishActiveAnim() {
        if (!activeAnim) return;
        const { move, cubies: movingCubies } = activeAnim;
        pivotGroup.rotation[move.axis] = move.targetAngle;
        pivotGroup.updateMatrixWorld();

        const quarters = Math.round(Math.abs(move.targetAngle) / (Math.PI / 2));
        const dir = move.targetAngle > 0 ? 1 : -1;
        const max = currentSize - 1;

        for (const c of movingCubies) {
          c.group.getWorldPosition(_vecA);
          c.group.getWorldQuaternion(_quat);
          pivotGroup.remove(c.group);
          cubeRoot.add(c.group);
          c.group.position.copy(_vecA);
          c.group.quaternion.copy(_quat);

          for (let q = 0; q < quarters; q++) {
            const x = c.gx;
            const y = c.gy;
            const z = c.gz;
            if (move.axis === 'x') {
              if (dir === 1) {
                c.gy = max - z;
                c.gz = y;
              } else {
                c.gy = z;
                c.gz = max - y;
              }
            } else if (move.axis === 'y') {
              if (dir === 1) {
                c.gx = z;
                c.gz = max - x;
              } else {
                c.gx = max - z;
                c.gz = x;
              }
            } else {
              if (dir === 1) {
                c.gx = max - y;
                c.gy = x;
              } else {
                c.gx = y;
                c.gy = max - x;
              }
            }
          }
          snapCubieTransform(c, currentSize, currentSpacing);
        }

        pivotGroup.rotation.set(0, 0, 0);
         const appliedMove = move.appliedMoveStr;
        activeAnim = null;
         if (move.notifyOnFinish) {
           onMoveAppliedRef.current?.(appliedMove);
         }

        if (queue.length > 0) {
          startNextMoveIfNeeded();
        } else {
          onQueueIdleRef.current?.();
        }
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
          const dt = Math.min(now - lastTime, 64);
          lastTime = now;

          if (!activeAnim && queue.length > 0) {
            startNextMoveIfNeeded();
          }

          if (activeAnim) {
            activeAnim.elapsedMs += dt;
            const rawT = Math.min(1, activeAnim.elapsedMs / activeAnim.durationMs);
            const eased =
              rawT < 0.5
                ? 4 * rawT * rawT * rawT
                : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
            pivotGroup.rotation[activeAnim.move.axis] =
              activeAnim.move.targetAngle * eased;

            if (rawT >= 1) {
              finishActiveAnim();
            }
            renderDirty = activeAnim !== null || queue.length > 0;
          }

          controls.update();
          renderer.render(scene, camera);

          const shouldContinueAutoRotate =
            autoRotateRef.current && !reduceMotionRef.current;

          const done = () => {
            renderBusy = false;
            if (!disposed && (renderDirty || shouldContinueAutoRotate)) {
              requestRender();
            }
          };
          if (isSoftwareGl) {
            afterDraw(done);
          } else {
            done();
          }
        });
      }

      function rebuildCube(cubeState: CubeState) {
        queue.length = 0;
        activeAnim = null;
        pivotGroup.rotation.set(0, 0, 0);

        for (const c of cubies) {
          c.group.parent?.remove(c.group);
        }
        cubies = [];
        raycastTargets = [];
        currentBodyGeo?.dispose();
        currentStickerGeo?.dispose();

        const size = cubeState.size;
        currentSize = size;
        const totalWidth = 2.75;
        const spacing = totalWidth / size;
        currentSpacing = spacing;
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
                gridToWorld(x, size, spacing),
                gridToWorld(y, size, spacing),
                gridToWorld(z, size, spacing)
              );

              const bodyMesh = new THREE.Mesh(currentBodyGeo, bodyMaterial);
              group.add(bodyMesh);

              const cubieData: CubieData = {
                group,
                gx: x,
                gy: y,
                gz: z,
                stickers: {},
              };
              bodyMesh.userData.cubie = cubieData;
              raycastTargets.push(bodyMesh);

              for (const spec of faceSpecs) {
                if (!spec.isExt(x, y, z)) continue;
                const idx = stickerCoordsToFaceIdx(size, spec.face, x, y, z);
                const color = cubeState.faces[spec.face][idx];
                const stickerMesh = new THREE.Mesh(
                  currentStickerGeo,
                  stickerMaterials[color]
                );
                stickerMesh.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
                stickerMesh.rotation.set(spec.rot[0], spec.rot[1], spec.rot[2]);
                stickerMesh.userData.cubie = cubieData;
                group.add(stickerMesh);
                raycastTargets.push(stickerMesh);
                cubieData.stickers[spec.face] = stickerMesh;
              }

              cubeRoot.add(group);
              cubies.push(cubieData);
            }
          }
        }

        requestRender();
      }

      function enqueueMoves(moves: string[], secondsPerMoveOverride?: number) {
        for (const moveStr of moves) {
          if (!moveStr.trim()) continue;
          const logicalSpec = parseMove(moveStr, currentSize);
          const physicalMove = logicalSpec.turns === 2 ? moveStr.slice(0, -1) : moveStr;
          const physicalSpec = parseMove(physicalMove, currentSize);
          const physicalTurns = logicalSpec.turns;

          // Animate half-turn notation as two separate quarter-turns. This
          // keeps U2/B2 readable and teachable without changing the solution
          // notation or its one-step counting behavior.
          for (let turn = 0; turn < physicalTurns; turn += 1) {
            queue.push({
              moveStr: physicalMove,
              appliedMoveStr: moveStr,
              notifyOnFinish: turn === physicalTurns - 1,
              axis: physicalSpec.axis,
              layers: physicalSpec.layers,
              targetAngle: physicalSpec.direction * (Math.PI / 2),
              secondsPerMoveOverride,
            });
          }
        }
        startNextMoveIfNeeded();
        requestRender();
      }

      function clearQueue() {
        queue.length = 0;
        if (activeAnim) {
          finishActiveAnim();
        }
        requestRender();
      }

      function updateAppearance(
        pal: Record<StickerColor, string>,
        bgHex: string,
        rot: boolean
      ) {
        (Object.keys(stickerMaterials) as StickerColor[]).forEach((c) => {
          stickerMaterials[c].color.set(pal[c]);
        });
        scene.background = new THREE.Color(bgHex);
        controls.autoRotate = rot;
        requestRender();
      }

      sceneApiRef.current = {
        rebuildCube,
        enqueueMoves,
        clearQueue,
        updateAppearance,
      };

      // Pointer drag-to-turn layer raycasting
      const raycaster = new THREE.Raycaster();
      const ndc = new THREE.Vector2();
      let dragState: {
        active: boolean;
        cubie: CubieData;
        worldNormal: THREE.Vector3;
        worldPoint: THREE.Vector3;
        startX: number;
        startY: number;
        triggered: boolean;
      } | null = null;

      function updateNdc(clientX: number, clientY: number) {
        const rect = renderer.domElement.getBoundingClientRect();
        ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      }

      const onPointerDown = (e: PointerEvent) => {
        if (disabledRef.current || activeAnim || queue.length > 0) return;
        updateNdc(e.clientX, e.clientY);
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(raycastTargets, false);
        if (hits.length > 0 && hits[0].face) {
          const hit = hits[0];
          if (!hit.face) return;
          const cubie = hit.object.userData.cubie as CubieData | undefined;
          if (!cubie) return;

          _normalMat.getNormalMatrix(hit.object.matrixWorld);
          const worldNormal = hit.face.normal
            .clone()
            .applyMatrix3(_normalMat)
            .normalize();
          const ax = Math.abs(worldNormal.x);
          const ay = Math.abs(worldNormal.y);
          const az = Math.abs(worldNormal.z);
          if (ax >= ay && ax >= az) {
            worldNormal.set(worldNormal.x > 0 ? 1 : -1, 0, 0);
          } else if (ay >= ax && ay >= az) {
            worldNormal.set(0, worldNormal.y > 0 ? 1 : -1, 0);
          } else {
            worldNormal.set(0, 0, worldNormal.z > 0 ? 1 : -1);
          }

          controls.enabled = false;
          dragState = {
            active: true,
            cubie,
            worldNormal,
            worldPoint: hit.point.clone(),
            startX: e.clientX,
            startY: e.clientY,
            triggered: false,
          };
        }
      };

      const onPointerMove = (e: PointerEvent) => {
        if (!dragState || !dragState.active || dragState.triggered) return;
        const dx = e.clientX - dragState.startX;
        const dy = e.clientY - dragState.startY;
        if (Math.hypot(dx, dy) < 14) return;

        dragState.triggered = true;

        const rect = renderer.domElement.getBoundingClientRect();
        const dragNdcX = (dx / rect.width) * 2;
        const dragNdcY = -(dy / rect.height) * 2;

        const candidates: THREE.Vector3[] = [];
        if (Math.abs(dragState.worldNormal.x) < 0.5)
          candidates.push(new THREE.Vector3(1, 0, 0));
        if (Math.abs(dragState.worldNormal.y) < 0.5)
          candidates.push(new THREE.Vector3(0, 1, 0));
        if (Math.abs(dragState.worldNormal.z) < 0.5)
          candidates.push(new THREE.Vector3(0, 0, 1));

        _vecA.copy(dragState.worldPoint).project(camera);

        let bestTangent = candidates[0];
        let bestDot = 0;

        for (const cand of candidates) {
          _vecB.copy(dragState.worldPoint).addScaledVector(cand, 0.5).project(camera);
          const sx = _vecB.x - _vecA.x;
          const sy = _vecB.y - _vecA.y;
          const len = Math.hypot(sx, sy);
          if (len < 1e-5) continue;
          const dot = (sx / len) * dragNdcX + (sy / len) * dragNdcY;
          if (Math.abs(dot) > Math.abs(bestDot)) {
            bestDot = dot;
            bestTangent = cand;
          }
        }

        if (Math.abs(bestDot) > 0.001) {
          const dragDir = bestTangent.clone().multiplyScalar(bestDot > 0 ? 1 : -1);
          _vecC.crossVectors(dragState.worldNormal, dragDir);
          let rotAxis: Axis = 'x';
          let rotSign: 1 | -1 = 1;
          if (Math.abs(_vecC.x) > 0.5) {
            rotAxis = 'x';
            rotSign = _vecC.x > 0 ? 1 : -1;
          } else if (Math.abs(_vecC.y) > 0.5) {
            rotAxis = 'y';
            rotSign = _vecC.y > 0 ? 1 : -1;
          } else {
            rotAxis = 'z';
            rotSign = _vecC.z > 0 ? 1 : -1;
          }

          const layer =
            rotAxis === 'x'
              ? dragState.cubie.gx
              : rotAxis === 'y'
                ? dragState.cubie.gy
                : dragState.cubie.gz;

          const moveName = layerAxisMoveName(currentSize, rotAxis, layer, rotSign);
          if (moveName) {
            enqueueMoves([moveName]);
          }
        }
      };

      const onPointerUp = () => {
        if (dragState) {
          dragState = null;
          controls.enabled = true;
        }
      };

      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);

      controls.addEventListener('change', requestRender);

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

      rebuildCube(stateRef.current);

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        resizeObserver.disconnect();
        controls.removeEventListener('change', requestRender);
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
        controls.dispose();
        currentBodyGeo?.dispose();
        currentStickerGeo?.dispose();
        bodyMaterial.dispose();
        Object.values(stickerMaterials).forEach((m) => m.dispose());
        envTexture.dispose();
        renderer.dispose();
        sceneApiRef.current = null;
      };
    }, []);

    useEffect(() => {
      sceneApiRef.current?.rebuildCube(state);
    }, [syncVersion]);

    useEffect(() => {
      sceneApiRef.current?.updateAppearance(
        palette,
        sceneBgHex,
        autoRotate && !reduceMotion
      );
    }, [palette, sceneBgHex, autoRotate, reduceMotion]);

    return (
      <div
        ref={mountRef}
        data-testid={testId}
        data-cube-size={state.size}
        className={`w-full max-w-full min-w-0 ${heightClassName} border border-[var(--border)] rounded-[12px] bg-[var(--surface-alt)] overflow-hidden select-none ui-transition`}
      />
    );
  }
);
