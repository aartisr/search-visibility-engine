import { generateReport } from '@/lib/stage6/reportingEngine';
import { getProjectSnapshot } from '@/lib/persistence/repository';
import { deriveProjectKey } from '@/lib/persistence/projectKey';
import { persistStageArtifact } from '@/lib/persistence/persistStageArtifact';

export async function POST(request) {
  try {
    const payload = await request.json();
    const projectKey = payload.projectKey || deriveProjectKey({
      projectName: payload.audit?.summary?.projectName || payload.audit?.project?.projectName,
      primaryDomain: payload.audit?.summary?.primaryDomain || payload.audit?.project?.primaryDomain
    });
    const snapshot = await getProjectSnapshot(projectKey);
    const result = generateReport({ ...payload, snapshot });
    const audit = payload.audit || {};
    const { record } = await persistStageArtifact({
      stage: 'stage6',
      artifactType: 'report',
      sourceMode: 'measured',
      projectName: audit?.summary?.projectName || audit?.project?.projectName || result.report.projectName,
      primaryDomain: audit?.summary?.primaryDomain || audit?.project?.primaryDomain || result.report.primaryDomain,
      payload: result.report,
      detail: 'Stage 6 reporting snapshot persisted with exact app-activity statistics.',
      evidence: [
        `Timeline events: ${result.report.timeline.length}`,
        `Exact metrics: ${result.report.metrics.length}`
      ]
    });

    return Response.json({ ...result, projectKey, persistence: { recordId: record.id } });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Report generation failed.'
      },
      { status: 400 }
    );
  }
}
