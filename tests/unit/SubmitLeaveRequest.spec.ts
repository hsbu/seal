import { test } from '@japa/runner'
import { SubmitLeaveRequest } from '../../app/application/use_cases/leave/SubmitLeaveRequest'
import { LeaveRequest, LeaveStatus } from '../../app/domain/entities/LeaveRequest'
import { ILeaveRequestRepository, CreateLeaveRequestData, ListLeaveFilter } from '../../app/domain/repositories/ILeaveRequestRepository'

// ---- helpers ----

function makeLeaveRequest(overrides: Partial<LeaveRequest> = {}): LeaveRequest {
  return {
    id: '1',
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
    create: async (data: CreateLeaveRequestData) =>
      makeLeaveRequest({
        userId: data.userId,
        startDate: data.startDate,
        endDate: data.endDate,
        reason: data.reason,
        attachmentUrl: data.attachmentUrl,
      }),
    updateStatus: async (id: string, status: LeaveStatus) => makeLeaveRequest({ id, status }),
    listByUser: async (_userId: string) => [],
    listAll: async (_filter: ListLeaveFilter) => [],
    listActiveForUserInYear: async (_userId: string, _year: number) => [],
    ...overrides,
  }
}

function makeMockCloudinary(url = 'https://cloudinary.com/test.jpg') {
  return {
    upload: async (_file: any) => url,
  }
}

// ---- tests ----

