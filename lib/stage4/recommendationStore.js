export const STAGE4_RECOMMENDATION_STORAGE_KEY = 'search-visibility-engine-stage4-latest-recommendations-v1';

export const loadLatestRecommendations = () => {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const saved = window.localStorage.getItem(STAGE4_RECOMMENDATION_STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

export const saveLatestRecommendations = recommendations => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STAGE4_RECOMMENDATION_STORAGE_KEY, JSON.stringify(recommendations, null, 2));
  }
};
