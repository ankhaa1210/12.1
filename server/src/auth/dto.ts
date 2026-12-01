import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'Test User' })
  @IsString() @IsNotEmpty() @MaxLength(100)
  name: string;

  @ApiProperty({ example: 'user@example.com' })
  @IsEmail() @MaxLength(255)
  email: string;

  @ApiProperty({ example: 'UserPass123!', minLength: 8 })
  @IsString() @MinLength(8) @MaxLength(72)
  password: string;

  @ApiProperty({ example: 'UserPass123!' })
  @IsString()
  confirmPassword: string;
}

export class LoginDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'UserPass123!' })
  @IsString() @IsNotEmpty()
  password: string;
}
