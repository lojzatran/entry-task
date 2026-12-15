import {randomUUID} from 'node:crypto';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import {User} from '../users/user.entity.js';

@Entity({name: 'todos'})
@Unique('uq_todos_user_key', ['userId', 'key'])
export class Todo {
  @PrimaryColumn({type: 'uuid', primaryKeyConstraintName: 'pk_todos'})
  id: string = randomUUID();

  @Column({name: 'user_id', type: 'uuid'})
  userId: string;

  @ManyToOne(() => User, {nullable: false, onDelete: 'CASCADE'})
  @JoinColumn({name: 'user_id', foreignKeyConstraintName: 'fk_todos_user'})
  user?: User;

  /** Human-readable key such as ZEN00001, unique per user. */
  @Column({type: 'varchar', length: 32})
  key: string;

  @Column({type: 'varchar', length: 255})
  title: string;

  @Column({type: 'text', nullable: true})
  description: string | null;

  @Column({type: 'boolean', default: false})
  completed: boolean;

  @CreateDateColumn({name: 'created_at', type: 'timestamptz'})
  createdAt: Date;

  @UpdateDateColumn({name: 'updated_at', type: 'timestamptz'})
  updatedAt: Date;
}
