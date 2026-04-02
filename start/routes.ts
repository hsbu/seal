import Route from '@ioc:Adonis/Core/Route'
import Application from '@ioc:Adonis/Core/Application'

Route.get('/', async ({ response }) => {
  return response.download(Application.publicPath('index.html'))
})

Route.group(() => {
  // Auth routes (public)
  Route.group(() => {
    Route.post('/register', 'AuthController.register')
    Route.post('/login', 'AuthController.login')
    Route.get('/google', 'AuthController.googleRedirect')
    Route.get('/google/callback', 'AuthController.googleCallback')
  }).prefix('/auth')

  // Employee leave routes (protected)
  Route.group(() => {
    Route.get('/', 'LeaveController.index')
    Route.post('/', 'LeaveController.store')
    Route.get('/:id', 'LeaveController.show')
  }).prefix('/leaves').middleware(['auth', 'role:employee'])

  // Admin leave routes (protected)
  Route.group(() => {
    Route.get('/', 'AdminLeaveController.index')
    Route.get('/:id', 'AdminLeaveController.show')
    Route.patch('/:id', 'AdminLeaveController.update')
  }).prefix('/admin/leaves').middleware(['auth', 'role:admin'])

}).prefix('/api').namespace('App/interface/controllers')
