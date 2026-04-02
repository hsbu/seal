import { User } from '../entities/User'

export interface CreateUserData {
  name: string
  email: string
  password: string | null
  role?: 'admin' | 'employee'
  oauthProvider?: string | null
  oauthId?: string | null
}

export interface IUserRepository {
  findById(id: string): Promise<User | null>
  findByEmail(email: string): Promise<User | null>
  findByOauthId(provider: string, oauthId: string): Promise<User | null>
  create(data: CreateUserData): Promise<User>
  update(id: string, data: Partial<CreateUserData>): Promise<User>
}