test.group('SubmitLeaveRequest', () => {
  test('throws 422 when endDate is before startDate', async ({ assert }) => {
    const repo = makeRepo()
    const cloudinary = makeMockCloudinary()
    const useCase = new SubmitLeaveRequest(repo, cloudinary as any)

    try {
      await useCase.execute({
        userId: 'user-1',
        startDate: new Date('2026-01-10'),
        endDate: new Date('2026-01-05'),
        reason: 'Test',
      })
      assert.fail('Expected error was not thrown')
    } catch (err: any) {
      assert.equal(err.message, 'end_date must be on or after start_date')
      assert.equal(err.status, 422)
    }
  })

  test('accepts same day (startDate equals endDate)', async ({ assert }) => {
    const repo = makeRepo()
    const cloudinary = makeMockCloudinary()
    const useCase = new SubmitLeaveRequest(repo, cloudinary as any)

    // Monday 2026-01-05 = 1 working day
    const result = await useCase.execute({
      userId: 'user-1',
      startDate: new Date('2026-01-05'),
      endDate: new Date('2026-01-05'),
      reason: 'Single day',
    })

    assert.equal(result.userId, 'user-1')
    assert.equal(result.reason, 'Single day')
  })

  test('throws 422 when leave quota is exceeded', async ({ assert }) => {
    // existing: 10 working days (Mon 2026-01-05 to Fri 2026-01-16)
    const existingRequest = makeLeaveRequest({
      startDate: new Date('2026-01-05'),
      endDate: new Date('2026-01-16'),
    })
    const repo = makeRepo({
      listActiveForUserInYear: async () => [existingRequest],
    })
    const cloudinary = makeMockCloudinary()
    const useCase = new SubmitLeaveRequest(repo, cloudinary as any)

    // requesting 3 more working days (Mon-Wed 2026-01-19 to 2026-01-21) => 10+3=13 > 12
    try {
      await useCase.execute({
        userId: 'user-1',
        startDate: new Date('2026-01-19'),
        endDate: new Date('2026-01-21'),
        reason: 'Vacation',
      })
      assert.fail('Expected error was not thrown')
    } catch (err: any) {
      assert.equal(
        err.message,
        'Leave quota exceeded. You have used or pending 10 of 12 working days this year.'
      )
      assert.equal(err.status, 422)
    }
  })

  test('allows request when exactly at quota limit (used + requested = 12)', async ({ assert }) => {
    // existing: 10 working days
    const existingRequest = makeLeaveRequest({
      startDate: new Date('2026-01-05'),
      endDate: new Date('2026-01-16'),
    })
    const repo = makeRepo({
      listActiveForUserInYear: async () => [existingRequest],
    })
    const cloudinary = makeMockCloudinary()
    const useCase = new SubmitLeaveRequest(repo, cloudinary as any)

    // requesting 2 more working days (Mon-Tue 2026-01-19 to 2026-01-20) => 10+2=12
    const result = await useCase.execute({
      userId: 'user-1',
      startDate: new Date('2026-01-19'),
      endDate: new Date('2026-01-20'),
      reason: 'Two more days',
    })

    assert.equal(result.userId, 'user-1')
  })

  test('calls cloudinary.upload when attachmentFile is provided and stores returned URL', async ({
    assert,
  }) => {
    const repo = makeRepo()
    let uploadedFile: any = null
    const cloudinary = {
      upload: async (file: any) => {
        uploadedFile = file
        return 'https://cloudinary.com/uploaded.jpg'
      },
    }
    const useCase = new SubmitLeaveRequest(repo, cloudinary as any)
    const fakeFile = { tmpPath: '/tmp/fakefile.pdf' }

    const result = await useCase.execute({
      userId: 'user-1',
      startDate: new Date('2026-01-05'),
      endDate: new Date('2026-01-09'),
      reason: 'Attachment test',
      attachmentFile: fakeFile,
    })

    assert.deepEqual(uploadedFile, fakeFile)
    assert.equal(result.attachmentUrl, 'https://cloudinary.com/uploaded.jpg')
  })

  test('does not call cloudinary when no attachmentFile provided', async ({ assert }) => {
    let uploadCalled = false
    const cloudinary = {
      upload: async (_file: any) => {
        uploadCalled = true
        return 'https://cloudinary.com/test.jpg'
      },
    }
    const repo = makeRepo()
    const useCase = new SubmitLeaveRequest(repo, cloudinary as any)

    await useCase.execute({
      userId: 'user-1',
      startDate: new Date('2026-01-05'),
      endDate: new Date('2026-01-09'),
      reason: 'No attachment',
    })

    assert.isFalse(uploadCalled)
  })

  test('rethrows cloudinary upload errors as-is', async ({ assert }) => {
    const cloudinaryError = new Error('Cloudinary upload failed') as any
    cloudinaryError.status = 500
    const cloudinary = {
      upload: async (_file: any) => {
        throw cloudinaryError
      },
    }
    const repo = makeRepo()
    const useCase = new SubmitLeaveRequest(repo, cloudinary as any)

    try {
      await useCase.execute({
        userId: 'user-1',
        startDate: new Date('2026-01-05'),
        endDate: new Date('2026-01-09'),
        reason: 'Cloudinary fail',
        attachmentFile: { tmpPath: '/tmp/file.pdf' },
      })
      assert.fail('Expected error was not thrown')
    } catch (err: any) {
      assert.equal(err, cloudinaryError)
      assert.equal(err.message, 'Cloudinary upload failed')
    }
  })

  test('passes correct data to repo.create', async ({ assert }) => {
    let createdData: CreateLeaveRequestData | null = null
    const repo = makeRepo({
      create: async (data: CreateLeaveRequestData) => {
        createdData = data
        return makeLeaveRequest({
          userId: data.userId,
          startDate: data.startDate,
          endDate: data.endDate,
          reason: data.reason,
          attachmentUrl: data.attachmentUrl,
        })
      },
    })
    const cloudinary = makeMockCloudinary()
    const useCase = new SubmitLeaveRequest(repo, cloudinary as any)

    const start = new Date('2026-01-05')
    const end = new Date('2026-01-09')

    await useCase.execute({
      userId: 'user-42',
      startDate: start,
      endDate: end,
      reason: 'Annual leave',
    })

    assert.isNotNull(createdData)
    assert.equal(createdData!.userId, 'user-42')
    assert.equal(createdData!.reason, 'Annual leave')
    assert.isNull(createdData!.attachmentUrl)
  })
})
