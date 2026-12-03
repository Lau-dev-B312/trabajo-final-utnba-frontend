import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { FiArrowLeft } from 'react-icons/fi'
import { createCategory, getCategoryById, updateCategory } from '../../services/categoryService'
import TextField from '../../Components/Form/TextField'
import TextArea from '../../Components/Form/TextArea'
import FormButton from '../../Components/Form/FormButton'
import Alert from '../../Components/Alert/Alert'

const PRESET_COLORS = [
  '#24A148',
  '#10B981',
  '#0EA5E9',
  '#F59E0B',
  '#EF4444',
  '#8B5CF6',
  '#EC4899',
  '#64748B'
]

function CategoryFormScreen() {
  const { category_id } = useParams()
  const isEditing = Boolean(category_id)
  const navigate = useNavigate()

  const [formState, setFormState] = useState({
    nombre: '',
    descripcion: '',
    color: '#24A148'
  })
  const [loadingInitial, setLoadingInitial] = useState(isEditing)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!isEditing) return

    async function loadCategory() {
      try {
        setLoadingInitial(true)
        setError(null)
        const res = await getCategoryById(category_id)
        const cat = res.data?.category
        if (cat) {
          setFormState({
            nombre: cat.nombre || '',
            descripcion: cat.descripcion || '',
            color: cat.color || '#24A148'
          })
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setLoadingInitial(false)
      }
    }

    loadCategory()
  }, [isEditing, category_id])

  function handleChange(event) {
    const { name, value } = event.target
    setFormState((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (formState.nombre.trim().length < 2) {
      setError('El nombre de la categoria debe tener al menos 2 caracteres')
      return
    }

    const payload = {
      nombre: formState.nombre.trim(),
      descripcion: formState.descripcion.trim(),
      color: formState.color
    }

    try {
      setSubmitting(true)
      setError(null)

      if (isEditing) {
        await updateCategory(category_id, payload)
        navigate(`/categories/${category_id}`)
      } else {
        const res = await createCategory(payload)
        const createdId = res.data?.category?._id
        navigate(createdId ? `/categories/${createdId}` : '/categories')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loadingInitial) {
    return (
      <div className='surface-card'>
        <p>Cargando formulario de categoria...</p>
      </div>
    )
  }

  return (
    <section className='detail-page'>
      <div className='detail-topbar'>
        <Link
          to={isEditing ? `/categories/${category_id}` : '/categories'}
          className='btn btn--secondary btn--sm'
        >
          <FiArrowLeft size={15} />
          <span>{isEditing ? 'Volver al detalle' : 'Volver a categorias'}</span>
        </Link>
      </div>

      <div className='surface-card'>
        <h1 className='page-title' style={{ marginBottom: '6px' }}>
          {isEditing ? 'Editar categoria' : 'Nueva categoria'}
        </h1>
        <p className='page-subtitle' style={{ marginBottom: '20px' }}>
          Personaliza el nombre, descripcion y color identificador de la categoria.
        </p>

        <form className='form-stack' onSubmit={handleSubmit}>
          <TextField
            name='nombre'
            label='Nombre *'
            value={formState.nombre}
            onChange={handleChange}
            placeholder='Ej: Metales No Ferrosos, Metales Ferrosos, Cableado'
            minLength={2}
            maxLength={50}
            required
          />

          <TextArea
            name='descripcion'
            label='Descripcion'
            value={formState.descripcion}
            onChange={handleChange}
            placeholder='Opcional: para que usas esta categoria...'
            maxLength={200}
          />

          <div className='form-field'>
            <label className='form-field__label' htmlFor='color'>
              Color identificador
            </label>
            <div className='color-picker-row'>
              {PRESET_COLORS.map((preset) => (
                <button
                  key={preset}
                  type='button'
                  className={`color-swatch-btn${
                    formState.color.toUpperCase() === preset ? ' color-swatch-btn--active' : ''
                  }`}
                  style={{ backgroundColor: preset }}
                  onClick={() => setFormState((prev) => ({ ...prev, color: preset }))}
                  aria-label={`Elegir color ${preset}`}
                />
              ))}
              <input
                id='color'
                name='color'
                type='color'
                value={formState.color}
                onChange={handleChange}
                className='color-input-native'
                title='Elegir color personalizado'
              />
            </div>
          </div>

          {error && <Alert type='error'>{error}</Alert>}

          <FormButton loading={submitting} loadingText='Guardando…'>
            {isEditing ? 'Guardar cambios' : 'Crear categoria'}
          </FormButton>
        </form>
      </div>
    </section>
  )
}

export default CategoryFormScreen

