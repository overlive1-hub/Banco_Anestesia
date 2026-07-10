import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSession, signIn, signOut } from '../lib/auth'
import AdminPanel from '../components/AdminPanel'

export default function Admin() {
  const session = useSession()

  if (session === undefined) return <div className="page centered">Cargando…</div>

  if (!session) return <AdminLogin />

  return (
    <div className="page">
      <header className="page-header">
        <Link to="/" className="back-link">
          ← Inicio
        </Link>
        <h1>Administrador</h1>
        <button className="btn" onClick={signOut}>
          Cerrar sesión
        </button>
      </header>
      <AdminPanel />
    </div>
  )
}

function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await signIn(email, password)
    } catch (err) {
      setError('Correo o contraseña incorrectos.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page centered">
      <form className="login-form" onSubmit={handleSubmit}>
        <h1>Acceso administrador</h1>
        <input
          type="email"
          placeholder="Correo"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <p className="error-text">{error}</p>}
        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? 'Entrando…' : 'Entrar'}
        </button>
        <Link to="/" className="back-link">
          ← Volver
        </Link>
      </form>
    </div>
  )
}
