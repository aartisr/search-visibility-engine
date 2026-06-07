const getJson = async url => {
  const response = await fetch(url, {
    method: 'GET',
    headers: { accept: 'application/json' }
  });

  const result = await response.json();
  if (!response.ok || result.ok === false) {
    throw new Error(result.error || `Request failed for ${url}.`);
  }

  return result;
};

const postJson = async (url, payload) => {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const result = await response.json();
  if (!response.ok || result.ok === false) {
    throw new Error(result.error || `Request failed for ${url}.`);
  }

  return result;
};

export const listConnectors = baseUrl =>
  getJson(`${baseUrl}/api/connectors/catalog`);

export const executeConnectorAction = (baseUrl, payload) =>
  postJson(`${baseUrl}/api/connectors/execute`, payload);
