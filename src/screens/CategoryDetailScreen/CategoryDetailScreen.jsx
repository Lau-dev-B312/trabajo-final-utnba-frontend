import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { FiArrowLeft, FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi'
import { deleteCategory, getCategoryById } from '../../services/categoryService'
import { deleteMaterial } from '../../services/materialService'
import { getStoredUser } from '../../utils/materialFormatters'
import MaterialCard from '../../Components/MaterialCard/MaterialCard'
import Alert from '../../Components/Alert/Alert'

function CategoryDetailScreen() {
  const { category_id } = useParams()
  const navigate = useNavigate()

  const [category, setCategory] = useState(null)
  const [materials, setMaterials] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)
  const [deletingCategory, setDeletingCategory] = useState(false)
  const [error, setError] = useState(null)

  const currentUserId = getStoredUser()?.id || null

  function loadDetail(active = true) {
    getCategoryById(category_id)
      .then((res) => {
        if (!active) return
        setCategory(res.data?.category || null)
        setMaterials(res.data?.materials || [])
        setError(null)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
  }

  useEffect(() => {
    let active = true
    loadDetail(active)
    return () => { active = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category_id])

  async function handleDeleteCategory() {
    if (!category) return
    const confirmed = window.confirm(
      `¿Eliminar la categoria "${category.nombre}"? Sus materiales asociados quedaran sin categoria.`
    )
    if (!confirmed) return

    try {
      setDeletingCategory(true)
      await deleteCategory(category._id)
      navigate('/categories')
    } catch (err) {
      setError(err.message)
      setDeletingCategory(false)
    }
  }

  async function handleDeleteMaterial(material) {
    const confirmed = window.confirm(`¿Eliminar el material "${material.nombre}"?`)
    if (!confirmed) return

    try {
      setBusyId(material._id)
      await deleteMaterial(material._id)
      setMaterials((prev) => prev.filter((m) => m._id !== material._id))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  if (loading) {
    return (
      <div className='surface-card'>
        <p>Cargando detalle de categoria...</p>
      </div>
    )
  }

  if (error && !category) {
    return (
      <div className='categories-page'>
        <Link to='/categories' className='btn btn--secondary btn--sm' style={{ alignSelf: 'flex-start' }}>
          <FiArrowLeft size={15} />
          <span>Volver a categorias</span>
        </Link>
        <Alert type='error'>{error}</Alert>
      </div>
    )
  }

  if (!category) return null

  const categoryOwnerId = category.fk_id_usuario?._id || category.fk_id_usuario
  const isCategoryOwner = Boolean(currentUserId && categoryOwnerId && String(currentUserId) === String(categoryOwnerId))

  return (
    <section className='categories-page'>
      <div className='detail-topbar'>
        <Link to='/categories' className='btn btn--secondary btn--sm'>
          <FiArrowLeft size={15} />
          <span>Volver a categorias</span>
        </Link>

        <div className='page-actions'>
          <Link to={`/materials/new?categoria_id=${category._id}`} className='btn btn--primary btn--sm'>
            <FiPlus size={15} />
            <span>Publicar en esta categoria</span>
          </Link>
          {isCategoryOwner && (
            <>
              <Link to={`/categories/${category._id}/edit`} className='btn btn--secondary btn--sm'>
                <FiEdit2 size={15} />
                <span>Editar</span>
              </Link>
              <button
                type='button'
                className='btn btn--danger btn--sm'
                disabled={deletingCategory}
                onClick={handleDeleteCategory}
              >
                <FiTrash2 size={15} />
                <span>Eliminar</span>
              </button>
            </>
          )}
        </div>
      </div>

      {error && <Alert type='error'>{error}</Alert>}

      <div className='surface-card'>
        <div className='category-card__header' style={{ marginBottom: '10px' }}>
          <span
            className='category-card__swatch'
            style={{ backgroundColor: category.color || '#24A148' }}
          />
          <div>
            <h1 className='page-title'>{category.nombre}</h1>
            <p className='page-subtitle'>{materials.length} material(es) en esta categoria</p>
          </div>
        </div>
        <p style={{ color: 'var(--text-secondary)' }}>
          {category.descripcion || 'Esta categoria no tiene descripcion.'}
        </p>
      </div>

      {materials.length === 0 ? (
        <div className='empty-state'>
          <h2 className='empty-state__title'>No hay materiales en esta categoria</h2>
          <p className='empty-state__text'>
            Podes publicar un nuevo metal o reciclable directamente en esta categoria.
          </p>
          <Link to={`/materials/new?categoria_id=${category._id}`} className='btn btn--primary'>
            <FiPlus size={16} />
            <span>Publicar material en {category.nombre}</span>
          </Link>
        </div>
      ) : (
        <div className='materials-grid'>
          {materials.map((material) => (
            <MaterialCard
              key={material._id}
              material={material}
              currentUserId={currentUserId}
              busyId={busyId}
              onDelete={handleDeleteMaterial}
            />
          ))}
        </div>
      )}
    </section>
  )
}

export default CategoryDetailScreen

