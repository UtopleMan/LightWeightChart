// Vite bundle entry. Re-exports the interop surface the C# ChartInterop invokes
// by name. The copied drawing library under src/drawing is type-checked by tsc
// but wired into the bundle in a later phase.

export * from './interop/interop';
export * from './interop/drawing';
export * from './interop/session-highlight';
