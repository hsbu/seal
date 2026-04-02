import { ILeaveRequestRepository } from '../../../domain/repositories/ILeaveRequestRepository'
import { LeaveRequest } from '../../../domain/entities/LeaveRequest'

export class ApproveLeave {
  constructor(private repo: ILeaveRequestRepository) {}

  async execute(id: string): Promise<LeaveRequest> {
    const request = await this.repo.findById(id)

    if (!request) {
      const err = new Error('Leave request not found') as any
      err.status = 404
      throw err
    }

    if (request.status !== 'pending') {
      const err = new Error('Leave request has already been processed') as any
      err.status = 409
      throw err
    }

    return this.repo.updateStatus(id, 'approved')
  }
}
