/**
 * Functional tests — Admin leave management endpoints
 *
 * Requires a running AdonisJS server + connected database.
 * Run with:  node ace test functional
 */

import { test } from '@japa/runner'
import User from 'App/Models/User'
import LeaveRequest from 'App/Models/LeaveRequest'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function createUserAndLogin(
  client: any,
  opts: { name: string; email: string; password: string; role: 'employee' | 'admin' }
): Promise<{ token: string; userId: string }> {
  const user = await User.create({
    name: opts.name,
    email: opts.email,
    password: opts.password,
    role: opts.role,
  })

  const loginRes = await client.post('/api/auth/login').json({
    email: opts.email,
    password: opts.password,
  })

  const token: string = loginRes.body().token
  return { token, userId: user.id as string }
}

async function createPendingLeave(userId: string): Promise<LeaveRequest> {
  return LeaveRequest.create({
    userId,
    startDate: '2026-09-01' as any,
    endDate: '2026-09-05' as any,
    reason: 'Annual leave',
    status: 'pending',
  })
}

// ---------------------------------------------------------------------------
// GET /api/admin/leaves
// ---------------------------------------------------------------------------

test.group('AdminLeaves — GET /api/admin/leaves', (group) => {
  group.each.setup(async () => {
    await LeaveRequest.query().delete()
    await User.query().delete()
  })

  test('returns 200 with all leave requests when called by admin', async ({ client, assert }) => {
    const { token: adminToken } = await createUserAndLogin(client, {
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'adminpass',
      role: 'admin',
    })

    const { userId: empId } = await createUserAndLogin(client, {
      name: 'Employee One',
      email: 'emp1@example.com',
      password: 'emppass1',
      role: 'employee',
    })

    await createPendingLeave(empId)

    const response = await client
      .get('/api/admin/leaves')
      .header('Authorization', `Bearer ${adminToken}`)

    response.assertStatus(200)
    const body = response.body()
    assert.isArray(body.leaves)
    assert.isAtLeast(body.leaves.length, 1)
  })

  test('returns 403 when employee tries to access admin route', async ({ client }) => {
    const { token: empToken } = await createUserAndLogin(client, {
      name: 'Employee Forbidden',
      email: 'empforbid@example.com',
      password: 'pass1234',
      role: 'employee',
    })

    const response = await client
      .get('/api/admin/leaves')
      .header('Authorization', `Bearer ${empToken}`)

    response.assertStatus(403)
  })

  test('returns 401 when no token is provided', async ({ client }) => {
    const response = await client.get('/api/admin/leaves')
    response.assertStatus(401)
  })

  test('returns filtered list when status query param is provided', async ({ client, assert }) => {
    const { token: adminToken } = await createUserAndLogin(client, {
      name: 'Admin Filter',
      email: 'adminfilter@example.com',
      password: 'adminpass',
      role: 'admin',
    })

    const { userId: empId } = await createUserAndLogin(client, {
      name: 'Employee Filter',
      email: 'empfilter@example.com',
      password: 'emppass',
      role: 'employee',
    })

    await createPendingLeave(empId)

    const response = await client
      .get('/api/admin/leaves?status=pending')
      .header('Authorization', `Bearer ${adminToken}`)

    response.assertStatus(200)
    const body = response.body()
    assert.isArray(body.leaves)
    body.leaves.forEach((leave: any) => {
      assert.equal(leave.status, 'pending')
    })
  })
})

// ---------------------------------------------------------------------------
// GET /api/admin/leaves/:id
// ---------------------------------------------------------------------------

test.group('AdminLeaves — GET /api/admin/leaves/:id', (group) => {
  group.each.setup(async () => {
    await LeaveRequest.query().delete()
    await User.query().delete()
  })

  test('returns 200 with leave details when called by admin', async ({ client, assert }) => {
    const { token: adminToken } = await createUserAndLogin(client, {
      name: 'Admin Show',
      email: 'adminshow@example.com',
      password: 'adminpass',
      role: 'admin',
    })

    const { userId: empId } = await createUserAndLogin(client, {
      name: 'Employee Show',
      email: 'empshow@example.com',
      password: 'emppass',
      role: 'employee',
    })

    const leave = await createPendingLeave(empId)

    const response = await client
      .get(`/api/admin/leaves/${leave.id}`)
      .header('Authorization', `Bearer ${adminToken}`)

    response.assertStatus(200)
    const body = response.body()
    assert.exists(body.leave)
    assert.equal(body.leave.reason, 'Annual leave')
  })

  test('returns 404 when leave does not exist', async ({ client }) => {
    const { token: adminToken } = await createUserAndLogin(client, {
      name: 'Admin 404',
      email: 'admin404@example.com',
      password: 'adminpass',
      role: 'admin',
    })

    const response = await client
      .get('/api/admin/leaves/00000000-0000-0000-0000-000000000000')
      .header('Authorization', `Bearer ${adminToken}`)

    response.assertStatus(404)
  })

  test('returns 403 when employee tries to access admin show route', async ({ client }) => {
    const { token: empToken } = await createUserAndLogin(client, {
      name: 'Employee Show Forbidden',
      email: 'empshowforbid@example.com',
      password: 'pass1234',
      role: 'employee',
    })

    const response = await client
      .get('/api/admin/leaves/some-id')
      .header('Authorization', `Bearer ${empToken}`)

    response.assertStatus(403)
  })
})

