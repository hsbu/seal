import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import RegisterValidator from 'App/interface/validators/auth/RegisterValidator'
import LoginValidator from 'App/interface/validators/auth/LoginValidator'
import { LucidUserRepository } from 'App/infrastructure/repositories/LucidUserRepository'
import { RegisterUser } from 'App/application/use_cases/auth/RegisterUser'
import { LoginUser } from 'App/application/use_cases/auth/LoginUser'
import { GoogleCallback } from 'App/application/use_cases/auth/GoogleCallback'

export default class AuthController {
  public async register({ request, response }: HttpContextContract) {
    const data = await request.validate(RegisterValidator)
    const repo = new LucidUserRepository()
    const useCase = new RegisterUser(repo)
    try {
      const user = await useCase.execute({ name: data.name, email: data.email, password: data.password })
      return response.created({ user })
    } catch (err: any) {
      return response.status(err.status || 500).send({ message: err.message })
    }
  }

  public async login({ request, response, auth }: HttpContextContract) {
    const data = await request.validate(LoginValidator)
    const repo = new LucidUserRepository()
    const useCase = new LoginUser(repo)
    try {
      const user = await useCase.execute({ email: data.email, password: data.password })
      const UserModel = (await import('App/Models/User')).default
      const lucidUser = await UserModel.findByOrFail('email', user.email)
      const token = await auth.use('api').generate(lucidUser)
      return response.ok({ token: token.token, user })
    } catch (err: any) {
      return response.status(err.status || 500).send({ message: err.message })
    }
  }

  public async googleRedirect({ ally }: HttpContextContract) {
    return ally.use('google').redirect()
  }

  public async googleCallback({ ally, auth, response }: HttpContextContract) {
    const google = ally.use('google')
    if (google.accessDenied() || google.stateMisMatch() || google.hasError()) {
      return response.badRequest({ message: 'OAuth error' })
    }
    const googleUser = await google.user()
    const repo = new LucidUserRepository()
    const useCase = new GoogleCallback(repo)
    try {
      const user = await useCase.execute({
        id: googleUser.id,
        email: googleUser.email!,
        name: googleUser.name,
      })
      const UserModel = (await import('App/Models/User')).default
      const lucidUser = await UserModel.findByOrFail('email', user.email)
      const token = await auth.use('api').generate(lucidUser)
      return response.ok({ token: token.token, user })
    } catch (err: any) {
      return response.status(err.status || 500).send({ message: err.message })
    }
  }
}
