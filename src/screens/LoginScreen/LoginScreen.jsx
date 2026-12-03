import React, { useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import useForm from '../../hooks/useForm'
import { login } from '../../services/authService'
import useRequest from '../../hooks/useRequest'
import TextField from '../../Components/Form/TextField'
import FormButton from '../../Components/Form/FormButton'
import Alert from '../../Components/Alert/Alert'
import BrandLogo from '../../Components/BrandLogo/BrandLogo'

function LoginScreen() {
  const initial_state = { email: '', password: '' }
  const { formState, handleChangeInput } = useForm(initial_state)
  const { loading, response, error, sendRequest } = useRequest()
  const navigate = useNavigate()

  async function handleSubmit(event) {
    event.preventDefault()
    sendRequest(() => login(formState.email, formState.password))
  }

  useEffect(() => {
    if (response && response.data?.auth_token) {
      localStorage.setItem('auth_token', response.data.auth_token)
      if (response.data.user) {
        localStorage.setItem('auth_user', JSON.stringify(response.data.user))
      }
      navigate('/')
    }
  }, [response, navigate])

  return (
    <div className='form-screen'>
      <div className='form-card'>
        <div className='form-logo-wrap'>
          <BrandLogo />
        </div>
        <h1 className='form-title'>Iniciar sesion</h1>
        <p className='form-subtitle'>Ingresá a tu cuenta para publicar y gestionar tus lotes de metales</p>
        <form className='form-stack' onSubmit={handleSubmit}>
          <TextField
            name='email'
            label='Email:'
            type='email'
            value={formState.email}
            onChange={handleChangeInput}
            autoComplete='email'
            placeholder='tu@email.com'
            required
          />
          <TextField
            name='password'
            label='Contrasena:'
            type='password'
            value={formState.password}
            onChange={handleChangeInput}
            autoComplete='current-password'
            placeholder='••••••••'
            required
          />
          {error && !loading && <Alert type='error'>{error}</Alert>}

          <FormButton loading={loading} loadingText='Iniciando sesion…'>
            Iniciar sesion
          </FormButton>

          {response && !loading && <Alert type='success'>Inicio de sesion exitoso</Alert>}
        </form>
        <p className='form-footer'>
          ¿Olvidaste tu contrasena? <Link to='/forgot-password'>Recuperala aca</Link>
          <br />
          ¿No recibiste el mail de verificacion? <Link to='/resend-email-verification'>Reenviar verificacion</Link>
          <br />
          ¿No tenes cuenta? <Link to='/register'>Registrate</Link>
        </p>
      </div>
    </div>
  )
}

export default LoginScreen
