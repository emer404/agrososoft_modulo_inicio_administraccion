export interface PreguntarDto {
  pregunta: string;
  /** Sesión de conversación: mantiene la memoria del chat en n8n por usuario */
  sessionId?: string;
}

export interface RespuestaAsistente {
  pregunta: string;
  respuesta: string;
  sessionId: string;
}
