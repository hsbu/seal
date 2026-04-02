import { v2 as cloudinary } from 'cloudinary'
import Env from '@ioc:Adonis/Core/Env'
import { MultipartFileContract } from '@ioc:Adonis/Core/BodyParser'

cloudinary.config({
  cloud_name: Env.get('CLOUDINARY_CLOUD_NAME'),
  api_key: Env.get('CLOUDINARY_API_KEY'),
  api_secret: Env.get('CLOUDINARY_API_SECRET'),
})

export class CloudinaryService {
  async upload(file: MultipartFileContract): Promise<string> {
    if (!file.tmpPath) {
      throw new Error('File has no temp path')
    }

    const result = await cloudinary.uploader.upload(file.tmpPath, {
      folder: 'leave-attachments',
      resource_type: 'auto',
    })

    return result.secure_url
  }
}
