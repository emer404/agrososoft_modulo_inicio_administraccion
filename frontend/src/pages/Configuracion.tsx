import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { isAxiosError } from "axios";
import { Eye, EyeOff, Lock, Mail, Settings, ShieldCheck, User } from "lucide-react";
import BarraLateral from "../components/sidebar";
import Topbar from "../components/Topbar";
import { mostrarToast } from "../components/toastStore";
import { guardarSesion, obtenerUsuario } from "../api/login/sesion";
import { getPerfil } from "../api/perfil/perfilQueries";
import { cambiarPassword } from "../api/perfil/perfilMutations";
import { cambiarCorreo, cambiarNombre } from "../api/configuracion/configuracionMutations";
import type { PerfilBackend } from "../api/perfil/perfilTypes";
import type { CuentaActualizada } from "../api/configuracion/configuracionTypes";

const NOMBRES_ROL: Record<string, string> = {
  ADMIN: "Administrador",
  USER: "Usuario",
  OPERATOR: "Operador",
};

const nombreRol = (rol: string) => NOMBRES_ROL[rol] ?? rol;

const iniciales = (nombre: string) =>
  nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((palabra) => palabra[0])
    .join("")
    .toUpperCase();

const mensajeDeError = (error: unknown) => {
  if (isAxiosError(error) && error.response) {
    const mensaje = (error.response.data as { message?: string | string[] })?.message;
    return Array.isArray(mensaje) ? mensaje.join(". ") : mensaje ?? "Ocurrió un error";
  }
  return "No se pudo conectar con el servidor";
};

const estiloCampo =
  "w-full h-[42px] rounded-[8px] border border-[#d5e5db] bg-white px-3 text-[14px] text-[#1f2937] outline-none focus:border-[#22c55e] disabled:bg-[#eef2ef] disabled:text-[#6b7280]";

