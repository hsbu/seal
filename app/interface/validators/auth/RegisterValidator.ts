import { schema, rules } from '@ioc:Adonis/Core/Validator'
import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export default class RegisterValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string({ trim: true }, [rules.required()]),
    email: schema.string({ trim: true }, [rules.required(), rules.email()]),
    password: schema.string({}, [rules.required(), rules.minLength(6)]),
  })

  public messages = {
    'name.required': 'Name is required',
    'email.required': 'Email is required',
    'email.email': 'Email must be a valid email address',
    'password.required': 'Password is required',
    'password.minLength': 'Password must be at least 6 characters',
  }
}
