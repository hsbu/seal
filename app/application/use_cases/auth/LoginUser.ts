import { IUserRepository } from '../../../domain/repositories/IUserRepository'
import { LoginDTO } from '../../dtos/auth/LoginDTO'
import { User } from '../../../domain/entities/User'
import Hash from '@ioc:Adonis/Core/Hash'

export class LoginUser {
  constructor(private userRepo: IUserRepository) {}

  async execute(dto: LoginDTO): Promise<User> {
    const user = await this.userRepo.findByEmail(dto.email)

    if (!user || user.password === null) {
      const error = new Error('Invalid credentials') as any
      error.status = 401
      throw error
    }

    const valid = await Hash.verify(user.password, dto.password)
    if (!valid) {
      const error = new Error('Invalid credentials') as any
      error.status = 401
      throw error
    }

    return user
  }
}
