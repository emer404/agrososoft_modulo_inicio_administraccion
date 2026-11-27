import axios from 'axios';

/**
 * Instancia global de Axios para Agrosoft.
 *
 * `withCredentials` permite que el navegador envíe y reciba la cookie
 * HttpOnly de sesión, que es la única portadora del JWT.
 */
const api = axios.create({
  baseURL: 'http://localhost:3000',
  timeout: 10_000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

export default api;
