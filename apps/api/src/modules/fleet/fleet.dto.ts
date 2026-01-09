import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Min } from "class-validator";
import { VehicleType } from "../bookings/dto";

export class CreateVehicleDto {
  @ApiProperty({ required: false, description: "Admin-only override; ignored for company users" })
  @IsOptional()
  @IsString()
  companyOrgId?: string;

  @ApiProperty({ enum: VehicleType })
  @IsEnum(VehicleType)
  type!: VehicleType;

  @ApiProperty()
  @IsInt()
  @Min(1)
  seats!: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  @Min(0)
  luggageCapacity?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  plateNo?: string;
}
