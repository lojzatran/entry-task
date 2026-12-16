import {z} from 'zod';
import type {User} from './user.entity.js';

/** Public shape of a user; never includes the password hash. */
export const userResponseSchema = z.object({id: z.uuid(), username: z.string()}).meta({id: 'User'});

export type UserResponse = z.infer<typeof userResponseSchema>;

export function toUserResponse(user: User): UserResponse {
  return {id: user.id, username: user.username};
}
