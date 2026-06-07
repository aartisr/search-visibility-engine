import { getProjectSnapshot } from '@/lib/persistence/repository';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const projectKey = searchParams.get('projectKey');

    if (!projectKey) {
      return Response.json({ ok: false, error: 'projectKey is required.' }, { status: 400 });
    }

    const snapshot = await getProjectSnapshot(projectKey);
    return Response.json({ ok: true, snapshot });
  } catch (error) {
    return Response.json(
      { ok: false, error: error instanceof Error ? error.message : 'Could not load project snapshot.' },
      { status: 500 }
    );
  }
}