function Seccion({
  icono,
  titulo,
  descripcion,
  children,
}: {
  icono: ReactNode;
  titulo: string;
  descripcion: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[14px] bg-white border border-[#e5e7eb] shadow-sm p-6">
      <div className="flex items-start gap-3 mb-4">
        <span className="w-[34px] h-[34px] rounded-[8px] bg-[#e8f7ee] text-[#166534] flex items-center justify-center shrink-0">
          {icono}
        </span>
        <div>
          <h3 className="text-[15px] font-bold text-[#1a3028]">{titulo}</h3>
          <p className="text-[12.5px] text-[#6b8f7d]">{descripcion}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function Campo({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1 flex-1 min-w-[240px]">
      <span className="text-[12px] font-semibold text-[#1a3028]">{etiqueta}</span>
      {children}
    </label>
  );
}

function CampoPassword({
  etiqueta,
  valor,
  placeholder,
  alCambiar,
}: {
  etiqueta: string;
  valor: string;
  placeholder: string;
  alCambiar: (valor: string) => void;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <Campo etiqueta={etiqueta}>
      <div className="relative">
        <input
          className={`${estiloCampo} pr-10`}
          type={visible ? "text" : "password"}
          value={valor}
          onChange={(e) => alCambiar(e.target.value)}
          placeholder={placeholder}
          required
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b8f7d]"
        >
          {visible ? <EyeOff className="w-[16px] h-[16px]" /> : <Eye className="w-[16px] h-[16px]" />}
        </button>
      </div>
    </Campo>
  );
}

function BotonGuardar({ guardando, texto }: { guardando: boolean; texto: string }) {
  return (
    <div className="flex justify-end mt-4">
      <button
        type="submit"
        disabled={guardando}
        className="h-[38px] px-5 rounded-[8px] bg-[#1a4d2e] text-white text-[13.5px] font-semibold hover:bg-[#143d24] transition-colors disabled:opacity-50"
      >
        {guardando ? "Guardando..." : texto}
      </button>
    </div>
  );
}

export default function Configuracion() {
  const [perfil, setPerfil] = useState<PerfilBackend | null>(null);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  const [nuevoNombre, setNuevoNombre] = useState("");
  const [nuevoCorreo, setNuevoCorreo] = useState("");
  const [confirmarCorreo, setConfirmarCorreo] = useState("");
  const [passwordActual, setPasswordActual] = useState("");
  const [passwordNueva, setPasswordNueva] = useState("");
  const [confirmarPassword, setConfirmarPassword] = useState("");

  const [guardando, setGuardando] = useState<"nombre" | "correo" | "password" | null>(null);
  const [errores, setErrores] = useState<Record<string, string>>({});

  useEffect(() => {
    getPerfil()
      .then((datos) => {
        setPerfil(datos);
        setNuevoNombre(datos.nombreCompleto);
      })
      .catch((e) => setErrorCarga(mensajeDeError(e)))
      .finally(() => setCargando(false));
  }, []);

  const ponerError = (seccion: string, mensaje: string) =>
    setErrores((anteriores) => ({ ...anteriores, [seccion]: mensaje }));

  const aplicarCuenta = (cuenta: CuentaActualizada) => {
    setPerfil((anterior) =>
      anterior
        ? {
            ...anterior,
            nombre: cuenta.nombre,
            apellido: cuenta.apellido,
            nombreCompleto: cuenta.nombreCompleto,
            correo: cuenta.correo,
          }
        : anterior,
    );
    const sesion = obtenerUsuario();
    if (sesion) {
      guardarSesion({
        usuario: {
          ...sesion,
          nombre: cuenta.nombre,
          apellido: cuenta.apellido,
          correo: cuenta.correo,
        },
      });
    }
  };

  const guardarNombre = async (e: FormEvent) => {
    e.preventDefault();
    ponerError("nombre", "");
    setGuardando("nombre");
    try {
      const cuenta = await cambiarNombre(nuevoNombre);
      aplicarCuenta(cuenta);
      setNuevoNombre(cuenta.nombreCompleto);
      mostrarToast("Nombre actualizado");
    } catch (err) {
      ponerError("nombre", mensajeDeError(err));
    } finally {
      setGuardando(null);
    }
  };

  const guardarCorreo = async (e: FormEvent) => {
    e.preventDefault();
    ponerError("correo", "");
    if (nuevoCorreo.trim().toLowerCase() !== confirmarCorreo.trim().toLowerCase()) {
      ponerError("correo", "Los correos no coinciden");
      return;
    }
    setGuardando("correo");
    try {
      const cuenta = await cambiarCorreo({ nuevoCorreo, confirmarCorreo });
      aplicarCuenta(cuenta);
      setNuevoCorreo("");
      setConfirmarCorreo("");
      mostrarToast("Correo actualizado");
    } catch (err) {
      ponerError("correo", mensajeDeError(err));
    } finally {
      setGuardando(null);
    }
  };

  const guardarPassword = async (e: FormEvent) => {
    e.preventDefault();
    ponerError("password", "");
    if (passwordNueva !== confirmarPassword) {
      ponerError("password", "Las contraseñas nuevas no coinciden");
      return;
    }
    setGuardando("password");
    try {
      await cambiarPassword({ passwordActual, passwordNueva });
      setPasswordActual("");
      setPasswordNueva("");
      setConfirmarPassword("");
      mostrarToast("Contraseña actualizada");
    } catch (err) {
      ponerError("password", mensajeDeError(err));
    } finally {
      setGuardando(null);
    }
  };

  return (
    <div className="flex min-h-screen">
      <BarraLateral />

      <div className="flex-1 flex flex-col min-w-0 bg-[#f4f6f8]">
        <Topbar
          usuario={{
            nombre: perfil?.nombreCompleto ?? "",
            rol: perfil ? nombreRol(perfil.rol) : "",
          }}
        />

        <div className="flex-1 p-8 overflow-y-auto">
          <div className="mb-6">
            <h2 className="flex items-center gap-2 text-[22px] font-bold text-[#1a3028]">
              <Settings className="w-[22px] h-[22px] text-[#22c55e]" strokeWidth={2} />
              Configuración de cuenta
            </h2>
            <p className="text-[13.5px] text-[#6b8f7d] mt-1">
              Administra tu nombre de usuario, correo de acceso y contraseña de seguridad
            </p>
          </div>

          {cargando ? (
            <p className="text-gray-500">Cargando configuración...</p>
          ) : errorCarga || !perfil ? (
            <p className="text-red-600">{errorCarga || "No se pudo cargar la configuración"}</p>
          ) : (
            <div className="flex flex-wrap gap-6 items-start">
              <aside className="w-[260px] shrink-0 rounded-[14px] bg-white border border-[#e5e7eb] shadow-sm p-5">
                <div className="flex items-center gap-3 pb-4 border-b border-[#e5e7eb]">
                  <span className="w-[42px] h-[42px] rounded-full bg-gradient-to-br from-[#166534] to-[#22c55e] text-white text-[14px] font-bold flex items-center justify-center shrink-0">
                    {iniciales(perfil.nombreCompleto)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-[#1a3028] truncate">{perfil.nombreCompleto}</p>
                    <span className="inline-block mt-1 rounded-full bg-[#dcfce7] px-2 py-[1px] text-[11px] font-medium text-[#166534]">
                      {nombreRol(perfil.rol)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 text-[13px]">
                  <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#6b8f7d]">Usuario actual</p>
                  <p className="font-semibold text-[#1a3028] mb-3">{perfil.nombreCompleto}</p>
                  <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#6b8f7d]">Correo vinculado</p>
                  <p className="font-semibold text-[#1a3028] break-words">{perfil.correo}</p>
                </div>

                <div className="mt-4 rounded-[8px] border border-[#d9ece1] bg-[#f6fbf8] p-3 flex gap-2 text-[12px] text-[#4b6b5a]">
                  <ShieldCheck className="w-[16px] h-[16px] shrink-0 text-[#166534]" />
                  <p>Los cambios realizados en esta pantalla se aplican directamente a los datos de tu sesión en AgroSoft.</p>
                </div>
              </aside>

              <div className="flex-1 min-w-[320px] flex flex-col gap-5">
                <form onSubmit={guardarNombre}>
                  <Seccion
                    icono={<User className="w-[17px] h-[17px]" />}
                    titulo="Cambiar nombre de usuario"
                    descripcion="Nombre visible en encabezados, registros de actividades e informes"
                  >
                    <div className="flex flex-wrap gap-4">
                      <Campo etiqueta="Nombre actual">
                        <input className={estiloCampo} value={perfil.nombreCompleto} disabled />
                      </Campo>
                      <Campo etiqueta="Nuevo nombre de usuario">
                        <input className={estiloCampo} value={nuevoNombre} onChange={(e) => setNuevoNombre(e.target.value)} required />
                      </Campo>
                    </div>
                    {errores.nombre && <p className="mt-3 text-[13px] text-red-600">{errores.nombre}</p>}
                    <BotonGuardar guardando={guardando === "nombre"} texto="Guardar nombre" />
                  </Seccion>
                </form>

                <form onSubmit={guardarCorreo}>
                  <Seccion
                    icono={<Mail className="w-[17px] h-[17px]" />}
                    titulo="Cambiar correo electrónico"
                    descripcion={
                      <>
                        Correo actual: <strong className="text-[#1a3028]">{perfil.correo}</strong>
                      </>
                    }
                  >
                    <div className="flex flex-wrap gap-4">
                      <Campo etiqueta="Nuevo correo electrónico">
                        <input className={estiloCampo} type="email" value={nuevoCorreo} onChange={(e) => setNuevoCorreo(e.target.value)} placeholder="nuevo.correo@agrosoft.com" required />
                      </Campo>
                      <Campo etiqueta="Confirmar nuevo correo">
                        <input className={estiloCampo} type="email" value={confirmarCorreo} onChange={(e) => setConfirmarCorreo(e.target.value)} placeholder="Repite el nuevo correo" required />
                      </Campo>
                    </div>
                    {errores.correo && <p className="mt-3 text-[13px] text-red-600">{errores.correo}</p>}
                    <BotonGuardar guardando={guardando === "correo"} texto="Guardar correo" />
                  </Seccion>
                </form>

                <form onSubmit={guardarPassword}>
                  <Seccion
                    icono={<Lock className="w-[17px] h-[17px]" />}
                    titulo="Cambiar contraseña"
                    descripcion="Usa una clave segura de al menos 8 caracteres para proteger tu acceso"
                  >
                    <div className="flex flex-col gap-4">
                      <CampoPassword etiqueta="Contraseña actual" valor={passwordActual} placeholder="Ingresa tu contraseña actual" alCambiar={setPasswordActual} />
                      <div className="flex flex-wrap gap-4">
                        <CampoPassword etiqueta="Nueva contraseña" valor={passwordNueva} placeholder="Mínimo 8 caracteres" alCambiar={setPasswordNueva} />
                        <CampoPassword etiqueta="Confirmar nueva contraseña" valor={confirmarPassword} placeholder="Repite la nueva contraseña" alCambiar={setConfirmarPassword} />
                      </div>
                    </div>
                    {errores.password && <p className="mt-3 text-[13px] text-red-600">{errores.password}</p>}
                    <BotonGuardar guardando={guardando === "password"} texto="Actualizar contraseña" />
                  </Seccion>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
