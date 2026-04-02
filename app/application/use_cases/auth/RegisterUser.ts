import { IUserRepository } from '../../../domain/repositories/IUserRepository'
import { RegisterDTO } from '../../dtos/auth/RegisterDTO'
import { User } from '../../../domain/entities/User'

export class RegisterUser {
  constructor(private userRepo: IUserRepository) {}

  async execute(dto: RegisterDTO): Promise<User> {
    const existing = await this.userRepo.findByEmail(dto.email)
    if (existing) {
      const error = new Error('Email already in use') as any
      error.status = 409
      throw error
    }

    return this.userRepo.create({
      name: dto.name,
      email: dto.email,
      password: dto.password,
      role: 'employee',
    })
  }
}
