import { useState } from 'react';

function AuthVista({ alIniciarSesion, alVolver }) {
  const [esRegistro, setEsRegistro] = useState(false);
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const manejarSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    const endpoint = esRegistro
      ? 'http://localhost:3000/api/auth/register'
      : 'http://localhost:3000/api/auth/login';

    const payload = esRegistro
      ? { nombre, correo, password }
      : { correo, password };

    try {
      const respuesta = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await respuesta.json();

      if (!respuesta.ok) {
        setError(data.error || 'Ocurrió un error.');
      } else {
        alIniciarSesion(data.usuario, data.token);
      }
    } catch {
      setError('No se pudo conectar con el servidor backend.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <section className="vista-auth">
      <button className="boton-volver" onClick={alVolver}>
        ← Volver al catálogo
      </button>

      <div className="auth-tarjeta">
        <h2>{esRegistro ? 'Crear cuenta en CineSpot' : 'Iniciar sesión'}</h2>
        <p className="auth-subtitulo">
          {esRegistro
            ? 'Regístrate para guardar tus favoritos y comprar títulos.'
            : 'Ingresa con tu correo y contraseña para acceder a tu cuenta.'}
        </p>

        {error && <div className="alerta-error">{error}</div>}

        <form onSubmit={manejarSubmit} className="auth-formulario">
          {esRegistro && (
            <div className="campo-grupo">
              <label>Nombre completo</label>
              <input
                type="text"
                placeholder="Ej. Leonardo Martínez"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
              />
            </div>
          )}

          <div className="campo-grupo">
            <label>Correo electrónico</label>
            <input
              type="email"
              placeholder="correo@ejemplo.com"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              required
            />
          </div>

          <div className="campo-grupo">
            <label>Contraseña</label>
            <input
              type="password"
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="boton-primario" disabled={cargando}>
            {cargando
              ? 'Procesando...'
              : esRegistro
              ? 'Crear usuario'
              : 'Entrar'}
          </button>
        </form>

        <p className="auth-cambio">
          {esRegistro ? '¿Ya tienes una cuenta?' : '¿Aún no tienes cuenta?'}{' '}
          <button
            type="button"
            className="boton-enlace"
            onClick={() => {
              setEsRegistro(!esRegistro);
              setError('');
            }}
          >
            {esRegistro ? 'Inicia sesión aquí' : 'Crear nuevo usuario'}
          </button>
        </p>
      </div>
    </section>
  );
}

export default AuthVista;