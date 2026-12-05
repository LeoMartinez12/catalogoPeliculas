import { useState } from 'react';

function DetallePelicula({ elemento, usuario, token, alVolver, alActualizarUsuario }) {
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const realizarCompra = async (tipoCompra) => {
    setMensaje('');
    setError('');

    if (!usuario || !token) {
      setError('Debes iniciar sesión para comprar o suscribirte.');
      return;
    }

    setCargando(true);
    try {
      const respuesta = await fetch('http://localhost:3000/api/compras', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          catalogoId: tipoCompra === 'Individual' ? elemento.id : null,
          tipoCompra,
        }),
      });

      const data = await respuesta.json();

      if (!respuesta.ok) {
        setError(data.error || 'No se pudo procesar la compra.');
      } else {
        setMensaje(data.mensaje);
        if (data.membresia) {
          alActualizarUsuario({ ...usuario, membresia: data.membresia });
        }
      }
    } catch {
      setError('Error de conexión con el servidor.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <section className="vista-detalle">
      <button className="boton-volver" onClick={alVolver}>
        ← Volver al catálogo
      </button>

      <div className="detalle-contenedor">
        <div className="detalle-poster">
          <img src={elemento.imagen} alt={`Póster de ${elemento.titulo}`} />
        </div>

        <div className="detalle-info">
          <span className="detalle-etiqueta">{elemento.tipo} · {elemento.año}</span>
          <h2>{elemento.titulo}</h2>
          <p className="detalle-genero">{elemento.genero}</p>
          <p className="detalle-sinopsis">{elemento.sinopsis}</p>

          {mensaje && <div className="alerta-exito">{mensaje}</div>}
          {error && <div className="alerta-error">{error}</div>}

          <div className="opciones-compra">
            <div className="caja-opcion">
              <h4>Compra Individual</h4>
              <p className="precio">${Number(elemento.precio).toFixed(2)} MXN</p>
              <span className="descripcion-opcion">Acceso permanente en tu catálogo personal</span>
              <button
                className="boton-primario"
                disabled={cargando}
                onClick={() => realizarCompra('Individual')}
              >
                Comprar {elemento.tipo === 'Películas' ? 'Película' : 'Serie'}
              </button>
            </div>

            <div className="caja-opcion">
              <h4>Suscripción CineSpot</h4>
              <p className="precio">Desde $149.00 MXN</p>
              <span className="descripcion-opcion">
                {usuario?.membresia && usuario.membresia !== 'Ninguna'
                  ? `Membresía actual: ${usuario.membresia}`
                  : 'Acceso ilimitado a todo el catálogo'}
              </span>
              <div className="botones-suscripcion">
                <button
                  className="boton-secundario"
                  disabled={cargando}
                  onClick={() => realizarCompra('Membresía Mensual')}
                >
                  Mensual ($149)
                </button>
                <button
                  className="boton-secundario"
                  disabled={cargando}
                  onClick={() => realizarCompra('Membresía Anual')}
                >
                  Anual ($1,299)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default DetallePelicula;