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

export const createStage2Audit = (baseUrl, payload) =>
  postJson(`${baseUrl}/api/stage2/audit`, payload);

export const createStage3Submission = (baseUrl, payload) =>
  postJson(`${baseUrl}/api/stage3/submit`, payload);

export const createStage4Recommendations = (baseUrl, payload) =>
  postJson(`${baseUrl}/api/stage4/recommend`, payload);

export const createStage5Distribution = (baseUrl, payload) =>
  postJson(`${baseUrl}/api/stage5/distribution`, payload);

export const createStage6Report = (baseUrl, payload) =>
  postJson(`${baseUrl}/api/stage6/report`, payload);

export const createStage7Monetization = (baseUrl, payload) =>
  postJson(`${baseUrl}/api/stage7/monetize`, payload);

export const getProjectPersistenceSnapshot = (baseUrl, projectKey) =>
  fetch(`${baseUrl}/api/persistence/project?projectKey=${encodeURIComponent(projectKey)}`, {
    method: 'GET',
    headers: { accept: 'application/json' }
  }).then(async response => {
    const result = await response.json();
    if (!response.ok || result.ok === false) {
      throw new Error(result.error || 'Could not load project persistence snapshot.');
    }

    return result;
  });

export const createHeadlessSnapshot = (baseUrl, payload) =>
  postJson(`${baseUrl}/api/headless/snapshot`, payload);
