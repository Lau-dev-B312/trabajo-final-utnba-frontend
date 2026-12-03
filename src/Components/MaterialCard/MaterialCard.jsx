import React from 'react'
import { Link } from 'react-router'
import { FiEdit2, FiEye, FiTrash2, FiUser } from 'react-icons/fi'
import {
  OPERATION_LABELS,
  STATUS_LABELS,
  formatPrice
} from '../../utils/materialFormatters'
import './MaterialCard.css'

function MaterialCard({ material, currentUserId, onDelete, busyId }) {
  const category = material.fk_id_categoria
  const ownerId = material.fk_id_usuario?._id || material.fk_id_usuario
  const ownerName = material.fk_id_usuario?.nombre || 'Vendedor verificado'
  const isOwner = Boolean(currentUserId && ownerId && String(currentUserId) === String(ownerId))
  const isBusy = busyId === material._id

  return (
    <article className='metal-card'>
      <Link to={`/materials/${material._id}`} className='metal-card__media'>
        {material.imagen_url ? (
          <img src={material.imagen_url} alt={material.nombre} className='metal-card__img' />
        ) : (
          <div className='metal-card__placeholder'>
            <span>{material.nombre?.slice(0, 2).toUpperCase() || 'MR'}</span>
          </div>
        )}
        <div className='metal-card__badges-top'>
          <span className={`badge badge--op-${material.tipo_operacion}`}>
            {OPERATION_LABELS[material.tipo_operacion] || material.tipo_operacion}
          </span>
          <span className={`badge badge--status-${material.estado}`}>
            {STATUS_LABELS[material.estado] || material.estado}
          </span>
        </div>
      </Link>

      <div className='metal-card__body'>
        <h3 className='metal-card__title'>
          <Link to={`/materials/${material._id}`}>{material.nombre}</Link>
        </h3>

        <p className='metal-card__desc'>
          {material.descripcion
            ? material.descripcion.length > 110
              ? `${material.descripcion.slice(0, 110)}…`
              : material.descripcion
            : 'Material recuperable para cotizacion industrial o particular.'}
        </p>

        <div className='metal-card__metrics'>
          <div>
            <span className='metal-card__metric-label'>Precio / kg</span>
            <strong className='metal-card__metric-val'>
              {formatPrice(material.precio_por_kg, material.moneda)}
            </strong>
          </div>
          <div>
            <span className='metal-card__metric-label'>Stock disponible</span>
            <strong className='metal-card__metric-val'>
              {Number(material.stock_kg || 0).toLocaleString('es-AR')} kg
            </strong>
          </div>
        </div>

        <div className='metal-card__meta'>
          {category ? (
            <Link to={`/categories/${category._id}`} className='category-pill'>
              <span
                className='category-pill__dot'
                style={{ backgroundColor: category.color || '#24A148' }}
              />
              <span>{category.nombre}</span>
            </Link>
          ) : (
            <span className='metal-card__nocat'>Sin categoria</span>
          )}
          <span className='metal-card__nocat' style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <FiUser size={12} />
            {ownerName}
          </span>
        </div>

        <div className='metal-card__actions'>
          <Link to={`/materials/${material._id}`} className='btn btn--primary btn--sm'>
            <FiEye size={14} />
            <span>Ver publicación</span>
          </Link>
          {isOwner && (
            <>
              <Link to={`/materials/${material._id}/edit`} className='btn btn--secondary btn--sm'>
                <FiEdit2 size={14} />
                <span>Editar</span>
              </Link>
              <button
                type='button'
                className='btn btn--danger btn--sm'
                disabled={isBusy}
                onClick={() => onDelete(material)}
              >
                <FiTrash2 size={14} />
                <span>Eliminar</span>
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  )
}

export default MaterialCard

