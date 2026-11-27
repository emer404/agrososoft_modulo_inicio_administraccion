import type { ReactNode } from 'react'
import { Leaf } from 'lucide-react'

interface DisenoaccesoProps {
  children: ReactNode
  title: string
  subtitle: string
  titleClassName?: string
  contentClassName?: string
}

const Disenoacceso = ({
  children,
  title,
  subtitle,
  titleClassName = 'text-3xl',
  contentClassName = 'max-w-lg',
}: DisenoaccesoProps) => {
  return (
    <div className="flex h-screen">
      {/* lado izquierdo - panel verde de Agrosoft */}
      <div className='relative w-1/2 bg-[#144B29] flex flex-col justify-center items-center px-8 overflow-hidden'>
        {/* patrón de cuadrícula tenue */}
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0'
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.07) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
            maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 85%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 85%)',
          }}
        />

        <div className='relative flex flex-col items-center text-center max-w-md'>
          <div className='relative inline-block'>
            <div className='absolute right-full top-1/2 -translate-y-1/2 mr-4 w-14 h-14 rounded-2xl bg-[#0D9E31] flex items-center justify-center'>
              <Leaf aria-hidden='true' className='w-8 h-8 text-white' strokeWidth={2} />
            </div>
            <div className='text-white font-bold text-5xl'>
              Agrosoft
            </div>
          </div>

          <div className='text-white text-lg font-medium tracking-wide mt-8'>
            Gestión de finca
          </div>

          <p className='text-white/70 text-sm font-light leading-relaxed mt-3'>
            Optimiza tus cultivos y administra tu tierra de forma inteligente.
          </p>
        </div>
      </div>

      {/* lado derecho - contenido de autenticificación */}
      <div className='w-1/2 bg-white font-bold flex flex-col justify-center items-center'>
        <div className={`flex flex-col gap-6 w-full px-8 ${contentClassName}`}>
          <div className={`text-[#144B29] font-bold ${titleClassName}`}>
            {title}
          </div>
          <div className='text-[#0D9E31] mt-1'>{subtitle}</div>
          
          {/* contenido dinámico */}
          <div className='mt-5 flex flex-col gap-4'>
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Disenoacceso
