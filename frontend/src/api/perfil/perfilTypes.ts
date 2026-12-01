export interface PerfilBackend {
  id: number;
  nombre: string;
  apellido: string;
  nombreCompleto: string;
  correo: string;
  telefono: string;
  rol: string;
  avatarUrl: string | null;
  equipoEnFinca: number;
}

export interface EditarPerfilDto {
  nombre: string;
  apellido: string;
  telefono: string;
}

export interface CambiarPasswordDto {
  passwordActual: string;
  passwordNueva: string;
}
