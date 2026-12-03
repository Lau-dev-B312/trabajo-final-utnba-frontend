import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { FiArrowLeft, FiCheckCircle, FiClock, FiEdit2, FiPackage, FiShoppingBag, FiTrash2, FiUser } from 'react-icons/fi'
import { deleteMaterial, getMaterialById, updateMaterial } from '../../services/materialService'
import {
  OPERATION_LABELS,
  STATUS_LABELS,
  formatDate,
  formatPrice,
  getStoredUser
} from '../../utils/materialFormatters'
import Alert from '../../Components/Alert/Alert'
import './MaterialDetailScreen.css'

function MaterialDetailScreen() {
  const { material_id } = useParams()
  const navigate = useNavigate()

  const [material, setMaterial] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [offerSent, setOfferSent] = useState(false)

  const storedUser = getStoredUser()
  const currentUserId = storedUser?.id || null

  useEffect(() => {
    let active = true
    getMaterialById(material_id)
      .then((res) => {
        if (active) {
          setMaterial(res.data?.material || null)
          setError(null)
        }
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [material_id])

  async function handleStatusChange(newStatus) {
    if (!material || material.estado === newStatus) return
    try {
      setBusy(true)
      setError(null)
      const res = await updateMaterial(material._id, { estado: newStatus })
      setMaterial(res.data?.material)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    if (!material) return
    const confirmed = window.confirm(`¿Eliminar definitivamente el material "${material.nombre}"?`)
    if (!confirmed) return

    try {
      setBusy(true)
      await deleteMaterial(material._id)
      navigate('/materials')
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <div className='surface-card'>
        <p>Cargando detalle del material...</p>
      </div>
    )
  }

  if (error && !material) {
    return (
      <div className='detail-page'>
        <Link to='/materials' className='btn btn--secondary btn--sm detail-back'>
          <FiArrowLeft size={15} />
          <span>Volver a materiales</span>
        </Link>
        <Alert type='error'>{error}</Alert>
      </div>
    )
  }

  if (!material) return null

  const category = material.fk_id_categoria
  const ownerId = material.fk_id_usuario?._id || material.fk_id_usuario
  const ownerName = material.fk_id_usuario?.nombre || 'Vendedor verificado'
  const isOwner = Boolean(currentUserId && ownerId && String(currentUserId) === String(ownerId))

  return (
    <section className='detail-page'>
      <div className='detail-topbar'>
        <Link to='/materials' className='btn btn--secondary btn--sm'>
          <FiArrowLeft size={15} />
          <span>Volver al catálogo</span>
        </Link>

        <div className='page-actions'>
          {!isOwner && material.estado === 'disponible' && (
            <button
              type='button'
              className='btn btn--primary'
              onClick={() => setOfferSent(true)}
              disabled={offerSent}
            >
              {offerSent ? <FiCheckCircle size={15} /> : <FiShoppingBag size={15} />}
              <span>
                {offerSent
                  ? 'Interés enviado'
                  : material.tipo_operacion === 'venta'
                    ? 'Reservar / Consultar lote'
                    : 'Ofrecer material'}
              </span>
            </button>
          )}
          {isOwner && (
            <>
              <Link to={`/materials/${material._id}/edit`} className='btn btn--secondary'>
                <FiEdit2 size={15} />
                <span>Editar</span>
              </Link>
              <button type='button' className='btn btn--danger' disabled={busy} onClick={handleDelete}>
                <FiTrash2 size={15} />
                <span>Eliminar</span>
              </button>
            </>
          )}
        </div>
      </div>

      {error && <Alert type='error'>{error}</Alert>}
      {offerSent && (
        <Alert type='success'>
          Registramos tu interés por <strong>{material.nombre}</strong> publicado por <strong>{ownerName}</strong> ({formatPrice(material.precio_por_kg, material.moneda)}/kg).
        </Alert>
      )}

      <article className='surface-card material-detail-card'>
        {material.imagen_url && (
          <div className='material-detail-media'>
            <img src={material.imagen_url} alt={material.nombre} />
          </div>
        )}

        <div className='material-detail-content'>
          <div className='detail-card__badges'>
            <span className={`badge badge--op-${material.tipo_operacion}`}>
              {OPERATION_LABELS[material.tipo_operacion] || material.tipo_operacion}
            </span>
            <span className={`badge badge--status-${material.estado}`}>
              {STATUS_LABELS[material.estado] || material.estado}
            </span>
            {category ? (
              <Link to={`/categories/${category._id}`} className='category-pill'>
                <span
                  className='category-pill__dot'
                  style={{ backgroundColor: category.color || '#24A148' }}
                />
                <span>{category.nombre}</span>
              </Link>
            ) : (
              <span className='badge'>Sin categoria</span>
            )}
          </div>

          <h1 className='detail-card__title'>{material.nombre}</h1>

          <p className='detail-card__description'>
            {material.descripcion || 'Material recuperable disponible para operaciones industriales y particulares.'}
          </p>

          <div className='detail-card__meta-grid'>
            <div className='detail-meta-item'>
              <FiPackage size={18} />
              <div>
                <span className='detail-meta-item__label'>Cotización por kg</span>
                <strong>{formatPrice(material.precio_por_kg, material.moneda)} / kg</strong>
              </div>
            </div>
            <div className='detail-meta-item'>
              <FiPackage size={18} />
              <div>
                <span className='detail-meta-item__label'>Stock / Volumen</span>
                <strong>{Number(material.stock_kg || 0).toLocaleString('es-AR')} kg</strong>
              </div>
            </div>
            <div className='detail-meta-item'>
              <FiUser size={18} />
              <div>
                <span className='detail-meta-item__label'>Publicado por</span>
                <strong>{ownerName}</strong>
              </div>
            </div>
            <div className='detail-meta-item'>
              <FiClock size={18} />
              <div>
                <span className='detail-meta-item__label'>Fecha de publicación</span>
                <strong>{formatDate(material.fecha_creacion)}</strong>
              </div>
            </div>
          </div>

          {isOwner && (
            <div className='detail-card__section'>
              <h2 className='detail-card__label'>Cambiar disponibilidad rápida</h2>
              <div className='detail-status-actions'>
                {['disponible', 'pausado', 'agotado'].map((statusKey) => (
                  <button
                    key={statusKey}
                    type='button'
                    disabled={busy || material.estado === statusKey}
                    className={`btn btn--sm ${material.estado === statusKey ? 'btn--primary' : 'btn--secondary'}`}
                    onClick={() => handleStatusChange(statusKey)}
                  >
                    {STATUS_LABELS[statusKey]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>
    </section>
  )
}

export default MaterialDetailScreen

