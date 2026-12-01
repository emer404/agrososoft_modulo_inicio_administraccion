import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { isAxiosError } from "axios";
import { Lock, LogOut, Pencil, User } from "lucide-react";
import BarraLateral from "../components/sidebar";
import Topbar from "../components/Topbar";
import { mostrarToast } from "../components/toastStore";
import { cerrarSesion, guardarSesion, obtenerUsuario } from "../api/login/sesion";
import { getPerfil } from "../api/perfil/perfilQueries";
import { cambiarPassword, editarPerfil } from "../api/perfil/perfilMutations";
import type { PerfilBackend } from "../api/perfil/perfilTypes";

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

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="flex-1 min-w-[170px] rounded-[10px] border border-[#d9ece1] bg-[#f6fbf8] px-4 py-3">
      <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#6b8f7d]">{etiqueta}</p>
      <p className="mt-1 text-[14px] text-[#1f2937] break-words">{valor || "—"}</p>
    </div>
  );
}

function Tarjeta({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[14px] bg-white border border-[#e5e7eb] shadow-sm p-6">
      <h3 className="text-[15px] font-bold text-[#1a3028] mb-4">{titulo}</h3>
      <div className="flex flex-wrap gap-3">{children}</div>
    </section>
  );
}

export default function Perfil() {
  const [perfil, setPerfil] = useState<PerfilBackend | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState<"editar" | "password" | null>(null);

  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [telefono, setTelefono] = useState("");
  const [passwordActual, setPasswordActual] = useState("");
  const [passwordNueva, setPasswordNueva] = useState("");
  const [errorModal, setErrorModal] = useState("");
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    getPerfil()
      .then(setPerfil)
      .catch((e) => setError(mensajeDeError(e)))
      .finally(() => setCargando(false));
  }, []);

  const abrirEditar = () => {
    if (!perfil) return;
    setNombre(perfil.nombre);
    setApellido(perfil.apellido);
    setTelefono(perfil.telefono);
    setErrorModal("");
    setModal("editar");
  };

  const abrirPassword = () => {
    setPasswordActual("");
    setPasswordNueva("");
    setErrorModal("");
    setModal("password");
  };

  const cerrarModal = () => setModal(null);

  const guardarPerfil = async (e: FormEvent) => {
    e.preventDefault();
    setErrorModal("");
    setGuardando(true);
    try {
      const actualizado = await editarPerfil({ nombre, apellido, telefono });
      setPerfil(actualizado);
      const usuario = obtenerUsuario();
      if (usuario) {
        guardarSesion({
          usuario: { ...usuario, nombre: actualizado.nombre, apellido: actualizado.apellido },
        });
      }
      mostrarToast("Perfil actualizado");
      cerrarModal();
    } catch (err) {
      setErrorModal(mensajeDeError(err));
    } finally {
      setGuardando(false);
    }
  };

  const guardarPassword = async (e: FormEvent) => {
    e.preventDefault();
    setErrorModal("");
    setGuardando(true);
    try {
      await cambiarPassword({ passwordActual, passwordNueva });
      mostrarToast("Contraseña actualizada");
      cerrarModal();
    } catch (err) {
      setErrorModal(mensajeDeError(err));
    } finally {
      setGuardando(false);
    }
  };

  const salir = async () => {
    await cerrarSesion();
    window.location.hash = "login";
  };

  const campo =
    "w-full h-[40px] rounded-[8px] border border-[#D1D5DB] px-3 text-[14px] outline-none focus:border-[#22c55e]";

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
              <User className="w-[22px] h-[22px] text-[#22c55e]" strokeWidth={2} />
              Mi perfil
            </h2>
            <p className="text-[13.5px] text-[#6b8f7d] mt-1">
              Información personal y resumen general de tu unidad productiva
            </p>
          </div>

          {cargando ? (
            <p className="text-gray-500">Cargando perfil...</p>
          ) : error || !perfil ? (
            <p className="text-red-600">{error || "No se pudo cargar el perfil"}</p>
          ) : (
            <div className="flex flex-wrap gap-6 items-start">
              <aside className="w-[240px] shrink-0 rounded-[14px] bg-white border border-[#e5e7eb] shadow-sm p-6 flex flex-col items-center">
                <div className="w-[72px] h-[72px] rounded-full bg-gradient-to-br from-[#166534] to-[#22c55e] text-white text-[24px] font-bold flex items-center justify-center">
                  {iniciales(perfil.nombreCompleto)}
                </div>
                <p className="mt-4 text-[16px] font-bold text-[#1a3028] text-center">
                  {perfil.nombreCompleto}
                </p>
                <span className="mt-2 rounded-full bg-[#e0e7ff] px-3 py-[2px] text-[11px] font-medium text-[#3730a3]">
                  {nombreRol(perfil.rol)}
                </span>

                <div className="mt-6 w-full flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={abrirEditar}
                    className="h-[40px] rounded-[8px] bg-[#1a4d2e] text-white text-[13.5px] font-semibold flex items-center justify-center gap-2 hover:bg-[#143d24] transition-colors"
                  >
                    <Pencil className="w-[14px] h-[14px]" /> Editar perfil
                  </button>
                  <button
                    type="button"
                    onClick={abrirPassword}
                    className="h-[40px] rounded-[8px] border border-[#bbe5cd] bg-[#f1faf5] text-[#166534] text-[13.5px] font-medium flex items-center justify-center gap-2 hover:bg-[#e3f5ea] transition-colors"
                  >
                    <Lock className="w-[14px] h-[14px]" /> Cambiar contraseña
                  </button>
                  <button
                    type="button"
                    onClick={salir}
                    className="h-[40px] rounded-[8px] bg-[#dc2626] text-white text-[13.5px] font-semibold flex items-center justify-center gap-2 hover:bg-[#b91c1c] transition-colors"
                  >
                    <LogOut className="w-[14px] h-[14px]" /> Cerrar sesión
                  </button>
                </div>
              </aside>

              <div className="flex-1 min-w-[320px] flex flex-col gap-5">
                <Tarjeta titulo="Información personal">
                  <Dato etiqueta="Nombre completo" valor={perfil.nombreCompleto} />
                  <Dato etiqueta="Correo electrónico" valor={perfil.correo} />
                  <Dato etiqueta="Teléfono" valor={perfil.telefono} />
                  <Dato etiqueta="Rol" valor={nombreRol(perfil.rol)} />
                </Tarjeta>

                <Tarjeta titulo="Información de la finca">
                  <Dato etiqueta="Equipo en finca" valor={`${perfil.equipoEnFinca} usuarios`} />
                </Tarjeta>
              </div>
            </div>
          )}
        </div>
      </div>

      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={cerrarModal}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={modal === "editar" ? guardarPerfil : guardarPassword}
            className="w-full max-w-[420px] rounded-[14px] bg-white p-6 shadow-xl flex flex-col gap-4"
          >
            <h3 className="text-[17px] font-bold text-[#1a3028]">
              {modal === "editar" ? "Editar perfil" : "Cambiar contraseña"}
            </h3>

            {modal === "editar" ? (
              <>
                <input className={campo} value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre" required />
                <input className={campo} value={apellido} onChange={(e) => setApellido(e.target.value)} placeholder="Apellido" required />
                <input className={campo} value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="Teléfono" required />
              </>
            ) : (
              <>
                <input className={campo} type="password" value={passwordActual} onChange={(e) => setPasswordActual(e.target.value)} placeholder="Contraseña actual" required />
                <input className={campo} type="password" value={passwordNueva} onChange={(e) => setPasswordNueva(e.target.value)} placeholder="Contraseña nueva (mínimo 8 caracteres)" minLength={8} required />
              </>
            )}

            {errorModal && <p className="text-[13px] text-red-600">{errorModal}</p>}

            <div className="flex justify-end gap-2">
              <button type="button" onClick={cerrarModal} className="h-[38px] px-4 rounded-[8px] border border-[#D1D5DB] text-[13.5px] text-[#374151]">
                Cancelar
              </button>
              <button type="submit" disabled={guardando} className="h-[38px] px-4 rounded-[8px] bg-[#1a4d2e] text-white text-[13.5px] font-semibold disabled:opacity-50">
                {guardando ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
