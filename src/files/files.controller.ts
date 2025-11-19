import {
  Controller,
  Post,
  Body,
  Delete,
  HttpCode,
  HttpStatus,
  Get,
} from '@nestjs/common';

import { CreateFilesDto, DeleteFileDto } from './dto/create-file.dto';
import { FilesService } from './files.service';
import { Roles } from 'src/decorators/role.decorator';
import { Role } from 'src/users/entities/user.entity';

@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Roles(Role.ADMIN)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async getUploadSignedUrl(@Body() CreateFilesDto: CreateFilesDto) {
    const tasks = CreateFilesDto.files.map((file) =>
      this.filesService.getSignedUrl(file),
    );
    const result = await Promise.all(tasks);
    return { message: 'success', data: result };
  }

  @Roles(Role.ADMIN)
  @Delete()
  @HttpCode(HttpStatus.OK)
  async deleteFile(@Body() fileData: DeleteFileDto) {
    const attempt = await this.filesService.deleteSignedUrl(fileData);
    if (attempt == 'deleted') {
      return { message: 'deleted successfully' };
    }
  }

  @Roles(Role.ADMIN)
  @Get()
  @HttpCode(HttpStatus.OK)
  async getAllUploadedFiles() {
    const files = await this.filesService.getAllFiles();
    return { message: 'success', data: files };
  }
}
