import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SaveColumnMappingDto, ImportPreviewDto, ImportPreviewRowDto } from './dto';
import { TripType, Prisma } from '@prisma/client';
import * as XLSX from 'xlsx';
import { parse, isValid } from 'date-fns';

type RawRow = Record<string, string | number | boolean | null>;

@Injectable()
export class ImportsService {
  constructor(private prisma: PrismaService) {}

  async uploadFile(
    file: Express.Multer.File,
    tourOperatorOrgId: string,
    uploadedBy?: string,
  ): Promise<ImportPreviewDto> {
    // Parse the file
    const workbook = XLSX.read(file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rawData: RawRow[] = XLSX.utils.sheet_to_json(sheet, { defval: '' });

    if (rawData.length === 0) {
      throw new BadRequestException('File is empty or has no data rows');
    }

    // Get column names from first row
    const columns = Object.keys(rawData[0]);

    // Create import record
    const importRecord = await this.prisma.flightLogImport.create({
      data: {
        filename: `import_${Date.now()}.xlsx`,
        originalName: file.originalname,
        status: 'PENDING',
        totalRows: rawData.length,
        tourOperatorOrgId,
        uploadedBy,
      },
    });

    // Return preview (first 10 rows)
    const previewRows: ImportPreviewRowDto[] = rawData.slice(0, 10).map((row, idx) => ({
      rowNumber: idx + 1,
      ...Object.fromEntries(
        columns.map((col) => [col, String(row[col] ?? '')])
      ),
    }));

    return {
      importId: importRecord.id,
      filename: file.originalname,
      columns,
      rows: previewRows,
      totalRows: rawData.length,
    };
  }

  async saveColumnMapping(importId: string, dto: SaveColumnMappingDto) {
    const importRecord = await this.prisma.flightLogImport.findUnique({
      where: { id: importId },
    });

    if (!importRecord) {
      throw new NotFoundException('Import not found');
    }

    // Update with mapping
    await this.prisma.flightLogImport.update({
      where: { id: importId },
      data: {
        columnMapping: {
          ...dto.mapping,
          defaultTripType: dto.defaultTripType,
          dateFormat: dto.dateFormat,
          timeFormat: dto.timeFormat,
        },
        status: 'MAPPED',
      },
    });

    return { success: true };
  }

  async getImportPreview(importId: string, file?: Express.Multer.File): Promise<ImportPreviewRowDto[]> {
    const importRecord = await this.prisma.flightLogImport.findUnique({
      where: { id: importId },
    });

    if (!importRecord) {
      throw new NotFoundException('Import not found');
    }

    if (!importRecord.columnMapping) {
      throw new BadRequestException('Column mapping not configured');
    }

    // For preview, we need to re-parse the file or get cached entries
    // In a production system, you'd store the raw data
    const entries = await this.prisma.flightLogEntry.findMany({
      where: { importId },
      take: 20,
      orderBy: { rowNumber: 'asc' },
    });

    return entries.map((entry) => ({
      rowNumber: entry.rowNumber,
      flightNumber: entry.flightNumber ?? undefined,
      scheduledTime: entry.scheduledTime?.toISOString() ?? undefined,
      passengerName: entry.passengerName ?? undefined,
      passengerCount: entry.passengerCount,
      destination: entry.destination ?? undefined,
      tripType: entry.tripType ?? undefined,
      error: entry.errorMessage ?? undefined,
    }));
  }

  async processImport(
    importId: string,
    file: Express.Multer.File,
  ) {
    const importRecord = await this.prisma.flightLogImport.findUnique({
      where: { id: importId },
    });

    if (!importRecord) {
      throw new NotFoundException('Import not found');
    }

    if (!importRecord.columnMapping) {
      throw new BadRequestException('Column mapping not configured');
    }

    const mapping = importRecord.columnMapping as Record<string, string>;

    // Parse file
    const workbook = XLSX.read(file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rawData: RawRow[] = XLSX.utils.sheet_to_json(sheet, { defval: '' });

    // Process each row
    const entries = rawData.map((row, idx) => {
      const getValue = (field: string): string => {
        const col = mapping[field];
        return col ? String(row[col] ?? '') : '';
      };

      let scheduledTime: Date | null = null;
      const timeStr = getValue('scheduledTime');
      const dateStr = getValue('date') || timeStr;

      if (dateStr) {
        // Try common date formats
        const formats = [
          'yyyy-MM-dd HH:mm',
          'dd/MM/yyyy HH:mm',
          'MM/dd/yyyy HH:mm',
          'dd-MM-yyyy HH:mm',
          'yyyy-MM-dd',
          'dd/MM/yyyy',
        ];

        for (const fmt of formats) {
          const parsed = parse(dateStr, fmt, new Date());
          if (isValid(parsed)) {
            scheduledTime = parsed;
            break;
          }
        }
      }

      const passengerCountStr = getValue('passengerCount');
      const passengerCount = parseInt(passengerCountStr, 10) || 1;

      let tripType: TripType | null = null;
      const tripTypeStr = getValue('tripType')?.toUpperCase();
      if (tripTypeStr?.includes('ARR')) tripType = TripType.ARRIVAL;
      else if (tripTypeStr?.includes('DEP')) tripType = TripType.DEPARTURE;
      else if (tripTypeStr?.includes('TRANS')) tripType = TripType.TRANSFER;
      else {
        const defaultType = mapping['defaultTripType'];
        if (defaultType === 'ARRIVAL') tripType = TripType.ARRIVAL;
        else if (defaultType === 'DEPARTURE') tripType = TripType.DEPARTURE;
        else if (defaultType === 'TRANSFER') tripType = TripType.TRANSFER;
      }

      return {
        importId,
        rowNumber: idx + 1,
        flightNumber: getValue('flightNumber') || null,
        scheduledTime,
        tripType,
        passengerName: getValue('passengerName') || null,
        passengerCount,
        passengerContact: getValue('passengerContact') || null,
        destination: getValue('destination') || null,
        rawData: row as Prisma.InputJsonValue,
        isProcessed: false,
      };
    });

    // Bulk create entries
    await this.prisma.flightLogEntry.createMany({
      data: entries,
    });

    // Update import status
    await this.prisma.flightLogImport.update({
      where: { id: importId },
      data: {
        status: 'MAPPED',
        processedRows: entries.length,
      },
    });

    return {
      success: true,
      processedRows: entries.length,
    };
  }

  async confirmImport(importId: string, tourOperatorOrgId?: string) {
    const importRecord = await this.prisma.flightLogImport.findUnique({
      where: { id: importId },
      include: { entries: true },
    });

    if (!importRecord) {
      throw new NotFoundException('Import not found');
    }

    const orgId = tourOperatorOrgId || importRecord.tourOperatorOrgId;

    // Get or create default location for SSR Airport
    let airportLocation = await this.prisma.location.findFirst({
      where: { label: { contains: 'SSR' } },
    });

    if (!airportLocation) {
      airportLocation = await this.prisma.location.create({
        data: { label: 'SSR Airport' },
      });
    }

    // Process entries and create bookings
    let createdCount = 0;

    for (const entry of importRecord.entries) {
      if (entry.isProcessed) continue;

      // Get or create destination location
      let destinationLocation = await this.prisma.location.findFirst({
        where: { label: entry.destination || 'Unknown' },
      });

      if (!destinationLocation) {
        destinationLocation = await this.prisma.location.create({
          data: { label: entry.destination || 'Unknown Destination' },
        });
      }

      // Determine pickup/dropoff based on trip type
      const isArrival = entry.tripType === 'ARRIVAL';
      const pickupLocationId = isArrival ? airportLocation.id : destinationLocation.id;
      const dropoffLocationId = isArrival ? destinationLocation.id : airportLocation.id;

      // Create booking
      await this.prisma.booking.create({
        data: {
          status: 'REQUESTED',
          pickupAt: entry.scheduledTime || new Date(),
          passengers: entry.passengerCount,
          vehicleTypeRequested: 'SEDAN',
          flightNumber: entry.flightNumber,
          tripType: entry.tripType,
          passengerName: entry.passengerName,
          passengerContact: entry.passengerContact,
          operatorOrgId: orgId,
          pickupLocationId,
          dropoffLocationId,
          flightLogEntryId: entry.id,
        },
      });

      // Mark entry as processed
      await this.prisma.flightLogEntry.update({
        where: { id: entry.id },
        data: { isProcessed: true },
      });

      createdCount++;
    }

    // Update import status
    await this.prisma.flightLogImport.update({
      where: { id: importId },
      data: { status: 'CONFIRMED' },
    });

    return {
      success: true,
      createdBookings: createdCount,
    };
  }

  async listImports(tourOperatorOrgId?: string) {
    const where = tourOperatorOrgId ? { tourOperatorOrgId } : {};

    return this.prisma.flightLogImport.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { entries: true } },
        tourOperatorOrg: { select: { name: true } },
      },
    });
  }

  async getImport(importId: string) {
    const importRecord = await this.prisma.flightLogImport.findUnique({
      where: { id: importId },
      include: {
        entries: {
          orderBy: { rowNumber: 'asc' },
          take: 100,
        },
        tourOperatorOrg: { select: { name: true } },
      },
    });

    if (!importRecord) {
      throw new NotFoundException('Import not found');
    }

    return importRecord;
  }

  async deleteImport(importId: string) {
    const importRecord = await this.prisma.flightLogImport.findUnique({
      where: { id: importId },
    });

    if (!importRecord) {
      throw new NotFoundException('Import not found');
    }

    // Delete import (entries cascade)
    await this.prisma.flightLogImport.delete({
      where: { id: importId },
    });

    return { success: true };
  }
}
