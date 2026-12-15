import {randomUUID} from 'node:crypto';
import {Column, CreateDateColumn, Entity, PrimaryColumn, Unique} from 'typeorm';

@Entity({name: 'users'})
@Unique('uq_users_username', ['username'])
export class User {
  @PrimaryColumn({type: 'uuid', primaryKeyConstraintName: 'pk_users'})
  id: string = randomUUID();

  @Column({type: 'varchar', length: 64})
  username: string;

  @Column({name: 'password_hash', type: 'varchar', length: 255})
  passwordHash: string;

  /** How many todos this user has ever created. Todo keys come from it, so it never goes down. */
  @Column({name: 'todo_sequence', type: 'integer', default: 0})
  todoSequence: number;

  @CreateDateColumn({name: 'created_at', type: 'timestamptz'})
  createdAt: Date;
}
