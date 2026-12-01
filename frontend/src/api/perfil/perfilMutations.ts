import api from '../axiosConfig';
import type {
  CambiarPasswordDto,
  EditarPerfilDto,
  PerfilBackend,
} from './perfilTypes';

export const editarPerfil = async (dto: EditarPerfilDto): Promise<PerfilBackend> => {
  const { data } = await api.patch<PerfilBackend>('/perfil', dto);
  return data;
};

export const cambiarPassword = async (dto: CambiarPasswordDto): Promise<void> => {
  await api.patch('/perfil/password', dto);
};
