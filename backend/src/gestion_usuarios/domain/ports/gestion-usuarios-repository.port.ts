import { RolBasico, UsuarioGestion } from '../entities/usuario-gestion';

export const GESTION_USUARIOS_REPOSITORY = Symbol('GESTION_USUARIOS_REPOSITORY');

export interface DatosNuevoUsuario {
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  passwordHash: string;
  rolId: number;
  estado: string;
}

export interface DatosEdicionUsuario {
  nombre: string;
  apellido: string;
  telefono: string;
  rolId: number;
}

export interface GestionUsuariosRepositoryPort {
  listar(): Promise<UsuarioGestion[]>;

  buscarPorId(id: number): Promise<UsuarioGestion | null>;

  existeCorreo(correo: string): Promise<boolean>;

  crear(datos: DatosNuevoUsuario): Promise<number>;

  actualizar(id: number, datos: DatosEdicionUsuario): Promise<void>;

  cambiarEstado(id: number, estado: string): Promise<void>;

  eliminar(id: number): Promise<void>;

  listarRoles(): Promise<RolBasico[]>;

  existeRol(id: number): Promise<boolean>;
}
