import { ILeaveRequestRepository } from '../../../domain/repositories/ILeaveRequestRepository'
import { LeaveRequest } from '../../../domain/entities/LeaveRequest'
import { SubmitLeaveDTO } from '../../dtos/leave/SubmitLeaveDTO'
import { workingDays } from '../../helpers/workingDays'
import { CloudinaryService } from '../../../infrastructure/services/CloudinaryService'

export class SubmitLeaveRequest {
  constructor(
    private repo: ILeaveRequestRepository,
    private cloudinary: Pick<CloudinaryService, 'upload'>
  ) {}

  async execute(dto: SubmitLeaveDTO): Promise<LeaveRequest> {
    const startDate = new Date(dto.startDate)
    const endDate = new Date(dto.endDate)

    if (endDate < startDate) {
      const err = new Error('end_date must be on or after start_date') as any
      err.status = 422
      throw err
    }

    const requestedDays = workingDays(startDate, endDate)

    const currentYear = new Date().getFullYear()
    const activeRequests = await this.repo.listActiveForUserInYear(dto.userId, currentYear)

    let usedDays = 0
    for (const req of activeRequests) {
      usedDays += workingDays(new Date(req.startDate), new Date(req.endDate))
    }

    if (usedDays + requestedDays > 12) {
      const err = new Error(
        `Leave quota exceeded. You have used or pending ${usedDays} of 12 working days this year.`
      ) as any
      err.status = 422
      throw err
    }

    let attachmentUrl: string | null = null
    if (dto.attachmentFile) {
      attachmentUrl = await this.cloudinary.upload(dto.attachmentFile)
    }

    return this.repo.create({
      userId: dto.userId,
      startDate,
      endDate,
      reason: dto.reason,
      attachmentUrl,
    })
  }
}
