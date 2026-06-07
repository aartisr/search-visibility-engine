import { runSubmission } from '@/lib/stage3/submissionEngine';
import { persistStageArtifact } from '@/lib/persistence/persistStageArtifact';

export async function POST(request) {
  try {
    const payload = await request.json();
    const result = await runSubmission(payload);
    const { projectKey, record } = await persistStageArtifact({
      stage: 'stage3',
      artifactType: 'submission-run',
      sourceMode: 'measured',
      projectName: payload.projectName,
      primaryDomain: payload.primaryDomain,
      payload: result.run,
      detail: 'Stage 3 submission run persisted from server execution.',
      evidence: [
        `Connector: ${result.run.connectorLabel}`,
        `Targets: ${result.run.targetCount}`,
        `Status: ${result.run.status}`
      ]
    });

    return Response.json({ ...result, projectKey, persistence: { recordId: record.id } });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Submission failed.'
      },
      { status: 400 }
    );
  }
}
