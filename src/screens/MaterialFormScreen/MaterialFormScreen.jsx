import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { FiArrowLeft } from 'react-icons/fi'
import { createMaterial, getMaterialById, updateMaterial } from '../../services/materialService'
import { getCategories } from '../../services/categoryService'
import { METAL_IMAGE_PRESETS, getStoredUser } from '../../utils/materialFormatters'
import {
  processAndModerateImageFile,
  validateTextFrontend,
  validateTitleFrontend
} from '../../utils/moderation'
import TextField from '../../Components/Form/TextField'
import TextArea from '../../Components/Form/TextArea'
import FormButton from '../../Components/Form/FormButton'
import Alert from '../../Components/Alert/Alert'

function MaterialFormScreen() {
  const { material_id } = useParams()
  const [searchParams] = useSearchParams()
  const isEditing = Boolean(material_id)
  const navigate = useNavigate()

  const initialCategoryFromQuery = searchParams.get('categoria_id') || ''
  const storedUser = getStoredUser()
  const currentUserId = storedUser?.id || null

  const [formState, setFormState] = useState({
    nombre: '',
    descripcion: '',
    tipo_operacion: 'compra',
    precio_por_kg: '0',
    moneda: 'ARS',
    stock_kg: '0',
    estado: 'disponible',
    imagen_url: '/images/Cobre.jpeg',
    categoria_id: initialCategoryFromQuery
  })

  const [categories, setCategories] = useState([])
  const [loadingInitial, setLoadingInitial] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [imageFeedback, setImageFeedback] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    const categoriesPromise = getCategories({ mine: true })
    const materialPromise = isEditing ? getMaterialById(material_id) : Promise.resolve(null)

    Promise.all([categoriesPromise, materialPromise])
      .then(([categoriesRes, materialRes]) => {
        if (!active) return
        setCategories(categoriesRes.data?.categories || [])

        if (materialRes?.data?.material) {
          const m = materialRes.data.material
          const ownerId = m.fk_id_usuario?._id || m.fk_id_usuario
          if (currentUserId && ownerId && String(ownerId) !== String(currentUserId)) {
            setError('Solo podes editar materiales publicados por tu cuenta.')
            return
          }
          setFormState({
            nombre: m.nombre || '',
            descripcion: m.descripcion || '',
            tipo_operacion: m.tipo_operacion || 'compra',
            precio_por_kg: String(m.precio_por_kg ?? 0),
            moneda: m.moneda || 'ARS',
            stock_kg: String(m.stock_kg ?? 0),
            estado: m.estado || 'disponible',
            imagen_url: m.imagen_url || '',
            categoria_id: m.fk_id_categoria?._id || ''
          })
        }
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoadingInitial(false)
      })

    return () => {
      active = false
    }
  }, [isEditing, material_id, currentUserId])

  function handleChange(event) {
    const { name, value } = event.target
    setFormState((prev) => ({ ...prev, [name]: value }))
  }

  async function handleImageUpload(event) {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      setUploadingImage(true)
      setError(null)
      setImageFeedback(null)
      const dataUrl = await processAndModerateImageFile(file)
      setFormState((prev) => ({ ...prev, imagen_url: dataUrl }))
      setImageFeedback('Imagen validada y optimizada correctamente.')
    } catch (err) {
      setError(err.message)
    } finally {
      setUploadingImage(false)
      event.target.value = ''
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const titleErr = validateTitleFrontend(formState.nombre)
    if (titleErr) {
      setError(titleErr)
      return
    }

    const descErr = validateTextFrontend(formState.descripcion, 'La descripción')
    if (descErr) {
      setError(descErr)
      return
    }

    const payload = {
      nombre: formState.nombre.trim(),
      descripcion: formState.descripcion.trim(),
      tipo_operacion: formState.tipo_operacion,
      precio_por_kg: Number(formState.precio_por_kg) || 0,
      moneda: formState.moneda,
      stock_kg: Number(formState.stock_kg) || 0,
      estado: formState.estado,
      imagen_url: formState.imagen_url.trim(),
      categoria_id: formState.categoria_id || null
    }

    try {
      setSubmitting(true)
      setError(null)

      if (isEditing) {
        await updateMaterial(material_id, payload)
        navigate(`/materials/${material_id}`)
      } else {
        const res = await createMaterial(payload)
        const createdId = res.data?.material?._id
        navigate(createdId ? `/materials/${createdId}` : '/materials')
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
        <p>Cargando formulario de material...</p>
      </div>
    )
  }

  return (
    <section className='detail-page'>
      <div className='detail-topbar'>
        <Link to={isEditing ? `/materials/${material_id}` : '/materials'} className='btn btn--secondary btn--sm'>
          <FiArrowLeft size={15} />
          <span>{isEditing ? 'Volver al detalle' : 'Volver a materiales'}</span>
        </Link>
      </div>

      <div className='surface-card'>
        <h1 className='page-title' style={{ marginBottom: '6px' }}>
          {isEditing ? 'Editar material' : 'Publicar material de compra / venta'}
        </h1>
        <p className='page-subtitle' style={{ marginBottom: '20px' }}>
          Ingresá los datos del metal, su cotización por kilogramo y asociá una categoría.
        </p>

        <form className='form-stack' onSubmit={handleSubmit}>
          <TextField
            name='nombre'
            label='Nombre del material *'
            value={formState.nombre}
            onChange={handleChange}
            placeholder='Ej: Cobre electrolitico, Bronce industrial, Aluminio...'
            minLength={2}
            maxLength={100}
            required
          />

          <TextArea
            name='descripcion'
            label='Descripción / Especificaciones'
            value={formState.descripcion}
            onChange={handleChange}
            placeholder='Ej: Cables pelados, caños limpios, virutas o piezas industriales...'
            maxLength={1000}
          />

          <div className='form-row'>
            <div className='form-field'>
              <label className='form-field__label' htmlFor='tipo_operacion'>
                Tipo de operación
              </label>
              <select
                id='tipo_operacion'
                name='tipo_operacion'
                className='form-field__select'
                value={formState.tipo_operacion}
                onChange={handleChange}
              >
                <option value='compra'>Compra (Compramos)</option>
                <option value='venta'>Venta (Vendemos)</option>
              </select>
            </div>

            <div className='form-field'>
              <label className='form-field__label' htmlFor='estado'>
                Disponibilidad
              </label>
              <select
                id='estado'
                name='estado'
                className='form-field__select'
                value={formState.estado}
                onChange={handleChange}
              >
                <option value='disponible'>Disponible</option>
                <option value='pausado'>Pausado</option>
                <option value='agotado'>Agotado</option>
              </select>
            </div>
          </div>

          <div className='form-row'>
            <TextField
              name='precio_por_kg'
              label='Precio por kg'
              type='number'
              min='0'
              step='0.01'
              value={formState.precio_por_kg}
              onChange={handleChange}
            />

            <div className='form-field'>
              <label className='form-field__label' htmlFor='moneda'>
                Moneda
              </label>
              <select
                id='moneda'
                name='moneda'
                className='form-field__select'
                value={formState.moneda}
                onChange={handleChange}
              >
                <option value='ARS'>ARS (Pesos argentinos)</option>
                <option value='USD'>USD (Dólares)</option>
              </select>
            </div>
          </div>

          <div className='form-row'>
            <TextField
              name='stock_kg'
              label='Stock / Volumen estimado (kg)'
              type='number'
              min='0'
              step='1'
              value={formState.stock_kg}
              onChange={handleChange}
            />

            <div className='form-field'>
              <label className='form-field__label' htmlFor='categoria_id'>
                Categoría de metal
              </label>
              <select
                id='categoria_id'
                name='categoria_id'
                className='form-field__select'
                value={formState.categoria_id}
                onChange={handleChange}
              >
                <option value=''>Sin categoria</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className='form-field'>
            <label className='form-field__label' htmlFor='device_image_upload'>
              Subir foto desde tu dispositivo (JPG, PNG o WebP con moderación automática)
            </label>
            <input
              id='device_image_upload'
              type='file'
              accept='image/jpeg,image/png,image/webp'
              className='form-field__input'
              disabled={uploadingImage}
              onChange={handleImageUpload}
            />
            {uploadingImage && (
              <span className='page-subtitle' style={{ fontSize: '0.85rem' }}>
                Validando y optimizando imagen…
              </span>
            )}
            {imageFeedback && (
              <span style={{ fontSize: '0.85rem', color: 'var(--brand-primary)', fontWeight: 600 }}>
                {imageFeedback}
              </span>
            )}
            {formState.imagen_url && (
              <div style={{ marginTop: '8px' }}>
                <img
                  src={formState.imagen_url}
                  alt='Vista previa del material'
                  style={{
                    width: '140px',
                    height: '95px',
                    objectFit: 'cover',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color)'
                  }}
                />
              </div>
            )}
          </div>

          <div className='form-row'>
            <div className='form-field'>
              <label className='form-field__label' htmlFor='preset_image'>
                O elegir imagen predefinida del catálogo
              </label>
              <select
                id='preset_image'
                className='form-field__select'
                value={METAL_IMAGE_PRESETS.some((p) => p.url === formState.imagen_url) ? formState.imagen_url : ''}
                onChange={(e) => {
                  if (e.target.value) {
                    setImageFeedback(null)
                    setFormState((prev) => ({ ...prev, imagen_url: e.target.value }))
                  }
                }}
              >
                <option value=''>Elegir foto del catálogo…</option>
                {METAL_IMAGE_PRESETS.map((preset) => (
                  <option key={preset.url} value={preset.url}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>

            <TextField
              name='imagen_url'
              label='O pegar URL de imagen (opcional)'
              value={formState.imagen_url.startsWith('data:image/') ? '' : formState.imagen_url}
              onChange={handleChange}
              placeholder='/images/Cobre.jpeg o https://...'
            />
          </div>

          {categories.length === 0 && (
            <Alert type='info'>
              Todavía no creaste categorías propias. Podés{' '}
              <Link to='/categories/new' style={{ fontWeight: 700, textDecoration: 'underline' }}>
                crear una categoría ahora
              </Link>{' '}
              o guardar el material sin categoría.
            </Alert>
          )}

          {error && <Alert type='error'>{error}</Alert>}

          <FormButton loading={submitting} loadingText='Guardando…'>
            {isEditing ? 'Guardar cambios' : 'Publicar material'}
          </FormButton>
        </form>
      </div>
    </section>
  )
}

export default MaterialFormScreen

