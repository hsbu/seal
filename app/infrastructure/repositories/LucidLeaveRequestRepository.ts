import {
  ILeaveRequestRepository,
  CreateLeaveRequestData,
  ListLeaveFilter,
} from '../../domain/repositories/ILeaveRequestRepository'
import { LeaveRequest, LeaveStatus } from '../../domain/entities/LeaveRequest'
import LeaveRequestModel from '../../Models/LeaveRequest'
import { DateTime } from 'luxon'

function toEntity(model: LeaveRequestModel): LeaveRequest {
  return {
    id: model.id,
    userId: model.userId,
    startDate: model.startDate.toJSDate(),
    endDate: model.endDate.toJSDate(),
    reason: model.reason,
    attachmentUrl: model.attachmentUrl,
    status: model.status,
    createdAt: model.createdAt.toJSDate(),
    updatedAt: model.updatedAt.toJSDate(),
  }
}

export class LucidLeaveRequestRepository implements ILeaveRequestRepository {
  async findById(id: string): Promise<LeaveRequest | null> {
    const model = await LeaveRequestModel.find(id)
    return model ? toEntity(model) : null
  }

  async create(data: CreateLeaveRequestData): Promise<LeaveRequest> {
    const model = await LeaveRequestModel.create({
      userId: data.userId,
      startDate: DateTime.fromJSDate(data.startDate),
      endDate: DateTime.fromJSDate(data.endDate),
      reason: data.reason,
      attachmentUrl: data.attachmentUrl,
    })
    return toEntity(model)
  }

  async updateStatus(id: string, status: LeaveStatus): Promise<LeaveRequest> {
    const model = await LeaveRequestModel.findOrFail(id)
    model.status = status
    await model.save()
    return toEntity(model)
  }

  async listByUser(userId: string): Promise<LeaveRequest[]> {
    const models = await LeaveRequestModel.query().where('user_id', userId).orderBy('created_at', 'desc')
    return models.map(toEntity)
  }

  async listAll(filter: ListLeaveFilter): Promise<LeaveRequest[]> {
    const query = LeaveRequestModel.query().orderBy('created_at', 'desc')
    if (filter.userId) query.where('user_id', filter.userId)
    if (filter.status) query.where('status', filter.status)
    return (await query).map(toEntity)
  }

  async listActiveForUserInYear(userId: string, year: number): Promise<LeaveRequest[]> {
    const models = await LeaveRequestModel.query()
      .where('user_id', userId)
      .whereIn('status', ['pending', 'approved'])
      .whereRaw('EXTRACT(YEAR FROM start_date) = ?', [year])
      .orderBy('start_date', 'asc')
    return models.map(toEntity)
  }
}
