import api from '../axiosConfig';
import type {
  AgregarUsuarioDto,
  EditarUsuarioDto,
  UsuarioGestionBackend,
} from './gestionUsuariosTypes';

export const agregarUsuario = async (dto: AgregarUsuarioDto): Promise<UsuarioGestionBackend> => {
  const { data } = await api.post<UsuarioGestionBackend>('/gestion-usuarios', dto);
  return data;
};

export const editarUsuario = async (id: number, dto: EditarUsuarioDto): Promise<UsuarioGestionBackend> => {
  const { data } = await api.patch<UsuarioGestionBackend>(`/gestion-usuarios/${id}`, dto);
  return data;
};

export const cambiarEstadoUsuario = async (id: number, estado: 'ACTIVO' | 'INACTIVO'): Promise<UsuarioGestionBackend> => {
  const { data } = await api.patch<UsuarioGestionBackend>(`/gestion-usuarios/${id}/estado`, { estado });
  return data;
};

export const eliminarUsuario = async (id: number): Promise<void> => {
  await api.delete(`/gestion-usuarios/${id}`);
};
