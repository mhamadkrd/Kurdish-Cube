// Web Worker for 3x3 Kociemba two-phase solver using cubejs
import cubeCode from 'cubejs/lib/cube.js?raw';
import solveCode from 'cubejs/lib/solve.js?raw';

type CubeStatic = {
  initSolver: () => void;
  fromString: (facelets: string) => { solve: () => string };
};

let CubeClass: CubeStatic | null = null;

function getCubeClass(): CubeStatic {
  if (CubeClass) return CubeClass;

  const mod: { exports: unknown } = { exports: {} };
  const loadCube = new Function('module', 'exports', cubeCode);
  loadCube.call(self, mod, mod.exports);

  const Cube = mod.exports as CubeStatic;
  (self as unknown as { Cube: CubeStatic }).Cube = Cube;

  const loadSolve = new Function('require', solveCode);
  loadSolve.call(self, () => Cube);

  Cube.initSolver();
  CubeClass = Cube;
  return Cube;
}

self.onmessage = (event: MessageEvent<{ id: number; facelets: string }>) => {
  const { id, facelets } = event.data;
  try {
    const Cube = getCubeClass();
    const cube = Cube.fromString(facelets);
    const solutionStr = cube.solve();
    const moves = solutionStr
      .trim()
      .split(/\s+/)
      .filter((m: string) => m.length > 0);
    self.postMessage({ id, ok: true, moves });
  } catch (err) {
    self.postMessage({
      id,
      ok: false,
      error: err instanceof Error ? err.message : 'Solver error',
    });
  }
};
