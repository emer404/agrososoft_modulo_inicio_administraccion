import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreateEmailCodeUseCase } from './application/use-cases/create-email-code.use-case';
import { GetEmailCodeUseCase } from './application/use-cases/get-email-code.use-case';
import { VerifyEmailCodeUseCase } from './application/use-cases/verify-email-code.use-case';
import { EMAIL_CODE_REPOSITORY } from './domain/ports/email-code-repository.port';
import { EmailCodeTypeOrmRepository } from './infrastructure/persistence/email-code-typeorm.repository';
import { EmailCodeOrmEntity } from './infrastructure/persistence/email-code.orm-entity';
import { EmailCodeController } from './infrastructure/http/controllers/email-code.controller';
import { UsuariosModule } from '../usuarios/usuarios.module';

@Module({
  imports: [TypeOrmModule.forFeature([EmailCodeOrmEntity]), UsuariosModule],
  controllers: [EmailCodeController],
  providers: [
    { provide: EMAIL_CODE_REPOSITORY, useClass: EmailCodeTypeOrmRepository },
    CreateEmailCodeUseCase,
    GetEmailCodeUseCase,
    VerifyEmailCodeUseCase,
  ],
  exports: [
    EMAIL_CODE_REPOSITORY,
    CreateEmailCodeUseCase,
    GetEmailCodeUseCase,
    VerifyEmailCodeUseCase,
  ],
})
export class EmailCodesModule {}
