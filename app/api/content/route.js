import { getDefaultContent } from '@/lib/content/contentStore';
import { normalizeContent } from '@/lib/content/contentModel';
import { listArtifactRecords, saveArtifactRecord } from '@/lib/persistence/repository';
import { createProof } from '@/lib/persistence/proof';

const CONTENT_PROJECT_KEY = 'site-content';

export async function GET() {
  try {
    const records = await listArtifactRecords({
      projectKey: CONTENT_PROJECT_KEY,
      stage: 'content',
      artifactType: 'site-content'
    });
    const latest = records[0]?.payload || getDefaultContent();

    return Response.json({ ok: true, content: normalizeContent(latest) });
  } catch (error) {
    return Response.json(
      { ok: false, error: error instanceof Error ? error.message : 'Could not load content.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const payload = await request.json();
    const content = normalizeContent(payload?.content);
    const record = await saveArtifactRecord({
      projectKey: CONTENT_PROJECT_KEY,
      projectName: 'Search Visibility Engine',
      primaryDomain: '',
      stage: 'content',
      artifactType: 'site-content',
      sourceMode: 'editor',
      payload: content,
      proof: createProof({
        stage: 'content',
        sourceMode: 'editor',
        detail: 'Site content published from Puck admin.',
        evidence: [`Pages: ${content.pages.length}`]
      })
    });

    return Response.json({ ok: true, content, persistence: { recordId: record.id } });
  } catch (error) {
    return Response.json(
      { ok: false, error: error instanceof Error ? error.message : 'Could not save content.' },
      { status: 400 }
    );
  }
}
