import { useEffect, useState } from 'react'
import { CheckCircle2, X } from 'lucide-react'
import { suscribirToast, type ToastItem } from './toastStore'

const DURACION_MS = 3500
const ANIMACION_MS = 300
const DURACION_TOTAL_MS = DURACION_MS + ANIMACION_MS

const Toast = () => {
  const [toast, setToast] = useState<ToastItem | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(
    () =>
      suscribirToast((nuevo) => {
        setToast(nuevo)
        setVisible(true)
      }),
    [],
  )

  useEffect(() => {
    if (!toast) return
    const ocultar = setTimeout(() => setVisible(false), DURACION_MS)
    const limpiar = setTimeout(() => setToast(null), DURACION_TOTAL_MS)
    return () => {
      clearTimeout(ocultar)
      clearTimeout(limpiar)
    }
  }, [toast])

  if (!toast) return null

  return (
    <div
      role='status'
      aria-live='polite'
      className='fixed top-4 right-4 z-[70] max-w-[calc(100vw-32px)]'
    >
      <div
        className={`flex items-center gap-3 rounded-lg border-l-4 border-[#144B29] bg-white px-4 py-3 shadow-[0_8px_24px_rgba(0,0,0,0.15)] transition-all duration-300 ${
          visible ? 'translate-x-0 opacity-100' : 'translate-x-4 opacity-0'
        }`}
      >
        <CheckCircle2 aria-hidden='true' className='h-5 w-5 shrink-0 text-[#144B29]' />
        <p className='text-sm font-semibold text-gray-800'>{toast.mensaje}</p>
        <button
          type='button'
          onClick={() => setVisible(false)}
          aria-label='Cerrar notificación'
          className='ml-2 text-gray-400 transition-colors hover:text-gray-600'
        >
          <X aria-hidden='true' className='h-4 w-4' />
        </button>
      </div>
    </div>
  )
}

export default Toast
