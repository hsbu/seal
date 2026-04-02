export type LeaveStatus = 'pending' | 'approved' | 'rejected'

export interface LeaveRequest {
  id: string
  userId: string
  startDate: Date
  endDate: Date
  reason: string
  attachmentUrl: string | null
  status: LeaveStatus
  createdAt: Date
  updatedAt: Date
}
