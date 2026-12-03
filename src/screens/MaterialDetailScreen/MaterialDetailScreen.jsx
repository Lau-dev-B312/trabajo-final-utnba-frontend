import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import {
  FiArrowLeft,
  FiCheckCircle,
  FiClock,
  FiEdit2,
  FiMail,
  FiMessageSquare,
  FiPackage,
  FiSend,
  FiShoppingBag,
  FiTrash2,
  FiUser
} from 'react-icons/fi'
import {
  createMaterialInquiry,
  deleteMaterial,
  getMaterialById,
  getMaterialInquiries,
  replyMaterialInquiry,
  updateMaterial
} from '../../services/materialService'
import {
  OPERATION_LABELS,
  STATUS_LABELS,
  formatDate,
  formatPrice,
  getStoredUser
} from '../../utils/materialFormatters'
import { validateTextFrontend } from '../../utils/moderation'
import Alert from '../../Components/Alert/Alert'
import './MaterialDetailScreen.css'

function MaterialDetailScreen() {
  const { material_id } = useParams()
  const navigate = useNavigate()

  const [material, setMaterial] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const [myInquiry, setMyInquiry] = useState(null)
  const [inquiries, setInquiries] = useState([])
  const [showContactForm, setShowContactForm] = useState(false)
  const [contactMsg, setContactMsg] = useState('')
  const [contactInfo, setContactInfo] = useState('')
  const [sendingInquiry, setSendingInquiry] = useState(false)
  const [replyDrafts, setReplyDrafts] = useState({})
  const [replyingId, setReplyingId] = useState(null)

  const isAuthenticated = Boolean(localStorage.getItem('auth_token'))
  const storedUser = getStoredUser()
  const currentUserId = storedUser?.id || null

  useEffect(() => {
    let active = true
    const detailPromise = getMaterialById(material_id)
    const inquiriesPromise = isAuthenticated
      ? getMaterialInquiries(material_id).catch(() => null)
      : Promise.resolve(null)

    Promise.all([detailPromise, inquiriesPromise])
      .then(([matRes, inqRes]) => {
        if (!active) return
        setMaterial(matRes.data?.material || null)
        if (inqRes?.data) {
          setMyInquiry(inqRes.data.myInquiry || null)
          setInquiries(inqRes.data.inquiries || [])
        }
        setError(null)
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
  }, [material_id, isAuthenticated])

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

  async function handleSendInquiry(event) {
    event.preventDefault()
    const cleanMsg = contactMsg.trim()
    if (cleanMsg.length < 4) {
      setError('Escribí un mensaje de al menos 4 caracteres para el vendedor.')
      return
    }
    const msgErr = validateTextFrontend(cleanMsg, 'El mensaje')
    if (msgErr) {
      setError(msgErr)
      return
    }
    const infoErr = validateTextFrontend(contactInfo, 'El dato de contacto')
    if (infoErr) {
      setError(infoErr)
      return
    }

    try {
      setSendingInquiry(true)
      setError(null)
      const res = await createMaterialInquiry(material._id, {
        mensaje: cleanMsg,
        contacto: contactInfo.trim() || storedUser?.email || ''
      })
      setMyInquiry(res.data?.inquiry || null)
      setShowContactForm(false)
      setContactMsg('')
      setContactInfo('')
    } catch (err) {
      setError(err.message)
    } finally {
      setSendingInquiry(false)
    }
  }

  async function handleReplySubmit(inquiryId) {
    const replyText = (replyDrafts[inquiryId] || '').trim()
    if (replyText.length < 2) {
      setError('Escribí una respuesta de al menos 2 caracteres.')
      return
    }
    const replyErr = validateTextFrontend(replyText, 'La respuesta')
    if (replyErr) {
      setError(replyErr)
      return
    }

    try {
      setReplyingId(inquiryId)
      setError(null)
      const res = await replyMaterialInquiry(material._id, inquiryId, replyText)
      const updated = res.data?.inquiry
      if (updated) {
        setInquiries((prev) => prev.map((item) => (item._id === inquiryId ? updated : item)))
        setReplyDrafts((prev) => ({ ...prev, [inquiryId]: '' }))
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setReplyingId(null)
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
          {!isAuthenticated && material.estado === 'disponible' && (
            <Link to='/login' className='btn btn--primary'>
              <FiShoppingBag size={15} />
              <span>Iniciá sesión para ofertar / contactar</span>
            </Link>
          )}

          {isAuthenticated && !isOwner && material.estado === 'disponible' && (
            myInquiry ? (
              <span className='btn btn--primary' style={{ cursor: 'default', opacity: 0.9 }}>
                <FiCheckCircle size={15} />
                <span>Interés enviado</span>
              </span>
            ) : (
              <button
                type='button'
                className='btn btn--primary'
                onClick={() => setShowContactForm((prev) => !prev)}
              >
                <FiShoppingBag size={15} />
                <span>
                  {material.tipo_operacion === 'venta'
                    ? 'Consultar / Reservar lote'
                    : 'Ofrecer material'}
                </span>
              </button>
            )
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
                <span className='detail-meta-item__label'>Precio por kg</span>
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

      {isAuthenticated && !isOwner && showContactForm && !myInquiry && (
        <div className='surface-card'>
          <h2 className='detail-card__label' style={{ marginBottom: '8px' }}>
            Contactar a {ownerName}
          </h2>
          <p className='page-subtitle' style={{ marginBottom: '14px' }}>
            Enviá tu consulta u oferta por este lote. Tu interés quedará guardado en tu perfil.
          </p>
          <form className='form-stack' onSubmit={handleSendInquiry}>
            <div className='form-field'>
              <label className='form-field__label' htmlFor='inquiry_msg'>
                Mensaje para el vendedor *
              </label>
              <textarea
                id='inquiry_msg'
                className='form-field__textarea'
                rows={3}
                maxLength={500}
                required
                value={contactMsg}
                onChange={(e) => setContactMsg(e.target.value)}
                placeholder='Ej: Hola, me interesa comprar 100 kg del lote. ¿En qué zona se retira?'
              />
            </div>

            <div className='form-field'>
              <label className='form-field__label' htmlFor='inquiry_contact'>
                Tu medio de contacto (opcional, por defecto tu email registrado)
              </label>
              <input
                id='inquiry_contact'
                type='text'
                className='form-field__input'
                maxLength={120}
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                placeholder={storedUser?.email || 'Ej: correo@ejemplo.com o teléfono'}
              />
            </div>

            <div className='page-actions'>
              <button type='submit' className='btn btn--primary' disabled={sendingInquiry}>
                <FiSend size={14} />
                <span>{sendingInquiry ? 'Enviando…' : 'Enviar consulta e interés'}</span>
              </button>
              <button
                type='button'
                className='btn btn--secondary'
                onClick={() => setShowContactForm(false)}
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {isAuthenticated && !isOwner && myInquiry && (
        <div className='surface-card'>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            <FiCheckCircle size={18} color='var(--brand-primary)' />
            <h2 className='detail-card__label' style={{ margin: 0 }}>
              Ya demostraste interés en esta publicación ({formatDate(myInquiry.fecha_creacion)})
            </h2>
          </div>
          <p style={{ marginBottom: '8px' }}>
            <strong>Tu mensaje:</strong> {myInquiry.mensaje}
          </p>
          {myInquiry.contacto && (
            <p style={{ marginBottom: '8px', color: 'var(--text-secondary)' }}>
              <strong>Contacto compartido:</strong> {myInquiry.contacto}
            </p>
          )}
          {myInquiry.respuesta_vendedor ? (
            <Alert type='success'>
              <strong>Respuesta de {ownerName}:</strong> {myInquiry.respuesta_vendedor}
            </Alert>
          ) : (
            <Alert type='info'>
              El vendedor recibió tu consulta. Cuando responda, vas a ver su mensaje acá mismo.
            </Alert>
          )}
        </div>
      )}

      {isOwner && (
        <div className='surface-card'>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <FiMessageSquare size={18} color='var(--brand-primary)' />
            <h2 className='detail-card__label' style={{ margin: 0 }}>
              Consultas de interesados ({inquiries.length})
            </h2>
          </div>

          {inquiries.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>
              Todavía ningún usuario envió consultas por esta publicación.
            </p>
          ) : (
            <div className='form-stack'>
              {inquiries.map((inq) => (
                <div
                  key={inq._id}
                  style={{
                    padding: '14px',
                    borderRadius: '10px',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-subtle, #f8fafc)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '6px' }}>
                    <strong>
                      <FiUser size={13} style={{ marginRight: '5px' }} />
                      {inq.fk_id_comprador?.nombre || 'Usuario'}
                    </strong>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      <FiMail size={12} style={{ marginRight: '4px' }} />
                      {inq.contacto || inq.fk_id_comprador?.email || 'Sin contacto'} · {formatDate(inq.fecha_creacion)}
                    </span>
                  </div>
                  <p style={{ marginBottom: '10px' }}>{inq.mensaje}</p>

                  {inq.respuesta_vendedor ? (
                    <Alert type='success'>
                      <strong>Tu respuesta:</strong> {inq.respuesta_vendedor}
                    </Alert>
                  ) : (
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <input
                        type='text'
                        className='form-field__input'
                        style={{ flex: '1 1 240px' }}
                        placeholder='Escribí una respuesta para el interesado…'
                        value={replyDrafts[inq._id] || ''}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({ ...prev, [inq._id]: e.target.value }))
                        }
                      />
                      <button
                        type='button'
                        className='btn btn--primary btn--sm'
                        disabled={replyingId === inq._id}
                        onClick={() => handleReplySubmit(inq._id)}
                      >
                        <FiSend size={13} />
                        <span>{replyingId === inq._id ? 'Enviando…' : 'Responder'}</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export default MaterialDetailScreen
