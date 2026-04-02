import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export default class RoleMiddleware {
  public async handle(
    { auth, response }: HttpContextContract,
    next: () => Promise<void>,
    guards: string[]
  ) {
    const user = auth.use('api').user!
    if (!guards.includes(user.role)) {
      return response.forbidden({ message: 'Insufficient permissions' })
    }
    await next()
  }
}
