export type ToastItem = { id: number; mensaje: string }
export type EscuchaToast = (toast: ToastItem) => void

const escuchas = new Set<EscuchaToast>()
let siguienteId = 1

// Muestra un toast desde cualquier parte de la app:
//   mostrarToast('¡Bienvenido!')
export const mostrarToast = (mensaje: string) => {
  const toast: ToastItem = { id: siguienteId++, mensaje }
  escuchas.forEach((escucha) => escucha(toast))
}

export const suscribirToast = (escucha: EscuchaToast) => {
  escuchas.add(escucha)
  return () => {
    escuchas.delete(escucha)
  }
}
