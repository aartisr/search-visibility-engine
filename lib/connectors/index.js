import { searchConnectorDefinitions } from './definitions/searchConnectors';
import { createConnectorRegistry } from './registry';
import { createConnectorRuntime } from './runtime';

export const connectorRegistry = createConnectorRegistry(searchConnectorDefinitions);
export const connectorRuntime = createConnectorRuntime(connectorRegistry);

export const connectorCatalog = connectorRegistry.all().map(connector => ({
  id: connector.id,
  label: connector.label,
  family: connector.families[0] || 'general',
  families: connector.families,
  mode: connector.mode,
  description: connector.description,
  capabilities: connector.capabilities,
  statusLabel: connector.statusLabel,
  nextStep: connector.nextStep,
  authStrategy: connector.authStrategy,
  supportedActions: connector.supportedActions,
  credentialFields: connector.credentialFields
}));

export const getConnectorById = connectorId => connectorRegistry.get(connectorId);
