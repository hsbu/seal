/**
 * Config source: https://git.io/JOdiQ
 */

import Env from '@ioc:Adonis/Core/Env'
import { AllyConfig } from '@ioc:Adonis/Addons/Ally'

const allyConfig: AllyConfig = {
  /*
  |--------------------------------------------------------------------------
  | Google driver
  |--------------------------------------------------------------------------
  */
  google: {
    driver: 'google',
    clientId: Env.get('GOOGLE_CLIENT_ID'),
    clientSecret: Env.get('GOOGLE_CLIENT_SECRET'),
    callbackUrl: Env.get('GOOGLE_CALLBACK_URL'),
  },
}

export default allyConfig
