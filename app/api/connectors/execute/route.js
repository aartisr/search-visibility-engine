import { connectorRuntime } from '@/lib/connectors';

export async function POST(request) {
  try {
    const payload = await request.json();
    const result = await connectorRuntime.execute({
      connectorId: payload.connectorId,
      action: payload.action,
      input: payload.input,
      credentials: payload.credentials,
      context: payload.context
    });

    return Response.json({
      ok: true,
      result
    });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Connector execution failed.'
      },
      { status: 400 }
    );
  }
}
