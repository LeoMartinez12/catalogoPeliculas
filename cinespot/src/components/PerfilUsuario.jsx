import { useEffect, useState } from 'react';

function PerfilUsuario({ token, alVolver, alCerrarSesion, alSeleccionarTitulo }) {
  const [datosPerfil, setDatosPerfil] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const cargarPerfil = async () => {
      try {
        const respuesta = await fetch('http://localhost:3000/api/perfil', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        const data = await respuesta.json();
        if (!respuesta.ok) {
          setError(data.error || 'Error al cargar el perfil.');
        } else {
          setDatosPerfil(data);
        }
      } catch {
        setError('No se pudo conectar con el servidor.');
      } finally {
        setCargando(false);
      }
    };

    cargarPerfil();
  }, [token]);

  if (cargando) return <p className="mensaje-vacio">Cargando perfil...</p>;
  if (error) return <div className="alerta-error">{error}</div>;
  if (!datosPerfil) return null;

  const { usuario, catalogoPersonal, historialCompras } = datosPerfil;

  return (
    <section className="vista-perfil">
      <div className="perfil-barra-superior">
        <button className="boton-volver" onClick={alVolver}>
          ← Volver al catálogo
        </button>
        <button className="boton-cerrar-sesion" onClick={alCerrarSesion}>
          Cerrar sesión
        </button>
      </div>

      {/* Datos básicos del usuario */}
      <div className="perfil-tarjeta-info">
        <div className="perfil-avatar">
          {usuario.nombre.charAt(0).toUpperCase()}
        </div>
        <div className="perfil-datos">
          <h2>{usuario.nombre}</h2>
          <p>{usuario.correo}</p>
          <span className={`badge-membresia ${usuario.membresia !== 'Ninguna' ? 'activa' : ''}`}>
            Membresía: {usuario.membresia}
          </span>
        </div>
      </div>

      {/* Catálogo personal adquirido */}
      <div className="perfil-seccion">
        <h3>Mi Catálogo Adquirido ({catalogoPersonal.length})</h3>
        {catalogoPersonal.length > 0 ? (
          <div className="grilla-contenido">
            {catalogoPersonal.map((item) => (
              <div
                key={item.id}
                className="tarjeta-pelicula"
                onClick={() => alSeleccionarTitulo(item)}
                style={{ cursor: 'pointer' }}
              >
                <div className="tarjeta-imagen-contenedor">
                  <img src={item.imagen} alt={item.titulo} className="tarjeta-imagen" />
                </div>
                <div className="tarjeta-info">
                  <h4 className="tarjeta-titulo">{item.titulo}</h4>
                  <p className="tarjeta-genero">{item.tipo} · {item.año}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mensaje-vacio">Aún no has comprado películas o series de forma individual.</p>
        )}
      </div>

      {/* Historial de compras y suscripciones */}
      <div className="perfil-seccion">
        <h3>Historial de Compras y Suscripciones</h3>
        {historialCompras.length > 0 ? (
          <div className="tabla-historial-contenedor">
            <table className="tabla-historial">
              <thead>
                <tr>
                  <th>Concepto</th>
                  <th>Tipo</th>
                  <th>Monto</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {historialCompras.map((compra) => (
                  <tr key={compra.id}>
                    <td>{compra.titulo || 'Suscripción CineSpot'}</td>
                    <td>{compra.tipo_compra}</td>
                    <td>${Number(compra.monto).toFixed(2)} MXN</td>
                    <td>{new Date(compra.fecha_compra).toLocaleDateString('es-MX')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mensaje-vacio">No tienes transacciones registradas todavía.</p>
        )}
      </div>
    </section>
  );
}

export default PerfilUsuario;