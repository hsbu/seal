import { test } from '@japa/runner'
import { ApproveLeave } from '../../app/application/use_cases/leave/ApproveLeave'
import { LeaveRequest, LeaveStatus } from '../../app/domain/entities/LeaveRequest'
import { ILeaveRequestRepository, CreateLeaveRequestData, ListLeaveFilter } from '../../app/domain/repositories/ILeaveRequestRepository'

// ---- helpers ----

function makeLeaveRequest(overrides: Partial<LeaveRequest> = {}): LeaveRequest {
  return {
    id: 'lr-1',
    userId: 'user-1',
    startDate: new Date('2026-01-05'),
    endDate: new Date('2026-01-09'),
    reason: 'Vacation',
    attachmentUrl: null,
    status: 'pending',
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  }
}

function makeRepo(overrides: Partial<ILeaveRequestRepository> = {}): ILeaveRequestRepository {
  return {
    findById: async (_id: string) => null,
    create: async (_data: CreateLeaveRequestData) => makeLeaveRequest(),
    updateStatus: async (id: string, status: LeaveStatus) => makeLeaveRequest({ id, status }),
    listByUser: async (_userId: string) => [],
    listAll: async (_filter: ListLeaveFilter) => [],
    listActiveForUserInYear: async (_userId: string, _year: number) => [],
    ...overrides,
  }
}

// ---- tests ----

test.group('ApproveLeave', () => {
  test('throws 404 when leave request is not found', async ({ assert }) => {
    const repo = makeRepo({ findById: async () => null })
    const useCase = new ApproveLeave(repo)

    try {
      await useCase.execute('nonexistent-id')
      assert.fail('Expected error was not thrown')
    } catch (err: any) {
      assert.equal(err.message, 'Leave request not found')
      assert.equal(err.status, 404)
    }
  })

  test('throws 409 when leave request is already approved', async ({ assert }) => {
    const repo = makeRepo({
      findById: async () => makeLeaveRequest({ status: 'approved' }),
    })
    const useCase = new ApproveLeave(repo)

    try {
      await useCase.execute('lr-1')
      assert.fail('Expected error was not thrown')
    } catch (err: any) {
      assert.equal(err.message, 'Leave request has already been processed')
      assert.equal(err.status, 409)
    }
  })

  test('throws 409 when leave request is already rejected', async ({ assert }) => {
    const repo = makeRepo({
      findById: async () => makeLeaveRequest({ status: 'rejected' }),
    })
    const useCase = new ApproveLeave(repo)

    try {
      await useCase.execute('lr-1')
      assert.fail('Expected error was not thrown')
    } catch (err: any) {
      assert.equal(err.message, 'Leave request has already been processed')
      assert.equal(err.status, 409)
    }
  })

  test('calls updateStatus with approved and returns updated request', async ({ assert }) => {
    let updatedId: string | null = null
    let updatedStatus: LeaveStatus | null = null

    const repo = makeRepo({
      findById: async () => makeLeaveRequest({ id: 'lr-1', status: 'pending' }),
      updateStatus: async (id: string, status: LeaveStatus) => {
        updatedId = id
        updatedStatus = status
        return makeLeaveRequest({ id, status })
      },
    })
    const useCase = new ApproveLeave(repo)

    const result = await useCase.execute('lr-1')

    assert.equal(updatedId, 'lr-1')
    assert.equal(updatedStatus, 'approved')
    assert.equal(result.status, 'approved')
  })

  test('returns the updated leave request from repo.updateStatus', async ({ assert }) => {
    const approvedRequest = makeLeaveRequest({ id: 'lr-1', status: 'approved' })
    const repo = makeRepo({
      findById: async () => makeLeaveRequest({ id: 'lr-1', status: 'pending' }),
      updateStatus: async () => approvedRequest,
    })
    const useCase = new ApproveLeave(repo)

    const result = await useCase.execute('lr-1')

    assert.deepEqual(result, approvedRequest)
  })
})
