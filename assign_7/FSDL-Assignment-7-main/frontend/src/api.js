const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getEvents(search = "", sortBy = "date", order = "desc") {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (sortBy) params.set("sortBy", sortBy);
  if (order) params.set("order", order);

  const response = await fetch(`${API_BASE_URL}/events?${params}`);
  if (!response.ok) throw new Error("Failed to load events");
  return response.json();
}

export async function getEvent(eventId) {
  const response = await fetch(`${API_BASE_URL}/events/${eventId}`);
  if (!response.ok) throw new Error("Failed to load event");
  return response.json();
}

export async function getEventReviews(eventId, sort = "latest", page = 1, limit = 20) {
  const params = new URLSearchParams({ sort, page, limit });
  const response = await fetch(`${API_BASE_URL}/events/${eventId}/reviews?${params}`);
  if (!response.ok) throw new Error("Failed to load reviews");
  return response.json();
}

export async function createReview(eventId, payload) {
  const response = await fetch(`${API_BASE_URL}/events/${eventId}/reviews`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || "Failed to create review");
  }

  return response.json();
}

export async function updateReview(reviewId, payload) {
  const response = await fetch(`${API_BASE_URL}/reviews/${reviewId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || "Failed to update review");
  }

  return response.json();
}

export async function deleteReview(reviewId) {
  const response = await fetch(`${API_BASE_URL}/reviews/${reviewId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || "Failed to delete review");
  }

  return response.json();
}

export async function likeReview(reviewId) {
  const response = await fetch(`${API_BASE_URL}/reviews/${reviewId}/like`, {
    method: "POST",
    headers: getAuthHeaders(),
  });
  if (!response.ok) throw new Error("Failed to like review");
  return response.json();
}

export async function dislikeReview(reviewId) {
  const response = await fetch(`${API_BASE_URL}/reviews/${reviewId}/dislike`, {
    method: "POST",
    headers: getAuthHeaders(),
  });
  if (!response.ok) throw new Error("Failed to dislike review");
  return response.json();
}

export async function getAnalytics(eventId) {
  const response = await fetch(`${API_BASE_URL}/events/${eventId}/analytics`);
  if (!response.ok) throw new Error("Failed to load analytics");
  return response.json();
}

export async function getSummary(eventId) {
  const response = await fetch(`${API_BASE_URL}/events/${eventId}/summary`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });
  if (!response.ok) throw new Error("Failed to generate summary");
  return response.json();
}

export async function createEvent(payload) {
  const response = await fetch(`${API_BASE_URL}/events`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || "Failed to create event");
  }

  return response.json();
}

export async function updateEvent(eventId, payload) {
  const response = await fetch(`${API_BASE_URL}/events/${eventId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || "Failed to update event");
  }

  return response.json();
}

export async function deleteEvent(eventId) {
  const response = await fetch(`${API_BASE_URL}/events/${eventId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || "Failed to delete event");
  }

  return response.json();
}

export async function signup(payload) {
  const response = await fetch(`${API_BASE_URL}/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || "Signup failed");
  }

  return response.json();
}

export async function login(payload) {
  const response = await fetch(`${API_BASE_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || "Login failed");
  }

  return response.json();
}

export async function getMe() {
  const response = await fetch(`${API_BASE_URL}/me`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) throw new Error("Not authenticated");
  return response.json();
}

export async function seedEvents() {
  await fetch(`${API_BASE_URL}/seed-events`);
}

export function getExportUrl(eventId, format) {
  return `${API_BASE_URL}/events/${eventId}/reviews/export/${format}`;
}
