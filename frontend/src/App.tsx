import { useEffect, useState } from "react";
import Inicio from "./pages/Inicio";
import Inventario from "./pages/Inventario";
import Perfil from "./pages/Perfil";
import Usuarios from "./pages/Usuarios";
import Configuracion from "./pages/Configuracion";
import Login from "./pages/modulo_inicio_sesion/Login";
import CrearCuenta from "./pages/modulo_inicio_sesion/CrearCuenta";
import RecuperarContrasena from "./pages/modulo_inicio_sesion/RecuperarContrasena";
import VerificarCodigo from "./pages/modulo_inicio_sesion/VerificarCodigo";
import ActualizarContrasena from "./pages/modulo_inicio_sesion/ActualizarContrasena";
import ConfirmarCuenta from "./pages/modulo_inicio_sesion/verificarcorreo";
import ChatAsistente from "./components/ChatAsistente";
import Toast from "./components/Toast";
import { obtenerUsuario } from "./api/login/sesion";

// Re-exportación histórica: los componentes importan el tipo desde "../App"
export type { Producto } from "./pages/Inventario";

const obtenerRuta = () => window.location.hash.replace(/^#/, "") || "login";

// Rutas privadas donde se muestra el chat flotante del asistente
// (agrega aquí cada página nueva: "ventas", "cultivos", ...)
const RUTAS_CON_ASISTENTE = new Set(["inicio", "inventario", "perfil", "usuarios", "configuracion"]);

// Rutas del módulo de inicio de sesión donde también se muestra el asistente
const RUTAS_PUBLICAS_CON_ASISTENTE = new Set([
  "login",
  "crear-cuenta",
  "recuperar-contrasena",
  "verificar-codigo",
  "actualizar-contrasena",
  "confirmar-cuenta",
]);

function App() {
  const [ruta, setRuta] = useState(obtenerRuta);

  useEffect(() => {
    const alCambiarHash = () => setRuta(obtenerRuta());
    window.addEventListener("hashchange", alCambiarHash);
    return () => window.removeEventListener("hashchange", alCambiarHash);
  }, []);

  // La cookie de sesión es HttpOnly: el frontend solo puede comprobar el
  // perfil guardado; el backend valida el token en cada petición.
  const autenticado = Boolean(obtenerUsuario());

  const contenido = (() => {
    switch (ruta) {
      case "crear-cuenta":
        return <CrearCuenta />;
      case "recuperar-contrasena":
        return <RecuperarContrasena />;
      case "verificar-codigo":
        return <VerificarCodigo />;
      case "actualizar-contrasena":
        return <ActualizarContrasena />;
      case "confirmar-cuenta":
        return <ConfirmarCuenta />;
      case "inicio":
        return autenticado ? <Inicio /> : <Login />;
      case "configuracion":
        return autenticado ? <Configuracion /> : <Login />;
      case "usuarios":
        return autenticado ? <Usuarios /> : <Login />;
      case "perfil":
        return autenticado ? <Perfil /> : <Login />;
      case "inventario":
        return autenticado ? <Inventario /> : <Login />;
      default:
        return <Login />;
    }
  })();

  return (
    <>
      {contenido}
      <Toast />
      {(RUTAS_PUBLICAS_CON_ASISTENTE.has(ruta) ||
        (autenticado && RUTAS_CON_ASISTENTE.has(ruta))) && <ChatAsistente />}
    </>
  );
}

export default App;
