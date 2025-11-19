import { HttpException, Injectable } from '@nestjs/common';
import { CreateFileDto, DeleteFileDto } from './dto/create-file.dto';
import { ConfigService } from '@nestjs/config';
import { Storage, GetSignedUrlConfig } from '@google-cloud/storage';

export interface GcpServiceAccount {
  type: string;
  project_id: string;
  private_key_id: string;
  private_key: string;
  client_email: string;
  client_id: string;
  auth_uri: string;
  token_uri: string;
  auth_provider_x509_cert_url: string;
  client_x509_cert_url: string;
  universe_domain: string;
}

@Injectable()
export class FilesService {
  private readonly storage: Storage;
  private readonly bucketName: string;
  private readonly gcpCredentials: GcpServiceAccount;

  constructor(private readonly configService: ConfigService) {
    this.bucketName = this.configService.getOrThrow<string>('BUCKET_NAME');
    this.gcpCredentials = JSON.parse(
      this.configService.getOrThrow('GCS'),
    ) as GcpServiceAccount;

    this.storage = new Storage({
      credentials: this.gcpCredentials,
    });
  }

  async getSignedUrl(currentFile: CreateFileDto) {
    const options: GetSignedUrlConfig = {
      version: 'v4',
      action: 'write',
      expires: Date.now() + 15 * 60 * 1000, // 15 minutes
      contentType: currentFile.contentType,
    };
    const [url] = await this.storage
      .bucket(this.bucketName)
      .file(currentFile.filePath)
      .getSignedUrl(options);
    return url;
  }

  async deleteSignedUrl(currentFile: DeleteFileDto) {
    try {
      await this.storage
        .bucket(this.bucketName)
        .file(currentFile.filePath)
        .delete();
      return 'deleted';
    } catch (error) {
      throw new HttpException(error.message, error.code);
    }
  }
  async getAllFiles() {
    try {
      console.log('here', this.bucketName);
      const [files] = await this.storage.bucket(this.bucketName).getFiles(); // 👈 Get ALL files in the bucket

      return files.map((file) => ({
        name: file.name,
        size: file.metadata.size,
        contentType: file.metadata.contentType,
        updatedAt: file.metadata.updated,
        publicUrl: `https://storage.googleapis.com/${this.bucketName}/${file.name}`,
      }));
    } catch (error) {
      throw new HttpException(error.message, 404);
    }
  }
}
