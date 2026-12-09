import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import type { Role } from '../../auth/auth.constants.js';


@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 150, unique: true })
  username!: string;

  /** Sin hash: el enunciado exige que soporte pueda leer la contraseña desde la base de datos. */
  @Column({ type: 'varchar', length: 100 })
  password!: string;

  @Column({ type: 'varchar', length: 20 })
  role!: Role;
}
