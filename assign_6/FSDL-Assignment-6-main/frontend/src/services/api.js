const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return token
    ? { "Content-Type": "application/json", Authorization: `Bearer ${token}` }
    : { "Content-Type": "application/json" };
};

const send = async (path, options = {}) => {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: getAuthHeaders(),
    ...options
  });

  if (!response.ok) {
    const message = await response.json().catch(() => ({}));
    throw new Error(message.message || "Request failed");
  }

  return response.json();
};

export const api = {
  auth: {
    signup: (data) => send("/auth/signup", { method: "POST", body: JSON.stringify(data) }),
    login: (data) => send("/auth/login", { method: "POST", body: JSON.stringify(data) }),
    me: () => send("/auth/me")
  },

  getDoctors: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return send(`/doctors${query ? `?${query}` : ""}`);
  },
  getDoctor: (id) => send(`/doctors-admin/${id}`),
  getDoctorSlots: (doctorId, date) => send(`/doctors/${doctorId}/slots?date=${date}`),
  getSuggestedSlot: (doctorId, date) => send(`/doctors/${doctorId}/suggest?date=${date}`),
  getDoctorStats: (doctorId, period = "30") => send(`/doctors/${doctorId}/stats?period=${period}`),
  getSpecializations: () => send("/doctors-admin/specializations"),

  getAppointments: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return send(`/appointments?${query}`);
  },
  getAppointment: (id) => send(`/appointments/${id}`),
  createAppointment: (payload) =>
    send("/appointments", { method: "POST", body: JSON.stringify(payload) }),
  cancelAppointment: (id) =>
    send(`/appointments/${id}`, { method: "DELETE" }),
  rescheduleAppointment: (id, data) =>
    send(`/appointments/${id}/reschedule`, { method: "PUT", body: JSON.stringify(data) }),

  reviews: {
    getByDoctor: (doctorId, params = {}) => {
      const query = new URLSearchParams(params).toString();
      return send(`/reviews/doctor/${doctorId}${query ? `?${query}` : ""}`);
    },
    create: (data) => send("/reviews", { method: "POST", body: JSON.stringify(data) }),
    delete: (id) => send(`/reviews/${id}`, { method: "DELETE" })
  },

  notifications: {
    getAll: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return send(`/notifications${query ? `?${query}` : ""}`);
    },
    markRead: (id) => send(`/notifications/${id}/read`, { method: "PATCH" }),
    markAllRead: () => send("/notifications/read-all", { method: "PATCH" }),
    delete: (id) => send(`/notifications/${id}`, { method: "DELETE" })
  },

  favorites: {
    getAll: () => send("/favorites"),
    add: (doctorId) => send(`/favorites/${doctorId}`, { method: "POST" }),
    remove: (doctorId) => send(`/favorites/${doctorId}`, { method: "DELETE" }),
    check: (doctorId) => send(`/favorites/check/${doctorId}`)
  },

  profile: {
    get: () => send("/users/profile"),
    update: (data) => send("/users/profile", { method: "PUT", body: JSON.stringify(data) }),
    changePassword: (data) => send("/users/change-password", { method: "PUT", body: JSON.stringify(data) })
  },

  admin: {
    getStats: () => send("/admin/stats"),
    getDoctorPerformance: () => send("/admin/doctor-performance"),
    updateAppointmentStatus: (id, status) =>
      send(`/admin/appointments/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      }),
    getUsers: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return send(`/users/users${query ? `?${query}` : ""}`);
    },
    deleteUser: (id) => send(`/users/users/${id}`, { method: "DELETE" }),
    getDoctors: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return send(`/doctors${query ? `?${query}` : ""}`);
    },
    createDoctor: (data) => send("/doctors-admin", { method: "POST", body: JSON.stringify(data) }),
    updateDoctor: (id, data) => send(`/doctors-admin/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    deleteDoctor: (id) => send(`/doctors-admin/${id}`, { method: "DELETE" })
  }
};
