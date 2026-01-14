import { IsString, IsObject, IsOptional, IsArray, ValidateNested, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ColumnMappingDto {
  @ApiPropertyOptional({ description: 'Source column for flight number' })
  @IsString()
  @IsOptional()
  flightNumber?: string;

  @ApiPropertyOptional({ description: 'Source column for scheduled time' })
  @IsString()
  @IsOptional()
  scheduledTime?: string;

  @ApiPropertyOptional({ description: 'Source column for passenger name' })
  @IsString()
  @IsOptional()
  passengerName?: string;

  @ApiPropertyOptional({ description: 'Source column for passenger count' })
  @IsString()
  @IsOptional()
  passengerCount?: string;

  @ApiPropertyOptional({ description: 'Source column for passenger contact' })
  @IsString()
  @IsOptional()
  passengerContact?: string;

  @ApiPropertyOptional({ description: 'Source column for destination' })
  @IsString()
  @IsOptional()
  destination?: string;

  @ApiPropertyOptional({ description: 'Source column for trip type (arrival/departure)' })
  @IsString()
  @IsOptional()
  tripType?: string;

  @ApiPropertyOptional({ description: 'Source column for date (if separate from time)' })
  @IsString()
  @IsOptional()
  date?: string;
}

export class SaveColumnMappingDto {
  @ApiProperty({ description: 'Column mapping configuration' })
  @ValidateNested()
  @Type(() => ColumnMappingDto)
  mapping!: ColumnMappingDto;

  @ApiPropertyOptional({ description: 'Default trip type if not in file' })
  @IsEnum(['ARRIVAL', 'DEPARTURE', 'TRANSFER'])
  @IsOptional()
  defaultTripType?: 'ARRIVAL' | 'DEPARTURE' | 'TRANSFER';

  @ApiPropertyOptional({ description: 'Date format pattern (e.g., DD/MM/YYYY)' })
  @IsString()
  @IsOptional()
  dateFormat?: string;

  @ApiPropertyOptional({ description: 'Time format pattern (e.g., HH:mm)' })
  @IsString()
  @IsOptional()
  timeFormat?: string;
}

export class ConfirmImportDto {
  @ApiPropertyOptional({ description: 'Tour operator org ID to assign bookings to' })
  @IsString()
  @IsOptional()
  tourOperatorOrgId?: string;
}

export class ImportPreviewRowDto {
  @ApiProperty()
  rowNumber!: number;

  @ApiPropertyOptional()
  flightNumber?: string;

  @ApiPropertyOptional()
  scheduledTime?: string;

  @ApiPropertyOptional()
  passengerName?: string;

  @ApiPropertyOptional()
  passengerCount?: number;

  @ApiPropertyOptional()
  destination?: string;

  @ApiPropertyOptional()
  tripType?: string;

  @ApiPropertyOptional()
  error?: string;
}

export class ImportPreviewDto {
  @ApiProperty()
  importId!: string;

  @ApiProperty()
  filename!: string;

  @ApiProperty({ type: [String] })
  columns!: string[];

  @ApiProperty({ type: [ImportPreviewRowDto] })
  rows!: ImportPreviewRowDto[];

  @ApiProperty()
  totalRows!: number;
}
