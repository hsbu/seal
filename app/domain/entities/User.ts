export type UserRole = 'admin' | 'employee'

export interface User {
  id: string
  name: string
  email: string
  password: string | null
  role: UserRole
  oauthProvider: string | null
  oauthId: string | null
  createdAt: Date
  updatedAt: Date
}
