const API_BASE_URL = (import.meta.env?.VITE_API_BASE_URL || "").replace(/\/+$/, "");

const parseJsonSafely = async (response) => {
  const contentType = response.headers?.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    return null;
  }

  try {
    return await response.json();
  } catch {
    return null;
  }
};

export const checkBackendHealth = async ({ signal } = {}) => {
  const response = await fetch(`${API_BASE_URL}/api/health`, {
    method: "GET",
    signal,
  });

  const payload = await parseJsonSafely(response);

  if (!response.ok || !payload?.success) {
    throw new Error(payload?.message || "Backend API health check failed.");
  }

  return payload;
};

export const analyzeRepositoryRequest = async (repositoryUrl, { signal } = {}) => {
  const response = await fetch(`${API_BASE_URL}/api/repositories/analyze`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      repositoryUrl: repositoryUrl.trim(),
    }),
    signal,
  });

  const payload = await parseJsonSafely(response);

  if (!response.ok || !payload?.success) {
    throw new Error(
      payload?.message || `Repository analysis failed (HTTP ${response.status}).`
    );
  }

  return payload.data;
};
