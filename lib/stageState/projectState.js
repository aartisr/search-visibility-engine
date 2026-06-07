export function getLatestArtifact(snapshot, stage) {
  return snapshot?.latest?.[stage]?.payload || null;
}

export function getStagePayloads(snapshot, stage) {
  if (!snapshot) {
    return null;
  }

  return (snapshot?.records || [])
    .filter(record => record.stage === stage)
    .map(record => record.payload);
}
