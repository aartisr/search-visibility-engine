import { randomUUID } from 'node:crypto';
import { createFileAdapter } from './adapters/fileAdapter';
import { createSupabaseAdapter } from './adapters/supabaseAdapter';

function getAdapter() {
  return createSupabaseAdapter() || createFileAdapter();
}

function toAppRecord(input) {
  return {
    id: input.id,
    projectKey: input.projectKey,
    projectName: input.projectName,
    primaryDomain: input.primaryDomain,
    stage: input.stage,
    artifactType: input.artifactType,
    sourceMode: input.sourceMode,
    payload: input.payload,
    proof: input.proof,
    createdAt: input.createdAt
  };
}

function toSupabaseRecord(input) {
  return {
    id: input.id,
    project_key: input.projectKey,
    project_name: input.projectName,
    primary_domain: input.primaryDomain,
    stage: input.stage,
    artifact_type: input.artifactType,
    source_mode: input.sourceMode,
    payload: input.payload,
    proof: input.proof,
    created_at: input.createdAt
  };
}

export async function saveArtifactRecord({
  projectKey,
  projectName,
  primaryDomain,
  stage,
  artifactType,
  sourceMode,
  payload,
  proof
}) {
  const adapter = getAdapter();
  const baseRecord = {
    id: randomUUID(),
    projectKey,
    projectName,
    primaryDomain,
    stage,
    artifactType,
    sourceMode,
    payload,
    proof,
    createdAt: new Date().toISOString()
  };

  const saved = await adapter.save(adapter.mode === 'supabase' ? toSupabaseRecord(baseRecord) : baseRecord);
  return adapter.mode === 'supabase'
    ? toAppRecord({
        id: saved.id,
        projectKey: saved.project_key,
        projectName: saved.project_name,
        primaryDomain: saved.primary_domain,
        stage: saved.stage,
        artifactType: saved.artifact_type,
        sourceMode: saved.source_mode,
        payload: saved.payload,
        proof: saved.proof,
        createdAt: saved.created_at
      })
    : saved;
}

export async function listArtifactRecords(filters = {}) {
  const adapter = getAdapter();
  return adapter.list(filters);
}

export async function getProjectSnapshot(projectKey) {
  const records = await listArtifactRecords({ projectKey });

  const byStage = records.reduce((acc, record) => {
    acc[record.stage] = acc[record.stage] || [];
    acc[record.stage].push(record);
    return acc;
  }, {});

  const latest = stage => (byStage[stage] || [])[0] || null;

  return {
    projectKey,
    records,
    latest: {
      stage2: latest('stage2'),
      stage3: latest('stage3'),
      stage4: latest('stage4'),
      stage5: latest('stage5'),
      stage6: latest('stage6'),
      stage7: latest('stage7')
    }
  };
}
