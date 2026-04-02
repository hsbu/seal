import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'
import User from 'App/Models/User'
import Env from '@ioc:Adonis/Core/Env'

export default class AdminSeeder extends BaseSeeder {
  public async run() {
    const email = Env.get('ADMIN_EMAIL', 'admin@example.com')
    const password = Env.get('ADMIN_PASSWORD', 'Admin1234!')
    const name = Env.get('ADMIN_NAME', 'System Admin')

    await User.updateOrCreate(
      { email },
      {
        name,
        email,
        password,
        role: 'admin',
      }
    )

    console.log(`Admin user seeded: ${email}`)
  }
}
