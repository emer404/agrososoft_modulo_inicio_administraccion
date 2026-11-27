import api from '../axiosConfig';

export interface CrearCuentaRequest {
  nombre: string;
  apellido: string;
  correo: string;
  password: string;
}

export interface CrearCuentaResponse {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  rolId: number;
}

/** Registra una cuenta nueva para poder iniciar sesión después. */
export const crearCuenta = async (
  datos: CrearCuentaRequest,
): Promise<CrearCuentaResponse> => {
  const { data } = await api.post<CrearCuentaResponse>('/usuarios', datos);
  return data;
};
