import { useState } from 'react'
import { isAxiosError } from 'axios'
import { Mail } from 'lucide-react'
import Disenoacceso from '../../components/Disenoacceso'
import { solicitarCodigo } from '../../api/login/emailCodeQueries'
import { CORREO_RECUPERACION_KEY } from './VerificarCodigo'

const labelClass = 'block mb-2 text-base font-semibold text-[#686a6e]'
const inputClass =
  'w-full pl-12 pr-4 py-4 border border-gray-300 rounded-lg bg-gray-50/60 text-lg text-gray-800 placeholder:text-base placeholder:text-gray-400 transition focus:bg-white focus:outline-none focus:border-[#144B29] focus:ring-2 focus:ring-[#144B29]/15'
const iconClass = 'absolute left-3.5 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400 pointer-events-none'

const RecuperarContrasena = () => {
  const [email, setEmail] = useState('')
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  const handleEnviar = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setCargando(true)

    try {
      await solicitarCodigo({ correo: email.trim(), tipo: 'RECUPERACION' })
      sessionStorage.setItem(CORREO_RECUPERACION_KEY, email.trim())
      window.location.hash = 'verificar-codigo'
    } catch (err) {
      if (isAxiosError(err) && err.response) {
        const mensaje = (err.response.data as { message?: string | string[] })?.message
        setError(
          Array.isArray(mensaje)
            ? mensaje.join('. ')
            : mensaje ?? 'No se pudo enviar el código. Intenta de nuevo.',
        )
      } else {
        setError('No se pudo conectar con el servidor. Intenta de nuevo.')
      }
    } finally {
      setCargando(false)
    }
  }

  return (
    <Disenoacceso
      title="Recuperar contraseña"
      subtitle="Ingresa el correo electrónico asociado a tu cuenta y te enviaremos un código de verificación."
      titleClassName="text-4xl"
      contentClassName="max-w-xl"
    >
      <form onSubmit={handleEnviar} className='flex flex-col gap-5'>
        <div>
          <label htmlFor='recovery-email' className={labelClass}>
            correo electronico
          </label>
          <div className='relative'>
            <Mail aria-hidden='true' className={iconClass} />
            <input
              type='email'
              placeholder='tu@email.com'
              id='recovery-email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              required
              autoComplete='email'
            />
          </div>
        </div>

        {error && (
          <p role='alert' className='text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2'>
            {error}
          </p>
        )}

        <button
          type='submit'
          disabled={cargando}
          className='bg-[#144B29] text-white text-lg font-semibold px-4 rounded-lg hover:bg-green-800 py-4 w-full transition-colors disabled:opacity-60 disabled:cursor-not-allowed'
        >
          {cargando ? 'Enviando…' : 'Enviar instrucciones'}
        </button>
      </form>

      <div className="text-center" >
        <a href='#' onClick={(e) => { e.preventDefault(); window.location.hash = 'login'; }} className='text-base font-semibold text-green-600 hover:text-green-800'>
          Volver a iniciar sesión
        </a>
      </div>
    </Disenoacceso>
  )
}

export default RecuperarContrasena
