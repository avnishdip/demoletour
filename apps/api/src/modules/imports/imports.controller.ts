import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { DevAuthGuard } from '../auth/dev-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { ImportsService } from './imports.service';
import { SaveColumnMappingDto, ConfirmImportDto } from './dto';

@ApiTags('imports')
@Controller('imports')
@UseGuards(DevAuthGuard)
export class ImportsController {
  constructor(private importsService: ImportsService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Upload a flight log file (Excel/CSV)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
        tourOperatorOrgId: { type: 'string' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body('tourOperatorOrgId') tourOperatorOrgId: string,
    @CurrentUser() user: { userId: string; orgId?: string },
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    const orgId = tourOperatorOrgId || user.orgId;
    if (!orgId) {
      throw new BadRequestException('Tour operator org ID is required');
    }

    return this.importsService.uploadFile(file, orgId, user.userId);
  }

  @Post(':id/mapping')
  @ApiOperation({ summary: 'Save column mapping for an import' })
  async saveMapping(
    @Param('id') id: string,
    @Body() dto: SaveColumnMappingDto,
  ) {
    return this.importsService.saveColumnMapping(id, dto);
  }

  @Post(':id/process')
  @ApiOperation({ summary: 'Process the import file with the saved mapping' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async processImport(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    return this.importsService.processImport(id, file);
  }

  @Post(':id/confirm')
  @ApiOperation({ summary: 'Confirm import and create bookings' })
  async confirmImport(
    @Param('id') id: string,
    @Body() dto: ConfirmImportDto,
  ) {
    return this.importsService.confirmImport(id, dto.tourOperatorOrgId);
  }

  @Get()
  @ApiOperation({ summary: 'List all imports' })
  async listImports(@CurrentUser() user: { orgId?: string; roles: string[] }) {
    // Admin sees all, operators see their own
    const isAdmin = user.roles?.includes('PLATFORM_ADMIN');
    return this.importsService.listImports(isAdmin ? undefined : user.orgId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get import details with entries' })
  async getImport(@Param('id') id: string) {
    return this.importsService.getImport(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an import' })
  async deleteImport(@Param('id') id: string) {
    return this.importsService.deleteImport(id);
  }
}
