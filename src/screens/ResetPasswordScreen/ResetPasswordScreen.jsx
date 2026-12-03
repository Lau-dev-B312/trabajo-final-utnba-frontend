import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import useForm from '../../hooks/useForm'
import useRequest from '../../hooks/useRequest'
import { resetPassword } from '../../services/authService'
import TextField from '../../Components/Form/TextField'
import FormButton from '../../Components/Form/FormButton'
import Alert from '../../Components/Alert/Alert'
import BrandLogo from '../../Components/BrandLogo/BrandLogo'

function ResetPasswordScreen() {
  const [searchParams] = useSearchParams()
  const reset_token = searchParams.get('reset_token')

  const initial_state = { password: '', confirm_password: '' }
  const { formState, handleChangeInput } = useForm(initial_state)
  const { loading, response, error, sendRequest } = useRequest()
  const [confirmation_error, setConfirmationError] = useState(null)
  const navigate = useNavigate()

  async function handleSubmit(event) {
    event.preventDefault()

    if (formState.password !== formState.confirm_password) {
      setConfirmationError('Las contrasenas no coinciden')
      return
    }

    setConfirmationError(null)
    sendRequest(() => resetPassword(reset_token, formState.password))
  }

  useEffect(() => {
    if (response) {
      const timeout = setTimeout(() => navigate('/login'), 3000)
      return () => clearTimeout(timeout)
    }
  }, [response, navigate])

  return (
    <div className='form-screen'>
      <div className='form-card'>
        <div className='form-logo-wrap'>
          <BrandLogo />
        </div>
        <h1 className='form-title'>Nueva contrasena</h1>
        <p className='form-subtitle'>Ingresa tu nueva contrasena para volver a acceder</p>
        {reset_token ? (
          <form className='form-stack' onSubmit={handleSubmit}>
            <TextField
              name='password'
              label='Nueva contrasena:'
              type='password'
              value={formState.password}
              onChange={handleChangeInput}
              autoComplete='new-password'
              minLength={6}
              required
            />
            <TextField
              name='confirm_password'
              label='Confirmar contrasena:'
              type='password'
              value={formState.confirm_password}
              onChange={handleChangeInput}
              autoComplete='new-password'
              minLength={6}
              required
            />
            {confirmation_error && <Alert type='error'>{confirmation_error}</Alert>}
            {error && !loading && <Alert type='error'>{error}</Alert>}
            <FormButton loading={loading} loadingText='Restableciendo…'>
              Restablecer contrasena
            </FormButton>
            {response && !loading && (
              <Alert type='success'>
                ¡Contrasena restablecida con exito! Te redirigimos al inicio de sesion...
              </Alert>
            )}
          </form>
        ) : (
          <div className='form-stack'>
            <Alert type='error'>
              No encontramos el token de restablecimiento en el link. Pedi un nuevo correo.
            </Alert>
          </div>
        )}
        <p className='form-footer'>
          ¿No te llego el mail? <Link to='/forgot-password'>Pedir un nuevo link</Link>
        </p>
      </div>
    </div>
  )
}

export default ResetPasswordScreen
