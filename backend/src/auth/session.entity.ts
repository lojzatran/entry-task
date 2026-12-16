import type {MfaState} from '@nestjs/authentication';
import {Column, Entity, Index, PrimaryColumn} from 'typeorm';

/**
 * Implemented according to node_modules/@nestjs/authentication/dist/interfaces/session-store.interface.d.ts
 */
@Entity({name: 'sessions'})
@Index('ix_sessions_user_id', ['userId'])
export class Session {
  @PrimaryColumn({type: 'varchar', length: 64, primaryKeyConstraintName: 'pk_sessions'})
  id: string;

  @Column({name: 'user_id', type: 'varchar', length: 64})
  userId: string;

  @Column({name: 'created_at', type: 'timestamptz'})
  createdAt: Date;

  @Column({name: 'expires_at', type: 'timestamptz'})
  expiresAt: Date;

  @Column({name: 'last_active_at', type: 'timestamptz'})
  lastActiveAt: Date;

  @Column({type: 'varchar', length: 16, nullable: true})
  mfa: MfaState | null;

  @Column({type: 'jsonb', nullable: true})
  metadata: Record<string, unknown> | null;
}
