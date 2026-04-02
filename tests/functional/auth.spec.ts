/**
 * Functional tests — Authentication endpoints
 *
 * Requires a running AdonisJS server + connected database.
 * Run with:  node ace test functional
 *
 * NOTE: The server must already be started before running functional tests.
 * In CI, start it with `node ace serve` in the background first, or use
 * the AdonisJS test-helpers httpServer utility if integrated.
 */

import { test } from '@japa/runner'
import User from 'App/Models/User'
import LeaveRequest from 'App/Models/LeaveRequest'

test.group('Auth — POST /api/auth/register', (group) => {
  group.each.setup(async () => {
    await LeaveRequest.query().delete()
    await User.query().delete()
  })

  test('returns 201 with user on valid registration', async ({ client }) => {
    const response = await client.post('/api/auth/register').json({
      name: 'Alice Smith',
      email: 'alice@example.com',
      password: 'secret123',
    })

    response.assertStatus(201)
    response.assertBodyContains({
      user: {
        email: 'alice@example.com',
        name: 'Alice Smith',
        role: 'employee',
      },
    })
  })

  test('returns 409 when email is already taken', async ({ client }) => {
    // Pre-create the user
    await User.create({
      name: 'Existing User',
      email: 'duplicate@example.com',
      password: 'secret123',
      role: 'employee',
    })

    const response = await client.post('/api/auth/register').json({
      name: 'New User',
      email: 'duplicate@example.com',
      password: 'secret123',
    })

    response.assertStatus(409)
  })

  test('returns 422 when email format is invalid', async ({ client }) => {
    const response = await client.post('/api/auth/register').json({
      name: 'Bad Email',
      email: 'not-an-email',
      password: 'secret123',
    })

    response.assertStatus(422)
  })

  test('returns 422 when required fields are missing', async ({ client }) => {
    const response = await client.post('/api/auth/register').json({
      email: 'missing@example.com',
      // name and password omitted
    })

    response.assertStatus(422)
  })

  test('returns 422 when password is too short (less than 6 chars)', async ({ client }) => {
    const response = await client.post('/api/auth/register').json({
      name: 'Short Pass',
      email: 'short@example.com',
      password: '123',
    })

    response.assertStatus(422)
  })
})

test.group('Auth — POST /api/auth/login', (group) => {
  group.each.setup(async () => {
    await LeaveRequest.query().delete()
    await User.query().delete()
  })

  test('returns 200 with token on valid credentials', async ({ client, assert }) => {
    // Create user (password hashed by @beforeSave hook)
    await User.create({
      name: 'Bob Jones',
      email: 'bob@example.com',
      password: 'mypassword',
      role: 'employee',
    })

    const response = await client.post('/api/auth/login').json({
      email: 'bob@example.com',
      password: 'mypassword',
    })

    response.assertStatus(200)
    const body = response.body()
    assert.exists(body.token, 'Response should include a token')
    assert.exists(body.user, 'Response should include user data')
    assert.equal(body.user.email, 'bob@example.com')
  })

  test('returns 401 when password is wrong', async ({ client }) => {
    await User.create({
      name: 'Carol White',
      email: 'carol@example.com',
      password: 'correctpassword',
      role: 'employee',
    })

    const response = await client.post('/api/auth/login').json({
      email: 'carol@example.com',
      password: 'wrongpassword',
    })

    response.assertStatus(401)
  })

  test('returns 401 when user does not exist', async ({ client }) => {
    const response = await client.post('/api/auth/login').json({
      email: 'ghost@example.com',
      password: 'anypassword',
    })

    response.assertStatus(401)
  })

  test('returns 422 when email field is missing', async ({ client }) => {
    const response = await client.post('/api/auth/login').json({
      password: 'somepassword',
    })

    response.assertStatus(422)
  })
})
