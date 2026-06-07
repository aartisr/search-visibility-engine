import { generateDistributionPlan } from '@/lib/stage5/distributionEngine';
import { persistStageArtifact } from '@/lib/persistence/persistStageArtifact';

export async function POST(request) {
  try {
    const payload = await request.json();
    const result = generateDistributionPlan(payload);
    const audit = payload.audit || {};
    const { projectKey, record } = await persistStageArtifact({
      stage: 'stage5',
      artifactType: 'distribution-plan',
      sourceMode: 'derived',
      projectName: audit?.summary?.projectName || audit?.project?.projectName || 'Untitled project',
      primaryDomain: audit?.summary?.primaryDomain || audit?.project?.primaryDomain || '',
      payload: result.plan,
      detail: 'Stage 5 distribution plan derived from recommendations and audit context.',
      evidence: [
        `Channels: ${result.plan.summary.plannedChannels}`,
        `Queued assets: ${result.plan.summary.queuedAssets}`
      ]
    });

    return Response.json({ ...result, projectKey, persistence: { recordId: record.id } });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Distribution planning failed.'
      },
      { status: 400 }
    );
  }
}
