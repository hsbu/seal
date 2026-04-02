import { AssetsConfig } from '@ioc:Adonis/Core/Static'

const staticConfig: AssetsConfig = {
  enabled: true,
  etag: true,
  lastModified: true,
  dotFiles: 'ignore',
}

export default staticConfig
