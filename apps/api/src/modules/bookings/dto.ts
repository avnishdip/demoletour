import { ApiProperty } from "@nestjs/swagger";
import { IsDateString, IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Min } from "class-validator";

export enum VehicleType {
  SEDAN = "SEDAN",
  SUV = "SUV",
  VAN = "VAN",
  MINIBUS = "MINIBUS",
  BUS = "BUS",
}

export class CreateBookingDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  pickupLabel!: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  dropoffLabel!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  pickupPlaceId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  dropoffPlaceId?: string;

  @ApiProperty()
  @IsDateString()
  pickupAt!: string;

  @ApiProperty()
  @IsInt()
  @Min(1)
  passengers!: number;

  @ApiProperty({ enum: VehicleType })
  @IsEnum(VehicleType)
  vehicleTypeRequested!: VehicleType;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  luggageNotes?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  flightNumber?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class ApproveBookingDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  reason?: string;
}

export class AssignBookingDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  companyOrgId!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  vehicleId?: string;
}

export class RespondAssignmentDto {
  @ApiProperty({ enum: ["ACCEPT", "DECLINE"] })
  @IsNotEmpty()
  @IsString()
  response!: "ACCEPT" | "DECLINE";

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  reason?: string;
}

export class UpdateBookingStatusDto {
  @ApiProperty({ enum: ["EN_ROUTE", "PICKED_UP", "COMPLETED", "CANCELED"] })
  @IsNotEmpty()
  @IsString()
  status!: "EN_ROUTE" | "PICKED_UP" | "COMPLETED" | "CANCELED";

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  reason?: string;
}

