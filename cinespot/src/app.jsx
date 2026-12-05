import { useState, useEffect, useMemo } from 'react';
import Tarjeta from './components/tarjeta';
import DetallePelicula from './components/DetallePelicula';
import AuthVista from './components/AuthVista';
import PerfilUsuario from './components/PerfilUsuario';
import './app.css';

function App() {
  // Estados de sesión
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem('cinespot_usuario');
    return guardado ? JSON.parse(guardado) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('cinespot_token') || '');

  // Estados de catálogo y filtros
  const [catalogo, setCatalogo] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('Todas');
  const [filtroGenero, setFiltroGenero] = useState('Todos');
  const [verSoloFavoritos, setVerSoloFavoritos] = useState(false);

  // Control de navegación entre vistas ('catalogo' | 'detalle' | 'auth' | 'perfil')
  const [vistaActual, setVistaActual] = useState('catalogo');
  const [seleccionado, setSeleccionado] = useState(null);
  const [avisoGlobal, setAvisoGlobal] = useState('');

  // Cargar catálogo desde PostgreSQL vía Backend
  const cargarCatalogo = async (tokenActual = token) => {
    try {
      setCargando(true);
      const headers = tokenActual ? { Authorization: `Bearer ${tokenActual}` } : {};
      const respuesta = await fetch('http://localhost:3000/api/catalogo', { headers });
      const data = await respuesta.json();
      if (respuesta.ok) {
        setCatalogo(data);
      }
    } catch (error) {
      console.error('Error al cargar catálogo:', error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarCatalogo(token);
  }, [token]);

  // Extraer lista única de géneros individuales desde el catálogo
  const listaGeneros = useMemo(() => {
    const setGeneros = new Set();
    catalogo.forEach((item) => {
      item.genero.split('·').forEach((g) => setGeneros.add(g.trim()));
    });
    return ['Todos', ...Array.from(setGeneros).sort()];
  }, [catalogo]);

  // Guardar sesión al iniciar sesión o registrarse
  const manejarInicioSesion = (datosUsuario, nuevoToken) => {
    setUsuario(datosUsuario);
    setToken(nuevoToken);
    localStorage.setItem('cinespot_usuario', JSON.stringify(datosUsuario));
    localStorage.setItem('cinespot_token', nuevoToken);
    setAvisoGlobal('');
    setVistaActual('catalogo');
  };

  const manejarCerrarSesion = () => {
    setUsuario(null);
    setToken('');
    localStorage.removeItem('cinespot_usuario');
    localStorage.removeItem('cinespot_token');
    setVerSoloFavoritos(false);
    setVistaActual('catalogo');
  };

  const actualizarDatosUsuario = (usuarioActualizado) => {
    setUsuario(usuarioActualizado);
    localStorage.setItem('cinespot_usuario', JSON.stringify(usuarioActualizado));
  };

  // Marcar / desmarcar favoritos en PostgreSQL
  const alternarFavorito = async (id) => {
    if (!usuario || !token) {
      setAvisoGlobal('Inicia sesión para guardar tus películas y series favoritas.');
      setVistaActual('auth');
      return;
    }

    try {
      const respuesta = await fetch('http://localhost:3000/api/favoritos/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ catalogoId: id }),
      });

      if (respuesta.ok) {
        const data = await respuesta.json();
        setCatalogo((prev) =>
          prev.map((item) => (item.id === id ? { ...item, favorito: data.favorito } : item))
        );
      }
    } catch (error) {
      console.error('Error al actualizar favorito:', error);
    }
  };

  // Abrir vista completa de detalles
  const abrirDetalle = (elemento) => {
    // Buscamos el objeto completo en catalogo por si viene desde el perfil
    const completo = catalogo.find((c) => c.id === elemento.id) || elemento;
    setSeleccionado(completo);
    setVistaActual('detalle');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Lógica combinada: Búsqueda + Tipo + Género + Favoritos
  const contenidoFiltrado = catalogo.filter((item) => {
    const coincideBusqueda = item.titulo.toLowerCase().includes(busqueda.toLowerCase());
    const coincideTipo = filtroTipo === 'Todas' || item.tipo === filtroTipo;
    const coincideGenero =
      filtroGenero === 'Todos' ||
      item.genero.toLowerCase().includes(filtroGenero.toLowerCase());
    const coincideFavorito = verSoloFavoritos ? item.favorito : true;

    return coincideBusqueda && coincideTipo && coincideGenero && coincideFavorito;
  });

  return (
    <div className="app-contenedor">
      {/* Barra superior de navegación */}
      <nav className="barra-superior">
        <h1
          className="logo-marca"
          onClick={() => setVistaActual('catalogo')}
          title="Ir al inicio"
        >
          CINESPOT
        </h1>

        <div className="acciones-usuario">
          {usuario ? (
            <button
              className={`boton-perfil ${vistaActual === 'perfil' ? 'activo' : ''}`}
              onClick={() => setVistaActual('perfil')}
            >
              <span className="avatar-mini">{usuario.nombre.charAt(0).toUpperCase()}</span>
              {usuario.nombre}
            </button>
          ) : (
            <button
              className="boton-login-nav"
              onClick={() => {
                setAvisoGlobal('');
                setVistaActual('auth');
              }}
            >
              Iniciar sesión
            </button>
          )}
        </div>
      </nav>

      {avisoGlobal && vistaActual === 'auth' && (
        <div className="alerta-info">{avisoGlobal}</div>
      )}

      {/* VISTA 1: CATÁLOGO PRINCIPAL */}
      {vistaActual === 'catalogo' && (
        <>
          <header className="cabecera">
            <h2 className="eslogan">Busca tu pelicula favorita</h2>

            <div className="contenedor-busqueda">
              <svg
                className="icono-lupa"
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input
                type="text"
                className="barra-busqueda"
                placeholder="Buscar películas o series..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>

            <div className="barra-filtros-completa">
              <div className="filtros">
                <button
                  className={filtroTipo === 'Todas' && !verSoloFavoritos ? 'activo' : ''}
                  onClick={() => {
                    setFiltroTipo('Todas');
                    setVerSoloFavoritos(false);
                  }}
                >
                  Todas
                </button>
                <button
                  className={filtroTipo === 'Películas' && !verSoloFavoritos ? 'activo' : ''}
                  onClick={() => {
                    setFiltroTipo('Películas');
                    setVerSoloFavoritos(false);
                  }}
                >
                  Peliculas
                </button>
                <button
                  className={filtroTipo === 'Series' && !verSoloFavoritos ? 'activo' : ''}
                  onClick={() => {
                    setFiltroTipo('Series');
                    setVerSoloFavoritos(false);
                  }}
                >
                  Series
                </button>
                <button
                  className={verSoloFavoritos ? 'activo' : ''}
                  onClick={() => {
                    if (!usuario) {
                      setAvisoGlobal('Inicia sesión para ver tu lista de favoritos.');
                      setVistaActual('auth');
                    } else {
                      setVerSoloFavoritos(true);
                    }
                  }}
                >
                  Favoritos
                </button>
              </div>

              {/* Nuevo filtro por género */}
              <div className="filtro-genero-contenedor">
                <label htmlFor="select-genero">Género:</label>
                <select
                  id="select-genero"
                  className="select-genero"
                  value={filtroGenero}
                  onChange={(e) => setFiltroGenero(e.target.value)}
                >
                  {listaGeneros.map((genero) => (
                    <option key={genero} value={genero}>
                      {genero}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </header>

          <div className="encabezado-grilla">
            <h3>
              {verSoloFavoritos
                ? 'Tus favoritos'
                : filtroGenero !== 'Todos'
                ? `En tendencia · ${filtroGenero}`
                : 'En tendencia'}
            </h3>
          </div>

          <main className="grilla-contenido">
            {cargando ? (
              <p className="mensaje-vacio">Cargando catálogo desde la base de datos...</p>
            ) : contenidoFiltrado.length > 0 ? (
              contenidoFiltrado.map((item) => (
                <Tarjeta
                  key={item.id}
                  elemento={item}
                  alCambiarFavorito={alternarFavorito}
                  alSeleccionar={abrirDetalle}
                />
              ))
            ) : (
              <p className="mensaje-vacio">No se encontró contenido con esos filtros.</p>
            )}
          </main>
        </>
      )}

      {/* VISTA 2: DETALLE DE PELÍCULA / SERIE Y COMPRA */}
      {vistaActual === 'detalle' && seleccionado && (
        <DetallePelicula
          elemento={seleccionado}
          usuario={usuario}
          token={token}
          alVolver={() => setVistaActual('catalogo')}
          alActualizarUsuario={actualizarDatosUsuario}
        />
      )}

      {/* VISTA 3: LOGIN Y REGISTRO */}
      {vistaActual === 'auth' && (
        <AuthVista
          alIniciarSesion={manejarInicioSesion}
          alVolver={() => setVistaActual('catalogo')}
        />
      )}

      {/* VISTA 4: PERFIL E HISTORIAL DEL USUARIO */}
      {vistaActual === 'perfil' && usuario && (
        <PerfilUsuario
          token={token}
          alVolver={() => setVistaActual('catalogo')}
          alCerrarSesion={manejarCerrarSesion}
          alSeleccionarTitulo={abrirDetalle}
        />
      )}
    </div>
  );
}

export default App;