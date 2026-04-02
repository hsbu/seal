import { IUserRepository, CreateUserData } from '../../domain/repositories/IUserRepository'
import { User } from '../../domain/entities/User'
import UserModel from '../../Models/User'

function toEntity(model: UserModel): User {
  return {
    id: model.id,
    name: model.name,
    email: model.email,
    password: model.password,
    role: model.role,
    oauthProvider: model.oauthProvider,
    oauthId: model.oauthId,
    createdAt: model.createdAt.toJSDate(),
    updatedAt: model.updatedAt.toJSDate(),
  }
}

export class LucidUserRepository implements IUserRepository {
  async findById(id: string): Promise<User | null> {
    const model = await UserModel.find(id)
    return model ? toEntity(model) : null
  }

  async findByEmail(email: string): Promise<User | null> {
    const model = await UserModel.findBy('email', email)
    return model ? toEntity(model) : null
  }

  async findByOauthId(provider: string, oauthId: string): Promise<User | null> {
    const model = await UserModel.query()
      .where('oauth_provider', provider)
      .where('oauth_id', oauthId)
      .first()
    return model ? toEntity(model) : null
  }

  async create(data: CreateUserData): Promise<User> {
    const model = await UserModel.create({
      name: data.name,
      email: data.email,
      password: data.password,
      role: data.role ?? 'employee',
      oauthProvider: data.oauthProvider ?? null,
      oauthId: data.oauthId ?? null,
    })
    return toEntity(model)
  }

  async update(id: string, data: Partial<CreateUserData>): Promise<User> {
    const model = await UserModel.findOrFail(id)
    model.merge({
      name: data.name,
      email: data.email,
      password: data.password,
      role: data.role,
      oauthProvider: data.oauthProvider,
      oauthId: data.oauthId,
    })
    await model.save()
    return toEntity(model)
  }
}
