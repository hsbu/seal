export type LeaveStatusAction = 'approved' | 'rejected'

export interface UpdateLeaveStatusDTO {
  leaveRequestId: string
  status: LeaveStatusAction
}
