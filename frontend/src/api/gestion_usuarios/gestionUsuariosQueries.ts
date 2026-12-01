import api from '../axiosConfig';
import type { RolBasicoBackend, UsuarioGestionBackend } from './gestionUsuariosTypes';

export const getUsuarios = async (): Promise<UsuarioGestionBackend[]> => {
  const { data } = await api.get<UsuarioGestionBackend[]>('/gestion-usuarios');
  return data;
};

export const getRoles = async (): Promise<RolBasicoBackend[]> => {
  const { data } = await api.get<RolBasicoBackend[]>('/gestion-usuarios/roles');
  return data;
};
