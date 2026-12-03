import React, { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { FiEdit2, FiEye, FiPlus, FiTrash2 } from 'react-icons/fi'
import { deleteCategory, getCategories } from '../../services/categoryService'
import { getStoredUser } from '../../utils/materialFormatters'
import Alert from '../../Components/Alert/Alert'
import './CategoriesListScreen.css'

function CategoriesListScreen() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState(null)
  const [feedback, setFeedback] = useState(null)

  const currentUserId = getStoredUser()?.id || null

  const loadCategories = useCallback(async () => {
    try {
      setError(null)
      const res = await getCategories()
      setCategories(res.data?.categories || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    getCategories()
      .then((res) => {
        if (active) {
          setCategories(res.data?.categories || [])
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
  }, [])

  async function handleDelete(category) {
    const confirmed = window.confirm(
      `¿Eliminar la categoria "${category.nombre}"? Sus materiales asociados quedaran sin categoria.`
    )
    if (!confirmed) return

    try {
      setBusyId(category._id)
      setError(null)
      setFeedback(null)
      const res = await deleteCategory(category._id)
      const detached = res.data?.detached_materials_count || 0
      setFeedback(
        detached > 0
          ? `Categoria eliminada. ${detached} material(es) quedaron sin categoria.`
          : 'Categoria eliminada correctamente.'
      )
      await loadCategories()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section className='categories-page'>
      <div className='page-header'>
        <div>
          <h1 className='page-title'>Categorias</h1>
          <p className='page-subtitle'>Agrupa tus metales por tipo de material o aleacion</p>
        </div>
        <div className='page-actions'>
          <Link to='/materials' className='btn btn--secondary'>
            Ver materiales
          </Link>
          <Link to='/categories/new' className='btn btn--primary'>
            <FiPlus size={16} />
            <span>Nueva categoria</span>
          </Link>
        </div>
      </div>

      {error && <Alert type='error'>{error}</Alert>}
      {feedback && <Alert type='success'>{feedback}</Alert>}

      {loading ? (
        <div className='surface-card'>
          <p>Cargando categorias...</p>
        </div>
      ) : categories.length === 0 ? (
        <div className='empty-state'>
          <h2 className='empty-state__title'>Todavia no creaste categorias</h2>
          <p className='empty-state__text'>
            Crea categorias con nombre y color para organizar mejor tus materiales.
          </p>
          <Link to='/categories/new' className='btn btn--primary'>
            <FiPlus size={16} />
            <span>Crear primera categoria</span>
          </Link>
        </div>
      ) : (
        <div className='categories-grid'>
          {categories.map((category) => {
            const ownerId = category.fk_id_usuario?._id || category.fk_id_usuario
            const isOwner = Boolean(currentUserId && ownerId && String(currentUserId) === String(ownerId))
            return (
              <article key={category._id} className='category-card'>
                <div className='category-card__header'>
                  <span
                    className='category-card__swatch'
                    style={{ backgroundColor: category.color || '#24A148' }}
                  />
                  <div className='category-card__title-wrap'>
                    <h2 className='category-card__title'>
                      <Link to={`/categories/${category._id}`}>{category.nombre}</Link>
                    </h2>
                    <span className='category-card__count'>
                      {category.total_materiales || 0} material(es) · {category.materiales_disponibles || 0} disponible(s)
                    </span>
                  </div>
                </div>

                <p className='category-card__desc'>
                  {category.descripcion || 'Sin descripcion.'}
                </p>

                <div className='category-card__actions'>
                  <Link to={`/categories/${category._id}`} className='btn btn--secondary btn--sm'>
                    <FiEye size={14} />
                    <span>Detalle</span>
                  </Link>
                  {isOwner && (
                    <>
                      <Link to={`/categories/${category._id}/edit`} className='btn btn--secondary btn--sm'>
                        <FiEdit2 size={14} />
                        <span>Editar</span>
                      </Link>
                      <button
                        type='button'
                        className='btn btn--danger btn--sm'
                        disabled={busyId === category._id}
                        onClick={() => handleDelete(category)}
                      >
                        <FiTrash2 size={14} />
                        <span>Eliminar</span>
                      </button>
                    </>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default CategoriesListScreen

