import { LeaveRequest, LeaveStatus } from '../entities/LeaveRequest'

export interface CreateLeaveRequestData {
  userId: string
  startDate: Date
  endDate: Date
  reason: string
  attachmentUrl: string | null
}

export interface ListLeaveFilter {
  userId?: string
  status?: LeaveStatus
}

export interface ILeaveRequestRepository {
  findById(id: string): Promise<LeaveRequest | null>
  create(data: CreateLeaveRequestData): Promise<LeaveRequest>
  updateStatus(id: string, status: LeaveStatus): Promise<LeaveRequest>
  listByUser(userId: string): Promise<LeaveRequest[]>
  listAll(filter: ListLeaveFilter): Promise<LeaveRequest[]>
  listActiveForUserInYear(userId: string, year: number): Promise<LeaveRequest[]>
}
