export type Face = 'U' | 'D' | 'L' | 'R' | 'F' | 'B';

export type StickerColor = 'W' | 'Y' | 'G' | 'B' | 'R' | 'O';

export type PaintColor = StickerColor | null;

export type CubeSize = 2 | 3 | 4;

export type CubeState = {
  size: CubeSize;
  faces: Record<Face, StickerColor[]>;
};

export type PaintState = {
  size: CubeSize;
  faces: Record<Face, PaintColor[]>;
};

export type Axis = 'x' | 'y' | 'z';

export type MoveSpec = {
  notation: string;
  face: Face;
  axis: Axis;
  /** Layer indices from 0 (negative axis side) to size-1 (positive axis side) */
  layers: number[];
  /** Three.js rotation direction (+1 or -1) for a single 90-degree turn */
  direction: 1 | -1;
  /** Number of 90-degree turns (1 or 2) */
  turns: 1 | 2;
  isInner: boolean;
  isWide: boolean;
};

export type ValidationErrorCode =
  | 'incomplete'
  | 'colorCount'
  | 'invalidCenters'
  | 'invalidCorner'
  | 'duplicatePiece'
  | 'invalidEdge'
  | 'twistedCorner'
  | 'flippedEdge'
  | 'swappedPieces';

export type ValidationError = {
  code: ValidationErrorCode;
  color?: StickerColor;
  actual?: number;
  expected?: number;
};

export type ValidationResult =
  | {
      valid: true;
      state: CubeState;
      /** Target solved state (relevant for 2x2 orientation normalization) */
      targetSolved?: CubeState;
    }
  | {
      valid: false;
      error: ValidationError;
    };
