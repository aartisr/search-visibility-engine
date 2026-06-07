import { generateMonetizationPlan } from '@/lib/stage7/monetizationEngine';
import { persistStageArtifact } from '@/lib/persistence/persistStageArtifact';

export async function POST(request) {
  try {
    const payload = await request.json();
    const result = generateMonetizationPlan(payload);
    const audit = payload.audit || {};
    const { projectKey, record } = await persistStageArtifact({
      stage: 'stage7',
      artifactType: 'monetization-plan',
      sourceMode: 'scenario',
      projectName: audit?.summary?.projectName || audit?.project?.projectName || result.plan.projectName,
      primaryDomain: audit?.summary?.primaryDomain || audit?.project?.primaryDomain || result.plan.primaryDomain,
      payload: result.plan,
      detail: 'Stage 7 monetization planning persisted as an explicit scenario, not measured revenue.',
      evidence: [
        `Offers: ${result.plan.summary.offerCount}`,
        `Experiments: ${result.plan.summary.experimentCount}`
      ]
    });

    return Response.json({ ...result, projectKey, persistence: { recordId: record.id } });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Monetization planning failed.'
      },
      { status: 400 }
    );
  }
}
