import { deriveProjectKey } from '@/lib/persistence/projectKey';
import { getProjectSnapshot } from '@/lib/persistence/repository';
import { buildHeadlessSnapshot } from '@/lib/stage8/headlessEngine';

export async function POST(request) {
  try {
    const payload = await request.json();
    const projectKey = payload.projectKey || deriveProjectKey({
      projectName: payload.audit?.summary?.projectName || payload.audit?.project?.projectName,
      primaryDomain: payload.audit?.summary?.primaryDomain || payload.audit?.project?.primaryDomain
    });
    const snapshot = projectKey ? await getProjectSnapshot(projectKey) : null;
    const result = buildHeadlessSnapshot({ ...payload, snapshot });
    return Response.json(result);
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Headless snapshot generation failed.'
      },
      { status: 400 }
    );
  }
}
