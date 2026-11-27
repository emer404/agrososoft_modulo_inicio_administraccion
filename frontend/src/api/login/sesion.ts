import api from '../axiosConfig';
import type { LoginResponse, UsuarioSesion } from './loginTypes';

const USUARIO_KEY = 'agrosoft_usuario';
// Clave usada por versiones anteriores que guardaban el JWT en localStorage.
const TOKEN_LEGACY_KEY = 'agrosoft_token';

/**
 * Sesión del frontend.
 *
 * El JWT vive en una cookie HttpOnly emitida por el backend: este módulo
 * nunca guarda ni lee el token. En localStorage solo queda el perfil público
 * del usuario, que no sirve para autenticarse.
 */
export const guardarSesion = ({ usuario }: LoginResponse) => {
  localStorage.removeItem(TOKEN_LEGACY_KEY);
  localStorage.setItem(USUARIO_KEY, JSON.stringify(usuario));
};

export const obtenerUsuario = (): UsuarioSesion | null => {
  const guardado = localStorage.getItem(USUARIO_KEY);
  if (!guardado) return null;

  try {
    return JSON.parse(guardado) as UsuarioSesion;
  } catch {
    return null;
  }
};

export const cerrarSesion = async () => {
  try {
    await api.post('/login/logout');
  } catch {
    // Si el backend no responde, igual se limpia la sesión local.
  } finally {
    localStorage.removeItem(USUARIO_KEY);
    localStorage.removeItem(TOKEN_LEGACY_KEY);
  }
};
