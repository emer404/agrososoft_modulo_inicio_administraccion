export const CONFIGURACION_REPOSITORY = Symbol('CONFIGURACION_REPOSITORY');

export interface DatosCuenta {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
}

export interface ConfiguracionRepositoryPort {
  buscarCuenta(id: number): Promise<DatosCuenta | null>;

  buscarIdPorCorreo(correo: string): Promise<number | null>;

  actualizarNombre(id: number, nombre: string, apellido: string): Promise<void>;

  actualizarCorreo(id: number, correo: string): Promise<void>;
}
