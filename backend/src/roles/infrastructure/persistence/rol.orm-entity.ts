import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { RolPermisoOrmEntity } from '../../../rol_permisos/infrastructure/persistence/rol_permiso.orm-entity';

@Entity('roles')
export class RolOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  nombre: string;

  @Column()
  descripcion: string;

  @Column()
  estado: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date | null;

  // Nota: la relación inversa con usuarios no se declara aquí porque el módulo
  // usuarios (propio de esta rama) mantiene solo la columna rolId sin relación TypeORM.
  @OneToMany(() => RolPermisoOrmEntity, (rolPermiso) => rolPermiso.rol)
  rolPermisos: RolPermisoOrmEntity[];
}
