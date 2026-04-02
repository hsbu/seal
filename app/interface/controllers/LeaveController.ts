import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import SubmitLeaveValidator from 'App/interface/validators/leave/SubmitLeaveValidator'
import { LucidLeaveRequestRepository } from 'App/infrastructure/repositories/LucidLeaveRequestRepository'
import { CloudinaryService } from 'App/infrastructure/services/CloudinaryService'
import { SubmitLeaveRequest } from 'App/application/use_cases/leave/SubmitLeaveRequest'
import { ListLeaveRequests } from 'App/application/use_cases/leave/ListLeaveRequests'
import { GetLeaveRequest } from 'App/application/use_cases/leave/GetLeaveRequest'

export default class LeaveController {
  public async store({ request, response, auth }: HttpContextContract) {
    const data = await request.validate(SubmitLeaveValidator)
    const userId = auth.use('api').user!.id as string
    const repo = new LucidLeaveRequestRepository()
    const cloudinary = new CloudinaryService()
    const useCase = new SubmitLeaveRequest(repo, cloudinary)
    try {
      const leave = await useCase.execute({
        userId,
        startDate: data.start_date.toJSDate(),
        endDate: data.end_date.toJSDate(),
        reason: data.reason,
        attachmentFile: data.attachment,
      })
      return response.created({ leave })
    } catch (err: any) {
      return response.status(err.status || 500).send({ message: err.message })
    }
  }

  public async index({ response, auth }: HttpContextContract) {
    const userId = auth.use('api').user!.id as string
    const repo = new LucidLeaveRequestRepository()
    const useCase = new ListLeaveRequests(repo)
    const leaves = await useCase.execute(userId)
    return response.ok({ leaves })
  }

  public async show({ params, response, auth }: HttpContextContract) {
    const userId = auth.use('api').user!.id as string
    const repo = new LucidLeaveRequestRepository()
    const useCase = new GetLeaveRequest(repo)
    try {
      const leave = await useCase.execute(params.id, userId, false)
      return response.ok({ leave })
    } catch (err: any) {
      return response.status(err.status || 500).send({ message: err.message })
    }
  }
}
