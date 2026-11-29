const TOKEN_KEY = "ar_museum_token";

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(path, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }

  return data;
}

export function fetchHealth() {
  return apiRequest("/api/health");
}

export function fetchArtifacts({ search = "", civilization = "All" } = {}) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (civilization && civilization !== "All") {
    params.set("civilization", civilization);
  }
  const qs = params.toString();
  return apiRequest(`/api/artifacts${qs ? `?${qs}` : ""}`);
}

export function trackArtifactView(id) {
  return apiRequest(`/api/artifacts/${encodeURIComponent(id)}/view`, {
    method: "POST",
  });
}

export function createArtifact(payload) {
  return apiRequest("/api/artifacts", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateArtifact(id, payload) {
  return apiRequest(`/api/artifacts/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteArtifact(id) {
  return apiRequest(`/api/artifacts/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export function fetchAdminStats() {
  return apiRequest("/api/artifacts/admin/stats");
}

export function registerUser(payload) {
  return apiRequest("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function loginUser(payload) {
  return apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchCurrentUser() {
  return apiRequest("/api/auth/me");
}

export function toggleFavoriteArtifact(artifactId) {
  return apiRequest(
    `/api/auth/favorites/${encodeURIComponent(artifactId)}`,
    { method: "POST" }
  );
}
