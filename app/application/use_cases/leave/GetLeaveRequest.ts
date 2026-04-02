import { ILeaveRequestRepository } from '../../../domain/repositories/ILeaveRequestRepository'
import { LeaveRequest } from '../../../domain/entities/LeaveRequest'

export class GetLeaveRequest {
  constructor(private repo: ILeaveRequestRepository) {}

  async execute(id: string, requestingUserId: string, isAdmin: boolean): Promise<LeaveRequest> {
    const request = await this.repo.findById(id)

    if (!request) {
      const err = new Error('Leave request not found') as any
      err.status = 404
      throw err
    }

    if (!isAdmin && request.userId !== requestingUserId) {
      const err = new Error('Forbidden') as any
      err.status = 403
      throw err
    }

    return request
  }
}
