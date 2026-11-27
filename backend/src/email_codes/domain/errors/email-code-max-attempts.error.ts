import { InvalidEmailCodeError } from './invalid-email-code.error';

/** Se alcanzó el máximo de intentos fallidos para un código. */
export class EmailCodeMaxAttemptsError extends InvalidEmailCodeError {
  constructor() {
    super('Se alcanzó el máximo de intentos; solicita un nuevo código');
    this.name = 'EmailCodeMaxAttemptsError';
  }
}
