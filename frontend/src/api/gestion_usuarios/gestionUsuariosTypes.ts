export interface UsuarioGestionBackend {
  id: number;
  nombre: string;
  apellido: string;
  nombreCompleto: string;
  correo: string;
  telefono: string;
  rolId: number;
  rol: string;
  estado: string;
  creadoEn: string;
}

export interface RolBasicoBackend {
  id: number;
  nombre: string;
}

export interface AgregarUsuarioDto {
  nombreCompleto: string;
  correo: string;
  rolId: number;
  estado: 'ACTIVO' | 'INACTIVO';
}

export interface EditarUsuarioDto {
  nombreCompleto: string;
  rolId: number;
}
