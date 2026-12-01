import api from '../axiosConfig';
import type { PerfilBackend } from './perfilTypes';

export const getPerfil = async (): Promise<PerfilBackend> => {
  const { data } = await api.get<PerfilBackend>('/perfil');
  return data;
};
