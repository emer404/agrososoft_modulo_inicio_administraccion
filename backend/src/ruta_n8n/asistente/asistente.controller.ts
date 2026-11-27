import { BadRequestException, Body, Controller, Post } from '@nestjs/common';
import { AsistenteService } from './asistente.service';

@Controller('api/asistente')
export class AsistenteController {
  constructor(
    private readonly asistenteService: AsistenteService,
  ) {}

  @Post('preguntar')
  preguntar(
    @Body('pregunta') pregunta: string,
    @Body('sessionId') sessionId?: string,
  ) {
    if (!pregunta || !pregunta.trim()) {
      throw new BadRequestException('El campo "pregunta" es obligatorio');
    }

    return this.asistenteService.responder(pregunta.trim(), sessionId);
  }
}
