declare module 'cubejs' {
  export default class Cube {
    static initSolver(): void;
    static fromString(str: string): Cube;
    static random(): Cube;
    static scramble(): string;
    static inverse(alg: string): string;
    solve(maxDepth?: number): string;
    move(alg: string): this;
    asString(): string;
    isSolved(): boolean;
    clone(): Cube;
  }
}
