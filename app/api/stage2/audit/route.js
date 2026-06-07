import { runStage2Audit } from '@/lib/stage2/runStage2Audit';
import { persistStageArtifact } from '@/lib/persistence/persistStageArtifact';

export async function POST(request) {
  try {
    const payload = await request.json();
    const result = await runStage2Audit(payload);
    const { projectKey, record } = await persistStageArtifact({
      stage: 'stage2',
      artifactType: 'audit',
      sourceMode: 'measured',
      projectName: result.project.projectName,
      primaryDomain: result.project.primaryDomain,
      payload: result,
      detail: 'Stage 2 audit run persisted from server execution.',
      evidence: [
        `Imported URLs: ${result.importedCount}`,
        `Live pages fetched: ${result.summary.livePageCount}`,
        `Issue count: ${result.summary.issueCount}`
      ]
    });

    return Response.json({ ...result, projectKey, persistence: { recordId: record.id } });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Audit failed.'
      },
      { status: 400 }
    );
  }
}
