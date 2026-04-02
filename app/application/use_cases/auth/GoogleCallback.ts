import { IUserRepository } from '../../../domain/repositories/IUserRepository'
import { User } from '../../../domain/entities/User'

export interface GoogleProfile {
  id: string
  email: string
  name: string
}

export class GoogleCallback {
  constructor(private userRepo: IUserRepository) {}

  async execute(profile: GoogleProfile): Promise<User> {
    // 1. Existing OAuth user
    const byOauth = await this.userRepo.findByOauthId('google', profile.id)
    if (byOauth) return byOauth

    // 2. Existing email user — link OAuth
    const byEmail = await this.userRepo.findByEmail(profile.email)
    if (byEmail) {
      return this.userRepo.update(byEmail.id, {
        oauthProvider: 'google',
        oauthId: profile.id,
      })
    }

    // 3. New user
    return this.userRepo.create({
      name: profile.name,
      email: profile.email,
      password: null,
      role: 'employee',
      oauthProvider: 'google',
      oauthId: profile.id,
    })
  }
}
