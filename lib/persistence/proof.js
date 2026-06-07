export function createProof({ stage, sourceMode, detail, evidence = [] }) {
  return {
    stage,
    sourceMode,
    recordedAt: new Date().toISOString(),
    detail,
    evidence
  };
}
