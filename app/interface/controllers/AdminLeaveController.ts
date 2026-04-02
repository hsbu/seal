import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import UpdateLeaveStatusValidator from 'App/interface/validators/leave/UpdateLeaveStatusValidator'
import { LucidLeaveRequestRepository } from 'App/infrastructure/repositories/LucidLeaveRequestRepository'
import { ApproveLeave } from 'App/application/use_cases/leave/ApproveLeave'
import { RejectLeave } from 'App/application/use_cases/leave/RejectLeave'
import { ListLeaveRequests } from 'App/application/use_cases/leave/ListLeaveRequests'
import { GetLeaveRequest } from 'App/application/use_cases/leave/GetLeaveRequest'

export default class AdminLeaveController {
  public async index({ request, response }: HttpContextContract) {
    const status = request.qs().status as string | undefined
    const userId = request.qs().user_id as string | undefined
    const repo = new LucidLeaveRequestRepository()
    const useCase = new ListLeaveRequests(repo)
    const leaves = await useCase.execute(undefined, status as any, userId)
    return response.ok({ leaves })
  }

  public async show({ params, response, auth }: HttpContextContract) {
    const adminId = auth.use('api').user!.id as string
    const repo = new LucidLeaveRequestRepository()
    const useCase = new GetLeaveRequest(repo)
    try {
      const leave = await useCase.execute(params.id, adminId, true)
      return response.ok({ leave })
    } catch (err: any) {
      return response.status(err.status || 500).send({ message: err.message })
    }
  }

  public async update({ params, request, response }: HttpContextContract) {
    const data = await request.validate(UpdateLeaveStatusValidator)
    const repo = new LucidLeaveRequestRepository()
    try {
      let leave
      if (data.status === 'approved') {
        leave = await new ApproveLeave(repo).execute(params.id)
      } else {
        leave = await new RejectLeave(repo).execute(params.id)
      }
      return response.ok({ leave })
    } catch (err: any) {
      return response.status(err.status || 500).send({ message: err.message })
    }
  }
}
