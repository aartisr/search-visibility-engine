const asArray = value => Array.isArray(value) ? value : [];

function normalizeConnector(connector) {
  return {
    ...connector,
    families: asArray(connector.families),
    capabilities: asArray(connector.capabilities),
    supportedActions: asArray(connector.supportedActions),
    credentialFields: asArray(connector.credentialFields),
    evidenceKinds: asArray(connector.evidenceKinds),
    execute: connector.execute
  };
}

export function createConnectorRegistry(connectors = []) {
  const items = connectors.map(normalizeConnector);

  return {
    all() {
      return items.slice();
    },
    get(connectorId) {
      return items.find(item => item.id === connectorId) || null;
    },
    listByFamily(family) {
      return items.filter(item => item.families.includes(family));
    }
  };
}
