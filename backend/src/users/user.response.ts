import type {User} from './user.entity.js';

/** Public shape of a user; never includes the password hash. */
export interface UserResponse {
  id: string;
  username: string;
}

export function toUserResponse(user: User): UserResponse {
  return {id: user.id, username: user.username};
}
