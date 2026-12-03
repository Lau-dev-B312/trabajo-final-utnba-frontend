import React from 'react'
import { Link } from 'react-router'
import useForm from '../../hooks/useForm'
import useRequest from '../../hooks/useRequest'
import { register } from '../../services/authService'
import TextField from '../../Components/Form/TextField'
import FormButton from '../../Components/Form/FormButton'
import Alert from '../../Components/Alert/Alert'
import BrandLogo from '../../Components/BrandLogo/BrandLogo'

function RegisterScreen() {
  const initial_state = { name: '', email: '', password: '' }
  const { formState, handleChangeInput } = useForm(initial_state)
  const { loading, response, error, sendRequest } = useRequest()

  async function handleSubmit(event) {
    event.preventDefault()
    sendRequest(() => register(formState.name, formState.email, formState.password))
  }

  return (
    <div className='form-screen'>
      <div className='form-card'>
        <div className='form-logo-wrap'>
          <BrandLogo />
        </div>
        <h1 className='form-title'>Crear cuenta</h1>
        <p className='form-subtitle'>Registrate para comprar, vender y publicar lotes de metales</p>
        <form className='form-stack' onSubmit={handleSubmit}>
          <TextField
            name='name'
            label='Nombre completo:'
            type='text'
            value={formState.name}
            onChange={handleChangeInput}
            autoComplete='name'
            placeholder='Maria Lopez'
            minLength={2}
            required
          />
          <TextField
            name='email'
            label='Email:'
            type='email'
            value={formState.email}
            onChange={handleChangeInput}
            autoComplete='email'
            placeholder='maria@mail.com'
            required
          />
          <TextField
            name='password'
            label='Contrasena:'
            type='password'
            value={formState.password}
            onChange={handleChangeInput}
            autoComplete='new-password'
            placeholder='Minimo 6 caracteres'
            minLength={6}
            required
          />
          {error && !loading && <Alert type='error'>{error}</Alert>}

          <FormButton loading={loading} loadingText='Registrando…'>
            Registrarse
          </FormButton>

          {response && !loading && (
            <Alert type='success'>
              Registro exitoso. Revisa tu correo electronico y hace click en el link de activacion para poder iniciar sesion.
            </Alert>
          )}
        </form>
        <p className='form-footer'>
          ¿Ya tenes cuenta? <Link to='/login'>Inicia sesion</Link>
        </p>
      </div>
    </div>
  )
}

export default RegisterScreen
