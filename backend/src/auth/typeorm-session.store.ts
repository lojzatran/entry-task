import {AuthenticationStorage, type SessionRecord, type SessionStore} from '@nestjs/authentication';
import {Injectable} from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {LessThan, type QueryDeepPartialEntity, Repository} from 'typeorm';
import {Session} from './session.entity.js';

@Injectable()
export class TypeOrmSessionStore implements SessionStore {
  constructor(
    @InjectRepository(Session) private readonly sessions: Repository<Session>,
    storage: AuthenticationStorage
  ) {
    storage.registerSource({sessions: this});
  }

  async getSession(id: string): Promise<SessionRecord | undefined> {
    const session = await this.sessions.findOneBy({id});
    return session ? toRecord(session) : undefined;
  }

  async createSession(record: SessionRecord): Promise<void> {
    // Expiry is judged by the service's clock (the record's), never the database's.
    await this.sessions.delete({expiresAt: LessThan(record.createdAt)});
    const session: Session = {
      ...record,
      mfa: record.mfa ?? null,
      metadata: record.metadata ?? null,
    };
    // insert()'s type cannot express a jsonb column of unknown values; the entity type is exact.
    await this.sessions.insert(session as QueryDeepPartialEntity<Session>);
  }

  async touchSession(id: string, lastActiveAt: Date): Promise<void> {
    // One conditional write: it never recreates a deleted session nor moves activity back.
    await this.sessions.update({id, lastActiveAt: LessThan(lastActiveAt)}, {lastActiveAt});
  }

  async deleteSession(id: string): Promise<boolean> {
    const result = await this.sessions.delete({id});
    return (result.affected ?? 0) > 0;
  }

  async listUserSessions(userId: string): Promise<SessionRecord[]> {
    return (await this.sessions.findBy({userId})).map(toRecord);
  }

  async deleteUserSessions(userId: string): Promise<void> {
    await this.sessions.delete({userId});
  }
}

/** Optional fields are left out, not null, as the store contract requires. */
function toRecord({mfa, metadata, ...session}: Session): SessionRecord {
  return {...session, ...(mfa && {mfa}), ...(metadata && {metadata})};
}
