import { useState } from 'react'
import { isAxiosError } from 'axios'
import { Eye, EyeOff, LockKeyhole, ShieldCheck } from 'lucide-react'
import Disenoacceso from '../../components/Disenoacceso'
import { restablecerPassword } from '../../api/login/emailCodeQueries'
import { mostrarToast } from '../../components/toastStore'
import { RESET_TOKEN_KEY } from './VerificarCodigo'

const labelClass = 'block mb-2 text-sm font-semibold text-[#686a6e]'
const inputClass =
  'w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg bg-gray-50/60 text-base text-gray-800 placeholder:text-sm placeholder:text-gray-400 transition focus:bg-white focus:outline-none focus:border-[#144B29] focus:ring-2 focus:ring-[#144B29]/15'
const iconClass = 'absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none'

const ActualizarContrasena = () => {
  const [resetToken] = useState(() => sessionStorage.getItem(RESET_TOKEN_KEY) ?? '')
  const [password, setPassword] = useState('')
  const [confirmacion, setConfirmacion] = useState('')
  const [mostrarPassword, setMostrarPassword] = useState(false)
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  const handleActualizar = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.')
      return
    }

    if (password !== confirmacion) {
      setError('Las contraseñas no coinciden.')
      return
    }

    if (!resetToken) {
      setError(
        'El enlace de recuperación expiró o no es válido. Vuelve a solicitar el código.',
      )
      return
    }

    setCargando(true)

    try {
      await restablecerPassword({ resetToken, nuevaPassword: password })
      sessionStorage.removeItem(RESET_TOKEN_KEY)
      mostrarToast('Contraseña actualizada correctamente')
      window.location.hash = 'login'
    } catch (err) {
      if (isAxiosError(err) && err.response) {
        const mensaje = (err.response.data as { message?: string | string[] })?.message
        setError(
          Array.isArray(mensaje)
            ? mensaje.join('. ')
            : mensaje ?? 'No se pudo actualizar la contraseña. Intenta de nuevo.',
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
      title='Actualiza tu contraseña'
      subtitle='Tu correo fue verificado. Crea una nueva contraseña para tu cuenta.'
    >
      <form onSubmit={handleActualizar} className='flex flex-col gap-5'>
        <div>
          <label htmlFor='nueva-password' className={labelClass}>
            nueva contraseña
          </label>
          <div className='relative'>
            <LockKeyhole aria-hidden='true' className={iconClass} />
            <input
              type={mostrarPassword ? 'text' : 'password'}
              id='nueva-password'
              placeholder='••••••••'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
              required
              minLength={8}
              maxLength={72}
              autoComplete='new-password'
            />
            <button
              type='button'
              onClick={() => setMostrarPassword(!mostrarPassword)}
              aria-label={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600'
            >
              {mostrarPassword ? (
                <EyeOff aria-hidden='true' className='w-5 h-5' />
              ) : (
                <Eye aria-hidden='true' className='w-5 h-5' />
              )}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor='confirmar-password' className={labelClass}>
            confirmar contraseña
          </label>
          <div className='relative'>
            <ShieldCheck aria-hidden='true' className={iconClass} />
            <input
              type={mostrarConfirmacion ? 'text' : 'password'}
              id='confirmar-password'
              placeholder='••••••••'
              value={confirmacion}
              onChange={(e) => setConfirmacion(e.target.value)}
              className={inputClass}
              required
              minLength={8}
              maxLength={72}
              autoComplete='new-password'
            />
            <button
              type='button'
              onClick={() => setMostrarConfirmacion(!mostrarConfirmacion)}
              aria-label={mostrarConfirmacion ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600'
            >
              {mostrarConfirmacion ? (
                <EyeOff aria-hidden='true' className='w-5 h-5' />
              ) : (
                <Eye aria-hidden='true' className='w-5 h-5' />
              )}
            </button>
          </div>
        </div>

        <p className='text-xs text-gray-500'>
          Usa al menos 8 caracteres e incluye una combinación difícil de adivinar.
        </p>

        {error && (
          <p
            role='alert'
            className='text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2'
          >
            {error}
          </p>
        )}

        <button
          type='submit'
          disabled={cargando}
          className='bg-[#144B29] text-white font-semibold px-4 rounded-lg hover:bg-green-800 py-3 w-full transition-colors disabled:opacity-60 disabled:cursor-not-allowed'
        >
          {cargando ? 'Actualizando…' : 'Actualizar contraseña'}
        </button>
      </form>

      <div className='text-center'>
        <a
          href='#'
          onClick={(e) => { e.preventDefault(); window.location.hash = 'recuperar-contrasena'; }}
          className='text-sm font-semibold text-green-600 hover:text-green-800'
        >
          Solicitar un nuevo código
        </a>
        <span className='text-gray-300 mx-2'>|</span>
        <a
          href='#'
          onClick={(e) => { e.preventDefault(); window.location.hash = 'login'; }}
          className='text-sm font-semibold text-green-600 hover:text-green-800'
        >
          Volver a iniciar sesión
        </a>
      </div>
    </Disenoacceso>
  )
}

export default ActualizarContrasena
