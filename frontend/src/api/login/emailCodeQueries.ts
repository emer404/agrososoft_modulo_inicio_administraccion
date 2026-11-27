import api from '../axiosConfig';

export type TipoEmailCode = 'VERIFICACION' | 'RECUPERACION';

export interface SolicitarCodigoRequest {
  correo: string;
  tipo: TipoEmailCode;
}

export interface VerificarCodigoRequest extends SolicitarCodigoRequest {
  codigo: string;
}

export interface VerificarCodigoResponse {
  valido: true;
  usuarioId: number;
  tipo: TipoEmailCode;
  expiresAt: string;
  /** Token temporal (15 min) para cambiar la contraseña; solo en RECUPERACION. */
  resetToken?: string;
}

/** Pide al backend que envíe un código de 6 dígitos al correo indicado. */
export const solicitarCodigo = async (
  datos: SolicitarCodigoRequest,
): Promise<{ message: string }> => {
  const { data } = await api.post<{ message: string }>('/email-codes', datos);
  return data;
};

/** Verifica el código que el usuario recibió por correo. */
export const verificarCodigo = async (
  datos: VerificarCodigoRequest,
): Promise<VerificarCodigoResponse> => {
  const { data } = await api.post<{ data: VerificarCodigoResponse }>(
    '/email-codes/verificar',
    datos,
  );
  return data.data;
};

/** Cambia la contraseña con el token temporal obtenido al verificar el código. */
export const restablecerPassword = async (datos: {
  resetToken: string;
  nuevaPassword: string;
}): Promise<{ message: string }> => {
  const { data } = await api.post<{ message: string }>(
    '/usuarios/restablecer-password',
    datos,
  );
  return data;
};
