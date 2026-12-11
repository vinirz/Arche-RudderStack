export type UserRole = 'customer' | 'admin'

export interface MockUser {
  id: string
  name: string
  email: string
  password: string
  avatar: string
  /** Ausente em dados antigos: nesse caso o usuário é tratado como `customer`. */
  role?: UserRole
}

export type PublicUser = Omit<MockUser, 'password'>

export function isAdmin(user: Pick<PublicUser, 'role'> | null | undefined): boolean {
  return user?.role === 'admin'
}
