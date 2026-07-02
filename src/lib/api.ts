const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface FetchOptions extends RequestInit {
  token?: string;
}

async function apiFetch(path: string, options: FetchOptions = {}) {
  const { token, headers, ...rest } = options;

  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    cache: "no-store",
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.mensaje || "Ocurrió un error en la solicitud.");
  }

  return data;
}

// ----- AUTH -----
export const login = (email: string, password: string) =>
  apiFetch("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });

export const registro = (nombre: string, email: string, password: string, telefono?: string) =>
  apiFetch("/api/auth/registro", {
    method: "POST",
    body: JSON.stringify({ nombre, email, password, telefono }),
  });

// ----- PLATOS (Carta) -----
export const getPlatos = (categoria?: string) =>
  apiFetch(`/api/platos${categoria ? `?categoria=${categoria}` : ""}`);

export const getPlatosAdmin = (token: string) =>
  apiFetch("/api/platos/admin/todos", { token });

export const crearPlato = (token: string, plato: Record<string, unknown>) =>
  apiFetch("/api/platos", { method: "POST", token, body: JSON.stringify(plato) });

export const actualizarPlato = (token: string, id: number, plato: Record<string, unknown>) =>
  apiFetch(`/api/platos/${id}`, { method: "PUT", token, body: JSON.stringify(plato) });

export const eliminarPlato = (token: string, id: number) =>
  apiFetch(`/api/platos/${id}`, { method: "DELETE", token });

// ----- MESAS -----
export const getMesas = () => apiFetch("/api/mesas");

export const crearMesa = (token: string, mesa: Record<string, unknown>) =>
  apiFetch("/api/mesas", { method: "POST", token, body: JSON.stringify(mesa) });

export const actualizarMesa = (token: string, id: number, mesa: Record<string, unknown>) =>
  apiFetch(`/api/mesas/${id}`, { method: "PUT", token, body: JSON.stringify(mesa) });

export const eliminarMesa = (token: string, id: number) =>
  apiFetch(`/api/mesas/${id}`, { method: "DELETE", token });

// ----- RESERVAS -----
export const getReservas = (token: string) => apiFetch("/api/reservas", { token });

export const crearReserva = (token: string, reserva: Record<string, unknown>) =>
  apiFetch("/api/reservas", { method: "POST", token, body: JSON.stringify(reserva) });

export const cambiarEstadoReserva = (token: string, id: number, estado: string) =>
  apiFetch(`/api/reservas/${id}/estado`, {
    method: "PATCH",
    token,
    body: JSON.stringify({ estado }),
  });

export const eliminarReserva = (token: string, id: number) =>
  apiFetch(`/api/reservas/${id}`, { method: "DELETE", token });

// ----- USUARIOS (admin) -----
export const getUsuarios = (token: string) => apiFetch("/api/usuarios", { token });

export const actualizarUsuario = (token: string, id: number, usuario: Record<string, unknown>) =>
  apiFetch(`/api/usuarios/${id}`, { method: "PUT", token, body: JSON.stringify(usuario) });

export const eliminarUsuario = (token: string, id: number) =>
  apiFetch(`/api/usuarios/${id}`, { method: "DELETE", token });