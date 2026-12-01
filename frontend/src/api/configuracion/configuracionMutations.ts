import api from '../axiosConfig';
import type { CambiarCorreoDto, CuentaActualizada } from './configuracionTypes';

export const cambiarNombre = async (nombreUsuario: string): Promise<CuentaActualizada> => {
  const { data } = await api.patch<CuentaActualizada>('/configuracion/nombre', { nombreUsuario });
  return data;
};

export const cambiarCorreo = async (dto: CambiarCorreoDto): Promise<CuentaActualizada> => {
  const { data } = await api.patch<CuentaActualizada>('/configuracion/correo', dto);
  return data;
};
