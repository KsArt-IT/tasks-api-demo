// src/auth/credentials.dto.ts
import { Transform } from 'class-transformer';
import { IsEmail, Length } from 'class-validator';

export class CredentialsDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail()
  email!: string;

  @Length(15, 128)
  password!: string;
}
