export interface CuentaActualizada {
  nombre: string;
  apellido: string;
  nombreCompleto: string;
  correo: string;
}

export interface CambiarCorreoDto {
  nuevoCorreo: string;
  confirmarCorreo: string;
}
