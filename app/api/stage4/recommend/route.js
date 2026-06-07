import { generateRecommendations } from '@/lib/stage4/recommendationEngine';
import { persistStageArtifact } from '@/lib/persistence/persistStageArtifact';

export async function POST(request) {
  try {
    const payload = await request.json();
    const result = generateRecommendations(payload);
    const audit = payload.audit || {};
    const { projectKey, record } = await persistStageArtifact({
      stage: 'stage4',
      artifactType: 'recommendation-plan',
      sourceMode: 'derived',
      projectName: audit?.summary?.projectName || audit?.project?.projectName || 'Untitled project',
      primaryDomain: audit?.summary?.primaryDomain || audit?.project?.primaryDomain || '',
      payload: result,
      detail: 'Stage 4 recommendation plan derived from persisted audit context.',
      evidence: [
        `Recommendation count: ${result.summary.recommendationCount}`,
        `Highest priority: ${result.summary.highestPriority}`
      ]
    });

    return Response.json({ ...result, projectKey, persistence: { recordId: record.id } });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Recommendation generation failed.'
      },
      { status: 400 }
    );
  }
}