// ---------------------------------------------------------------------------
// PATCH /api/admin/leaves/:id
// ---------------------------------------------------------------------------

test.group('AdminLeaves — PATCH /api/admin/leaves/:id', (group) => {
  group.each.setup(async () => {
    await LeaveRequest.query().delete()
    await User.query().delete()
  })

  test('returns 200 when admin approves a pending leave', async ({ client, assert }) => {
    const { token: adminToken } = await createUserAndLogin(client, {
      name: 'Admin Approve',
      email: 'adminapprove@example.com',
      password: 'adminpass',
      role: 'admin',
    })

    const { userId: empId } = await createUserAndLogin(client, {
      name: 'Employee Approve',
      email: 'empapprove@example.com',
      password: 'emppass',
      role: 'employee',
    })

    const leave = await createPendingLeave(empId)

    const response = await client
      .patch(`/api/admin/leaves/${leave.id}`)
      .header('Authorization', `Bearer ${adminToken}`)
      .json({ status: 'approved' })

    response.assertStatus(200)
    const body = response.body()
    assert.exists(body.leave)
    assert.equal(body.leave.status, 'approved')
  })

  test('returns 200 when admin rejects a pending leave', async ({ client, assert }) => {
    const { token: adminToken } = await createUserAndLogin(client, {
      name: 'Admin Reject',
      email: 'adminreject@example.com',
      password: 'adminpass',
      role: 'admin',
    })

    const { userId: empId } = await createUserAndLogin(client, {
      name: 'Employee Reject',
      email: 'empreject@example.com',
      password: 'emppass',
      role: 'employee',
    })

    const leave = await createPendingLeave(empId)

    const response = await client
      .patch(`/api/admin/leaves/${leave.id}`)
      .header('Authorization', `Bearer ${adminToken}`)
      .json({ status: 'rejected' })

    response.assertStatus(200)
    const body = response.body()
    assert.exists(body.leave)
    assert.equal(body.leave.status, 'rejected')
  })

  test('returns 409 when trying to approve an already-approved leave', async ({ client }) => {
    const { token: adminToken } = await createUserAndLogin(client, {
      name: 'Admin 409 Approve',
      email: 'admin409a@example.com',
      password: 'adminpass',
      role: 'admin',
    })

    const { userId: empId } = await createUserAndLogin(client, {
      name: 'Employee 409 Approve',
      email: 'emp409a@example.com',
      password: 'emppass',
      role: 'employee',
    })

    // Create leave already approved
    const leave = await LeaveRequest.create({
      userId: empId,
      startDate: '2026-09-10' as any,
      endDate: '2026-09-12' as any,
      reason: 'Already approved',
      status: 'approved',
    })

    const response = await client
      .patch(`/api/admin/leaves/${leave.id}`)
      .header('Authorization', `Bearer ${adminToken}`)
      .json({ status: 'approved' })

    response.assertStatus(409)
  })

  test('returns 409 when trying to reject an already-rejected leave', async ({ client }) => {
    const { token: adminToken } = await createUserAndLogin(client, {
      name: 'Admin 409 Reject',
      email: 'admin409r@example.com',
      password: 'adminpass',
      role: 'admin',
    })

    const { userId: empId } = await createUserAndLogin(client, {
      name: 'Employee 409 Reject',
      email: 'emp409r@example.com',
      password: 'emppass',
      role: 'employee',
    })

    const leave = await LeaveRequest.create({
      userId: empId,
      startDate: '2026-09-15' as any,
      endDate: '2026-09-17' as any,
      reason: 'Already rejected',
      status: 'rejected',
    })

    const response = await client
      .patch(`/api/admin/leaves/${leave.id}`)
      .header('Authorization', `Bearer ${adminToken}`)
      .json({ status: 'rejected' })

    response.assertStatus(409)
  })

  test('returns 422 when status value is invalid', async ({ client }) => {
    const { token: adminToken } = await createUserAndLogin(client, {
      name: 'Admin 422',
      email: 'admin422@example.com',
      password: 'adminpass',
      role: 'admin',
    })

    const { userId: empId } = await createUserAndLogin(client, {
      name: 'Employee 422',
      email: 'emp422@example.com',
      password: 'emppass',
      role: 'employee',
    })

    const leave = await createPendingLeave(empId)

    const response = await client
      .patch(`/api/admin/leaves/${leave.id}`)
      .header('Authorization', `Bearer ${adminToken}`)
      .json({ status: 'invalid-status' })

    response.assertStatus(422)
  })

  test('returns 403 when employee tries to update leave status', async ({ client }) => {
    const { token: empToken } = await createUserAndLogin(client, {
      name: 'Employee Patch Forbidden',
      email: 'emppatchforbid@example.com',
      password: 'pass1234',
      role: 'employee',
    })

    const response = await client
      .patch('/api/admin/leaves/some-id')
      .header('Authorization', `Bearer ${empToken}`)
      .json({ status: 'approved' })

    response.assertStatus(403)
  })

  test('returns 401 when no token is provided', async ({ client }) => {
    const response = await client
      .patch('/api/admin/leaves/some-id')
      .json({ status: 'approved' })

    response.assertStatus(401)
  })
})
