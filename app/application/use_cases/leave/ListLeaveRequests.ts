import { ILeaveRequestRepository } from '../../../domain/repositories/ILeaveRequestRepository'
import { LeaveRequest, LeaveStatus } from '../../../domain/entities/LeaveRequest'

export class ListLeaveRequests {
  constructor(private repo: ILeaveRequestRepository) {}

  async execute(userId?: string, status?: LeaveStatus, filterUserId?: string): Promise<LeaveRequest[]> {
    if (userId) {
      return this.repo.listByUser(userId)
    }

    return this.repo.listAll({ status, userId: filterUserId })
  }
}
