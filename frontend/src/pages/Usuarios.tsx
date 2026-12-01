import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { isAxiosError } from "axios";
import { Pencil, Plus, Search, Trash2, UserCheck, UserX, Users, X } from "lucide-react";
import BarraLateral from "../components/sidebar";
import Topbar from "../components/Topbar";
import { mostrarToast } from "../components/toastStore";
import { obtenerUsuario } from "../api/login/sesion";
import { getRoles, getUsuarios } from "../api/gestion_usuarios/gestionUsuariosQueries";
import {
  agregarUsuario,
  cambiarEstadoUsuario,
  editarUsuario,
  eliminarUsuario,
} from "../api/gestion_usuarios/gestionUsuariosMutations";
import type {
  RolBasicoBackend,
  UsuarioGestionBackend,
} from "../api/gestion_usuarios/gestionUsuariosTypes";

const NOMBRES_ROL: Record<string, string> = {
  ADMIN: "Administrador",
  USER: "Usuario",
  OPERATOR: "Operador",
};

const COLORES_ROL: Record<string, string> = {
  ADMIN: "bg-[#dbeafe] text-[#1d4ed8]",
  USER: "bg-[#dcfce7] text-[#166534]",
  OPERATOR: "bg-[#f3e8ff] text-[#7e22ce]",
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

const fechaCorta = (fecha: string) => fecha.slice(0, 10);

const mensajeDeError = (error: unknown) => {
  if (isAxiosError(error) && error.response) {
    const mensaje = (error.response.data as { message?: string | string[] })?.message;
    return Array.isArray(mensaje) ? mensaje.join(". ") : mensaje ?? "Ocurrió un error";
  }
  return "No se pudo conectar con el servidor";
};

interface FormularioUsuario {
  nombreCompleto: string;
  correo: string;
  rolId: number;
  estado: "ACTIVO" | "INACTIVO";
}

const formularioVacio: FormularioUsuario = {
  nombreCompleto: "",
  correo: "",
  rolId: 0,
  estado: "ACTIVO",
};

export default function Usuarios() {
  const sesion = obtenerUsuario();
  const [usuarios, setUsuarios] = useState<UsuarioGestionBackend[]>([]);
  const [roles, setRoles] = useState<RolBasicoBackend[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [formulario, setFormulario] = useState<FormularioUsuario>(formularioVacio);
  const [errorModal, setErrorModal] = useState("");
  const [guardando, setGuardando] = useState(false);

  const cargar = async () => {
    try {
      const [listaUsuarios, listaRoles] = await Promise.all([getUsuarios(), getRoles()]);
      setUsuarios(listaUsuarios);
      setRoles(listaRoles);
      setError("");
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    Promise.all([getUsuarios(), getRoles()])
      .then(([listaUsuarios, listaRoles]) => {
        setUsuarios(listaUsuarios);
        setRoles(listaRoles);
      })
      .catch((e) => setError(mensajeDeError(e)))
      .finally(() => setCargando(false));
  }, []);

  const cambiarCampo = <K extends keyof FormularioUsuario>(campo: K, valor: FormularioUsuario[K]) =>
    setFormulario((anterior) => ({ ...anterior, [campo]: valor }));

  const abrirAgregar = () => {
    setEditandoId(null);
    setFormulario({ ...formularioVacio, rolId: roles.find((r) => r.nombre === "USER")?.id ?? roles[0]?.id ?? 0 });
    setErrorModal("");
    setModalAbierto(true);
  };

  const abrirEditar = (usuario: UsuarioGestionBackend) => {
    setEditandoId(usuario.id);
    setFormulario({
      nombreCompleto: usuario.nombreCompleto,
      correo: usuario.correo,
      rolId: usuario.rolId,
      estado: usuario.estado === "ACTIVO" ? "ACTIVO" : "INACTIVO",
    });
    setErrorModal("");
    setModalAbierto(true);
  };

  const guardar = async (e: FormEvent) => {
    e.preventDefault();
    setErrorModal("");
    setGuardando(true);
    try {
      if (editandoId === null) {
        await agregarUsuario(formulario);
        mostrarToast("Usuario agregado");
      } else {
        const { nombreCompleto, rolId, estado } = formulario;
        await editarUsuario(editandoId, { nombreCompleto, rolId });
        const original = usuarios.find((usuario) => usuario.id === editandoId);
        if (original && original.estado !== estado) {
          await cambiarEstadoUsuario(editandoId, estado);
        }
        mostrarToast("Usuario actualizado");
      }
      setModalAbierto(false);
      await cargar();
    } catch (err) {
      setErrorModal(mensajeDeError(err));
    } finally {
      setGuardando(false);
    }
  };

  const alternarEstado = async (usuario: UsuarioGestionBackend) => {
    const nuevoEstado = usuario.estado === "ACTIVO" ? "INACTIVO" : "ACTIVO";
    try {
      await cambiarEstadoUsuario(usuario.id, nuevoEstado);
      mostrarToast(nuevoEstado === "ACTIVO" ? "Usuario activado" : "Usuario desactivado");
      await cargar();
    } catch (err) {
      mostrarToast(mensajeDeError(err));
    }
  };

  const eliminar = async (usuario: UsuarioGestionBackend) => {
    if (!window.confirm(`¿Eliminar a ${usuario.nombreCompleto}?`)) return;
    try {
      await eliminarUsuario(usuario.id);
      mostrarToast("Usuario eliminado");
      await cargar();
    } catch (err) {
      mostrarToast(mensajeDeError(err));
    }
  };

  const texto = busqueda.trim().toLowerCase();
  const visibles = usuarios.filter(
    (usuario) =>
      !texto ||
      usuario.nombreCompleto.toLowerCase().includes(texto) ||
      usuario.correo.toLowerCase().includes(texto) ||
      nombreRol(usuario.rol).toLowerCase().includes(texto),
  );

  const campo =
    "w-full h-[42px] rounded-[8px] border border-[#bbe5cd] bg-white px-3 text-[14px] text-[#1f2937] outline-none focus:border-[#22c55e] disabled:bg-[#eef2ef] disabled:text-[#6b7280]";

  return (
    <div className="flex min-h-screen">
      <BarraLateral />

      <div className="flex-1 flex flex-col min-w-0 bg-[#f4f6f8]">
        <Topbar
          usuario={{
            nombre: sesion ? `${sesion.nombre} ${sesion.apellido}`.trim() : "",
            rol: "",
          }}
        />

        <div className="flex-1 p-8 overflow-y-auto">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
            <div>
              <h2 className="flex items-center gap-2 text-[22px] font-bold text-[#1a3028]">
                <Users className="w-[22px] h-[22px] text-[#22c55e]" strokeWidth={2} />
                Usuarios
              </h2>
              <p className="text-[13.5px] text-[#6b8f7d] mt-1">
                Administración de integrantes de la finca y permisos de acceso
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-[15px] h-[15px] text-[#7d8c86]" />
                <input
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar usuario o rol..."
                  className="h-[38px] w-[220px] rounded-[8px] border border-[#D1D5DB] bg-white pl-9 pr-3 text-[13.5px] outline-none focus:border-[#22c55e]"
                />
              </div>
              <button
                type="button"
                onClick={abrirAgregar}
                className="h-[38px] px-4 rounded-[8px] bg-[#1a4d2e] text-white text-[13.5px] font-semibold flex items-center gap-2 hover:bg-[#143d24] transition-colors"
              >
                <Plus className="w-[15px] h-[15px]" /> Agregar usuario
              </button>
            </div>
          </div>

          {cargando ? (
            <p className="text-gray-500">Cargando usuarios...</p>
          ) : error ? (
            <p className="text-red-600">{error}</p>
          ) : visibles.length === 0 ? (
            <p className="text-gray-500">No hay usuarios para mostrar</p>
          ) : (
            <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(260px,1fr))]">
              {visibles.map((usuario) => {
                const activo = usuario.estado === "ACTIVO";
                return (
                  <article key={usuario.id} className="rounded-[12px] bg-white border border-[#e5e7eb] shadow-sm p-4">
                    <div className="flex items-start gap-3">
                      <span className="w-[38px] h-[38px] rounded-full bg-gradient-to-br from-[#166534] to-[#22c55e] text-white text-[13px] font-bold flex items-center justify-center shrink-0">
                        {iniciales(usuario.nombreCompleto)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[14px] font-semibold text-[#1a3028] truncate">{usuario.nombreCompleto}</p>
                        <p className="text-[12px] text-[#6b8f7d] truncate">{usuario.correo}</p>
                      </div>
                      <span
                        className={`rounded-full px-2 py-[2px] text-[11px] font-medium ${
                          activo ? "bg-[#dcfce7] text-[#166534]" : "bg-[#f3f4f6] text-[#6b7280]"
                        }`}
                      >
                        {activo ? "Activo" : "Inactivo"}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <span className={`rounded-full px-2 py-[2px] text-[11px] font-medium ${COLORES_ROL[usuario.rol] ?? "bg-[#f3f4f6] text-[#374151]"}`}>
                        {nombreRol(usuario.rol)}
                      </span>
                      <span className="text-[11px] text-[#9ca3af]">Desde {fechaCorta(usuario.creadoEn)}</span>
                    </div>

                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => abrirEditar(usuario)}
                        className="flex-1 h-[32px] rounded-[8px] border border-[#bbe5cd] bg-[#f1faf5] text-[#166534] text-[12.5px] font-medium flex items-center justify-center gap-1 hover:bg-[#e3f5ea]"
                      >
                        <Pencil className="w-[13px] h-[13px]" /> Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => alternarEstado(usuario)}
                        className="flex-1 h-[32px] rounded-[8px] border border-[#bbe5cd] bg-[#f1faf5] text-[#166534] text-[12.5px] font-medium flex items-center justify-center gap-1 hover:bg-[#e3f5ea]"
                      >
                        {activo ? <UserX className="w-[13px] h-[13px]" /> : <UserCheck className="w-[13px] h-[13px]" />}
                        {activo ? "Desactivar" : "Activar"}
                      </button>
                      <button
                        type="button"
                        onClick={() => eliminar(usuario)}
                        aria-label="Eliminar usuario"
                        className="w-[32px] h-[32px] rounded-[8px] bg-[#dc2626] text-white flex items-center justify-center hover:bg-[#b91c1c]"
                      >
                        <Trash2 className="w-[14px] h-[14px]" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {modalAbierto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setModalAbierto(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={guardar}
            className="w-full max-w-[420px] rounded-[14px] bg-white shadow-xl"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#e5e7eb]">
              <h3 className="text-[16px] font-bold text-[#1a3028]">
                {editandoId === null ? "Agregar usuario" : "Editar usuario"}
              </h3>
              <button
                type="button"
                onClick={() => setModalAbierto(false)}
                aria-label="Cerrar"
                className="w-[30px] h-[30px] rounded-[8px] border border-[#e5e7eb] bg-[#f6f8f7] text-[#6b7280] flex items-center justify-center hover:bg-[#eef2ef]"
              >
                <X className="w-[15px] h-[15px]" />
              </button>
            </div>

            <div className="flex flex-col gap-4 px-6 py-5">
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-[#1a3028]">Nombre completo</span>
                <input className={campo} value={formulario.nombreCompleto} onChange={(e) => cambiarCampo("nombreCompleto", e.target.value)} required />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-[#1a3028]">Correo electrónico</span>
                <input className={campo} type="email" value={formulario.correo} onChange={(e) => cambiarCampo("correo", e.target.value)} disabled={editandoId !== null} required />
              </label>

              <div className="flex gap-4">
                <label className="flex flex-col gap-1 flex-1">
                  <span className="text-[12px] font-semibold text-[#1a3028]">Rol</span>
                  <select className={campo} value={formulario.rolId} onChange={(e) => cambiarCampo("rolId", Number(e.target.value))} required>
                    {roles.map((rol) => (
                      <option key={rol.id} value={rol.id}>
                        {nombreRol(rol.nombre)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1 flex-1">
                  <span className="text-[12px] font-semibold text-[#1a3028]">Estado</span>
                  <select className={campo} value={formulario.estado} onChange={(e) => cambiarCampo("estado", e.target.value as "ACTIVO" | "INACTIVO")}>
                    <option value="ACTIVO">Activo</option>
                    <option value="INACTIVO">Inactivo</option>
                  </select>
                </label>
              </div>

              {errorModal && <p className="text-[13px] text-red-600">{errorModal}</p>}

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setModalAbierto(false)} className="h-[38px] px-5 rounded-[8px] border border-[#bbe5cd] bg-[#f1faf5] text-[13.5px] font-medium text-[#166534] hover:bg-[#e3f5ea]">
                  Cancelar
                </button>
                <button type="submit" disabled={guardando} className="h-[38px] px-5 rounded-[8px] bg-[#1a4d2e] text-white text-[13.5px] font-semibold hover:bg-[#143d24] disabled:opacity-50">
                  {guardando ? "Guardando..." : editandoId === null ? "Agregar usuario" : "Guardar cambios"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
