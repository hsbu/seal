export interface SubmitLeaveDTO {
  userId: string
  startDate: Date
  endDate: Date
  reason: string
  attachmentFile?: any
}
