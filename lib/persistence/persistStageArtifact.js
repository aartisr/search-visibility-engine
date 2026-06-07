import { deriveProjectKey } from './projectKey';
import { createProof } from './proof';
import { saveArtifactRecord } from './repository';

export async function persistStageArtifact({
  stage,
  artifactType,
  sourceMode,
  projectName,
  primaryDomain,
  payload,
  detail,
  evidence = []
}) {
  const projectKey = deriveProjectKey({ projectName, primaryDomain });

  const record = await saveArtifactRecord({
    projectKey,
    projectName,
    primaryDomain,
    stage,
    artifactType,
    sourceMode,
    payload,
    proof: createProof({
      stage,
      sourceMode,
      detail,
      evidence
    })
  });

  return { projectKey, record };
}
