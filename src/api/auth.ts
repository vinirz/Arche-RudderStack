import usersData from '../data/users.json'
import { readList, STORE_KEYS } from '../lib/localStore'
import type { MockUser, PublicUser } from '../types/user'

const SIMULATED_DELAY = 450

function delay<T>(value: T, ms = SIMULATED_DELAY): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}

export function listUsers(): MockUser[] {
  return readList<MockUser>(STORE_KEYS.users, () => usersData as MockUser[])
}

export function toPublicUser(user: MockUser): PublicUser {
  const { password: _password, ...publicUser } = user
  return publicUser
}

export class InvalidCredentialsError extends Error {
  constructor() {
    super('E-mail ou senha incorretos.')
    this.name = 'InvalidCredentialsError'
  }
}

export async function login(email: string, password: string): Promise<PublicUser> {
  const normalizedEmail = email.trim().toLowerCase()
  const user = listUsers().find((u) => u.email.toLowerCase() === normalizedEmail)

  if (!user || user.password !== password) {
    await delay(null, 300)
    throw new InvalidCredentialsError()
  }

  return delay(toPublicUser(user))
}
