/**
 * Contract source: https://git.io/JOdih
 */

import '@ioc:Adonis/Addons/Ally'

declare module '@ioc:Adonis/Addons/Ally' {
  interface SocialProviders {
    google: {
      driver: 'google'
      implementation: GoogleDriverContract
      config: GoogleDriverConfig
    }
  }
}
