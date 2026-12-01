export interface PerfilProps {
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

export class Perfil {
  constructor(public readonly props: PerfilProps) {}
}
