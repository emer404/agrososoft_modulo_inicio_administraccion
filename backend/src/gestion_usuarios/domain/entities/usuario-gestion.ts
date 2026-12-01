export interface UsuarioGestionProps {
  id: number;
  nombre: string;
  apellido: string;
  nombreCompleto: string;
  correo: string;
  telefono: string;
  rolId: number;
  rol: string;
  estado: string;
  creadoEn: Date;
}

export class UsuarioGestion {
  constructor(public readonly props: UsuarioGestionProps) {}
}

export interface RolBasico {
  id: number;
  nombre: string;
}
