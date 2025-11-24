// Detectar si estamos en producción o desarrollo
const isProduction = window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1';
const API_BASE_URL = isProduction 
  ? 'https://lidutech.net/api'  // URL de producción
  : '/api';  // URL de desarrollo (proxy de Vite)

interface LoginResponse {
  token: string;
  user: {
    id: string;
    username: string;
    email: string;
    role: string;
  };
  message: string;
}

interface VerifyResponse {
  user: {
    id: string;
    username: string;
    email: string;
    role: string;
  };
  valid: boolean;
}

export const login = async (username: string, password: string): Promise<LoginResponse> => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: 'Error al iniciar sesión' }));
    throw new Error(errorData.message || `Error ${response.status}: ${response.statusText}`);
  }

  return response.json();
};

export const verifyToken = async (token: string): Promise<VerifyResponse> => {
  const response = await fetch(`${API_BASE_URL}/auth/verify`, {
    method: 'GET',
    headers: { 
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json' 
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: 'Token inválido' }));
    throw new Error(errorData.message || 'Token inválido');
  }

  return response.json();
};

export { API_BASE_URL };

