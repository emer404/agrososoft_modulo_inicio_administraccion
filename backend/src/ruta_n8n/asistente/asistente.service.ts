import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';

@Injectable()
export class AsistenteService {
  private readonly logger = new Logger(AsistenteService.name);

  // Webhook del workflow de n8n (nodo "Webhook" con path agrosoft-preguntar)
  private readonly n8nWebhookUrl =
    process.env.N8N_WEBHOOK_URL ??
    'http://localhost:5678/webhook/agrosoft-preguntar';

  async responder(pregunta: string, sessionId?: string) {
    let response: Response;

    try {
      response = await fetch(this.n8nWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pregunta, sessionId }),
        signal: AbortSignal.timeout(60_000),
      });
    } catch (error) {
      this.logger.error(`No se pudo contactar a n8n: ${String(error)}`);
      throw new HttpException(
        'El asistente no está disponible en este momento',
        HttpStatus.BAD_GATEWAY,
      );
    }

    if (!response.ok) {
      this.logger.error(`n8n respondió con estado ${response.status}`);
      throw new HttpException(
        'El asistente no está disponible en este momento',
        HttpStatus.BAD_GATEWAY,
      );
    }

    const data = (await response.json()) as { output?: string };

    return {
      pregunta,
      respuesta: data.output ?? '',
      sessionId: sessionId ?? 'agrosoft',
    };
  }
}
