import { schema, rules } from '@ioc:Adonis/Core/Validator'
import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export default class SubmitLeaveValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    start_date: schema.date({ format: 'yyyy-MM-dd' }, [rules.required()]),
    end_date: schema.date({ format: 'yyyy-MM-dd' }, [rules.required()]),
    reason: schema.string({ trim: true }, [rules.required(), rules.minLength(1)]),
    attachment: schema.file.optional({
      size: '5mb',
      extnames: ['jpg', 'jpeg', 'png', 'pdf'],
    }),
  })

  public messages = {
    'start_date.required': 'Start date is required',
    'start_date.date': 'Start date must be a valid date in yyyy-MM-dd format',
    'end_date.required': 'End date is required',
    'end_date.date': 'End date must be a valid date in yyyy-MM-dd format',
    'reason.required': 'Reason is required',
    'reason.minLength': 'Reason must be at least 1 character',
    'attachment.size': 'Attachment must not exceed 5MB',
    'attachment.extnames': 'Attachment must be a jpg, jpeg, png, or pdf file',
  }
}
