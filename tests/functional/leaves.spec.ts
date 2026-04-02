/**
 * Functional tests — Employee leave endpoints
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

/**
 * Creates a user in the DB and returns a bearer token by logging in via HTTP.
 * The @beforeSave hook on User hashes the password, so we store the plain-text
 * password separately for login.
 */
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

// ---------------------------------------------------------------------------
// POST /api/leaves
// ---------------------------------------------------------------------------

test.group('Leaves — POST /api/leaves', (group) => {
  group.each.setup(async () => {
    await LeaveRequest.query().delete()
    await User.query().delete()
  })

  test('returns 201 with created leave on valid payload', async ({ client, assert }) => {
    const { token } = await createUserAndLogin(client, {
      name: 'Employee One',
      email: 'emp1@example.com',
      password: 'pass1234',
      role: 'employee',
    })

    const response = await client
      .post('/api/leaves')
      .header('Authorization', `Bearer ${token}`)
      .json({
        start_date: '2026-05-01',
        end_date: '2026-05-03',
        reason: 'Family vacation',
      })

    response.assertStatus(201)
    const body = response.body()
    assert.exists(body.leave, 'Response should include leave object')
    assert.equal(body.leave.status, 'pending')
    assert.equal(body.leave.reason, 'Family vacation')
  })

  test('returns 422 when required fields are missing', async ({ client }) => {
    const { token } = await createUserAndLogin(client, {
      name: 'Employee Two',
      email: 'emp2@example.com',
      password: 'pass1234',
      role: 'employee',
    })

    const response = await client
      .post('/api/leaves')
      .header('Authorization', `Bearer ${token}`)
      .json({
        // start_date and end_date missing
        reason: 'Need time off',
      })

    response.assertStatus(422)
  })

  test('returns 401 when no bearer token is provided', async ({ client }) => {
    const response = await client.post('/api/leaves').json({
      start_date: '2026-05-01',
      end_date: '2026-05-03',
      reason: 'Vacation',
    })

    response.assertStatus(401)
  })

  test('returns 403 when admin tries to submit a leave (employee-only route)', async ({ client }) => {
    const { token } = await createUserAndLogin(client, {
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'pass1234',
      role: 'admin',
    })

    const response = await client
      .post('/api/leaves')
      .header('Authorization', `Bearer ${token}`)
      .json({
        start_date: '2026-05-01',
        end_date: '2026-05-03',
        reason: 'Admin leave attempt',
      })

    response.assertStatus(403)
  })
})

// ---------------------------------------------------------------------------
// GET /api/leaves
// ---------------------------------------------------------------------------

test.group('Leaves — GET /api/leaves', (group) => {
  group.each.setup(async () => {
    await LeaveRequest.query().delete()
    await User.query().delete()
  })

  test('returns 200 with array of own leaves', async ({ client, assert }) => {
    const { token, userId } = await createUserAndLogin(client, {
      name: 'Employee List',
      email: 'emplist@example.com',
      password: 'pass1234',
      role: 'employee',
    })

    // Create a leave directly in DB
    await LeaveRequest.create({
      userId,
      startDate: '2026-06-01' as any,
      endDate: '2026-06-05' as any,
      reason: 'Summer break',
      status: 'pending',
    })

    const response = await client
      .get('/api/leaves')
      .header('Authorization', `Bearer ${token}`)

    response.assertStatus(200)
    const body = response.body()
    assert.isArray(body.leaves)
    assert.isAtLeast(body.leaves.length, 1)
  })

  test('returns 200 with empty array when user has no leaves', async ({ client, assert }) => {
    const { token } = await createUserAndLogin(client, {
      name: 'Employee Empty',
      email: 'empempty@example.com',
      password: 'pass1234',
      role: 'employee',
    })

    const response = await client
      .get('/api/leaves')
      .header('Authorization', `Bearer ${token}`)

    response.assertStatus(200)
    const body = response.body()
    assert.isArray(body.leaves)
    assert.equal(body.leaves.length, 0)
  })

  test('returns 401 when no bearer token is provided', async ({ client }) => {
    const response = await client.get('/api/leaves')
    response.assertStatus(401)
  })
})

// ---------------------------------------------------------------------------
// GET /api/leaves/:id
// ---------------------------------------------------------------------------

test.group('Leaves — GET /api/leaves/:id', (group) => {
  group.each.setup(async () => {
    await LeaveRequest.query().delete()
    await User.query().delete()
  })

  test('returns 200 with leave details for own leave', async ({ client, assert }) => {
    const { token, userId } = await createUserAndLogin(client, {
      name: 'Employee Show',
      email: 'empshow@example.com',
      password: 'pass1234',
      role: 'employee',
    })

    const leave = await LeaveRequest.create({
      userId,
      startDate: '2026-07-01' as any,
      endDate: '2026-07-03' as any,
      reason: 'Rest',
      status: 'pending',
    })

    const response = await client
      .get(`/api/leaves/${leave.id}`)
      .header('Authorization', `Bearer ${token}`)

    response.assertStatus(200)
    const body = response.body()
    assert.exists(body.leave)
    assert.equal(body.leave.reason, 'Rest')
  })

  test('returns 404 when leave does not exist', async ({ client }) => {
    const { token } = await createUserAndLogin(client, {
      name: 'Employee 404',
      email: 'emp404@example.com',
      password: 'pass1234',
      role: 'employee',
    })

    const response = await client
      .get('/api/leaves/00000000-0000-0000-0000-000000000000')
      .header('Authorization', `Bearer ${token}`)

    response.assertStatus(404)
  })

  test('returns 403 when requesting another user\'s leave', async ({ client }) => {
    // Create owner of the leave
    const owner = await User.create({
      name: 'Owner User',
      email: 'owner@example.com',
      password: 'pass1234',
      role: 'employee',
    })

    const leave = await LeaveRequest.create({
      userId: owner.id,
      startDate: '2026-08-01' as any,
      endDate: '2026-08-02' as any,
      reason: 'Owner leave',
      status: 'pending',
    })

    // Login as a different employee
    const { token } = await createUserAndLogin(client, {
      name: 'Other Employee',
      email: 'other@example.com',
      password: 'pass1234',
      role: 'employee',
    })

    const response = await client
      .get(`/api/leaves/${leave.id}`)
      .header('Authorization', `Bearer ${token}`)

    response.assertStatus(403)
  })

  test('returns 401 when no bearer token is provided', async ({ client }) => {
    const response = await client.get('/api/leaves/some-id')
    response.assertStatus(401)
  })
})
