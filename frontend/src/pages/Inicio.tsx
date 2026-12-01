import BarraLateral from "../components/sidebar";
import Topbar from "../components/Topbar";
import { obtenerUsuario } from "../api/login/sesion";

export default function Inicio() {
  const usuario = obtenerUsuario();

  return (
    <div className="flex min-h-screen">
      <BarraLateral />

      <div className="flex-1 flex flex-col min-w-0 bg-[#f4f6f8]">
        <Topbar />
        <div className="flex-1 p-8 overflow-y-auto">
          <div className="page-header animate-fadeIn">
            <div>
              <div className="page-header-eyebrow">Inicio</div>
              <p className="page-header-sub">
                Bienvenido{usuario ? `, ${usuario.nombre}` : ""} a AgroSoft
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
