import { connectorRuntime } from '@/lib/connectors';

export async function GET() {
  return Response.json({
    ok: true,
    connectors: connectorRuntime.listConnectors().map(connector => ({
      id: connector.id,
      label: connector.label,
      families: connector.families,
      authStrategy: connector.authStrategy,
      mode: connector.mode,
      description: connector.description,
      capabilities: connector.capabilities,
      supportedActions: connector.supportedActions,
      credentialFields: connector.credentialFields.map(field => ({
        key: field.key,
        label: field.label,
        required: Boolean(field.required),
        secret: Boolean(field.secret)
      })),
      statusLabel: connector.statusLabel,
      nextStep: connector.nextStep
    }))
  });
}
