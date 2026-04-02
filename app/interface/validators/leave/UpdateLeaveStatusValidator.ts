import { schema, rules } from '@ioc:Adonis/Core/Validator'
import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export default class UpdateLeaveStatusValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    status: schema.string({}, [rules.required(), rules.enum(['approved', 'rejected'])]),
  })

  public messages = {
    'status.required': 'Status is required',
    'status.enum': 'Status must be either approved or rejected',
  }
}
