const asString = value => typeof value === 'string' ? value.trim() : '';
const asArray = value => Array.isArray(value) ? value : [];

function redactCredentials(fields, credentials = {}) {
  return fields.reduce((acc, field) => {
    const value = credentials[field.key];
    if (value === undefined || value === null || value === '') {
      acc[field.key] = null;
      return acc;
    }

    acc[field.key] = field.secret ? '[configured]' : value;
    return acc;
  }, {});
}

export function createConnectorRuntime(registry) {
  return {
    listConnectors() {
      return registry.all();
    },
    getConnector(connectorId) {
      const connector = registry.get(connectorId);
      if (!connector) {
        throw new Error('Unknown connector.');
      }

      return connector;
    },
    describeConnector(connectorId) {
      const connector = this.getConnector(connectorId);

      return {
        id: connector.id,
        label: connector.label,
        families: connector.families,
        authStrategy: connector.authStrategy,
        mode: connector.mode,
        capabilities: connector.capabilities,
        supportedActions: connector.supportedActions,
        evidenceKinds: connector.evidenceKinds,
        credentialFields: connector.credentialFields.map(field => ({
          key: field.key,
          label: field.label,
          secret: Boolean(field.secret),
          required: Boolean(field.required)
        }))
      };
    },
    async execute({ connectorId, action, input = {}, credentials = {}, context = {} }) {
      const connector = this.getConnector(connectorId);
      if (!connector.supportedActions.includes(action)) {
        throw new Error(`${connector.label} does not support action "${action}".`);
      }

      const missingFields = connector.credentialFields
        .filter(field => field.required && !asString(credentials[field.key]))
        .map(field => field.label);

      const descriptor = {
        connectorId: connector.id,
        connectorLabel: connector.label,
        action,
        mode: connector.mode,
        authStrategy: connector.authStrategy,
        credentialStatus: redactCredentials(connector.credentialFields, credentials)
      };

      return connector.execute({
        action,
        input,
        credentials,
        context,
        descriptor,
        missingFields,
        utils: {
          asString,
          asArray
        }
      });
    }
  };
}
