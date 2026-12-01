import { Perfil } from '../entities/perfil';

export const PERFIL_REPOSITORY = Symbol('PERFIL_REPOSITORY');

export interface DatosPerfil {
  nombre: string;
  apellido: string;
  telefono: string;
}

export interface PerfilRepositoryPort {
  buscarPorId(id: number): Promise<Perfil | null>;

  actualizarDatos(id: number, datos: DatosPerfil): Promise<void>;

  buscarPasswordHash(id: number): Promise<string | null>;

  actualizarPassword(id: number, passwordHash: string): Promise<void>;
}
