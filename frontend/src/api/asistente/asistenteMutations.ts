import api from '../axiosConfig';
import type { PreguntarDto, RespuestaAsistente } from './asistenteTypes';

/**
 * Envía la pregunta al asistente de Agrosoft (backend → workflow de n8n).
 * Timeout largo porque la respuesta de la IA puede tardar varios segundos.
 */
export const preguntarAlAsistente = async (
  dto: PreguntarDto,
): Promise<RespuestaAsistente> => {
  const { data } = await api.post<RespuestaAsistente>(
    '/api/asistente/preguntar',
    dto,
    { timeout: 60_000 },
  );
  return data;
};
