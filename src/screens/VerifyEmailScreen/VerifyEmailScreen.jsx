import React, { useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import useRequest from '../../hooks/useRequest'
import { verifyEmail } from '../../services/authService'
import Alert from '../../Components/Alert/Alert'
import BrandLogo from '../../Components/BrandLogo/BrandLogo'

function VerifyEmailScreen() {
  const [searchParams] = useSearchParams()
  const verification_token = searchParams.get('verification_token')
  const { loading, response, error, sendRequest } = useRequest()
  const navigate = useNavigate()

  useEffect(() => {
    if (verification_token) {
      sendRequest(() => verifyEmail(verification_token))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [verification_token])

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
        <h1 className='form-title'>Verificacion de email</h1>
        <p className='form-subtitle'>Estamos confirmando tu cuenta, espera un momento</p>

        <div className='form-stack'>
          {!verification_token && (
            <Alert type='error'>No encontramos el token de verificacion en el link</Alert>
          )}
          {loading && <Alert type='info'>Verificando tu email...</Alert>}
          {error && !loading && (
            <Alert type='error'>
              {error}. Podes solicitar un nuevo correo de verificacion desde la pantalla de reenvio.
            </Alert>
          )}
          {response && !loading && (
            <Alert type='success'>
              ¡Email verificado con exito! Te redirigimos al inicio de sesion en unos segundos...
            </Alert>
          )}
        </div>

        <p className='form-footer'>
          <Link to='/login'>Ir a iniciar sesion</Link>
        </p>
      </div>
    </div>
  )
}

export default VerifyEmailScreen
