import React, { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { FiDatabase, FiFolder, FiPlus, FiRefreshCw, FiSearch } from 'react-icons/fi'
import { deleteMaterial, getMaterials, seedDefaultCatalog } from '../../services/materialService'
import { getCategories } from '../../services/categoryService'
import { getStoredUser } from '../../utils/materialFormatters'
import MaterialCard from '../../Components/MaterialCard/MaterialCard'
import Alert from '../../Components/Alert/Alert'
import './MaterialsListScreen.css'

function MaterialsListScreen() {
  const [materials, setMaterials] = useState([])
  const [stats, setStats] = useState({ total: 0, compra: 0, venta: 0, disponibles: 0 })
  const [categories, setCategories] = useState([])
  const [filters, setFilters] = useState({
    search: '',
    tipo_operacion: '',
    estado: '',
    categoria_id: '',
    mine: false
  })
  const [loading, setLoading] = useState(true)
  const [seeding, setSeeding] = useState(false)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState(null)
  const [feedback, setFeedback] = useState(null)

  const isAuthenticated = Boolean(localStorage.getItem('auth_token'))
  const storedUser = getStoredUser()
  const currentUserId = storedUser?.id || null

  const refreshMaterials = useCallback(async (activeFilters) => {
    try {
      setError(null)
      const res = await getMaterials(activeFilters)
      setMaterials(res.data?.materials || [])
      setStats(res.data?.stats || { total: 0, compra: 0, venta: 0, disponibles: 0 })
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
        if (active) setCategories(res.data?.categories || [])
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    const timer = setTimeout(() => {
      getMaterials(filters)
        .then((res) => {
          if (active) {
            setMaterials(res.data?.materials || [])
            setStats(res.data?.stats || { total: 0, compra: 0, venta: 0, disponibles: 0 })
            setError(null)
          }
        })
        .catch((err) => {
          if (active) setError(err.message)
        })
        .finally(() => {
          if (active) setLoading(false)
        })
    }, 180)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [filters])

  function handleFilterChange(event) {
    const { name, value, type, checked } = event.target
    setFilters((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  function handleResetFilters() {
    setFilters({ search: '', tipo_operacion: '', estado: '', categoria_id: '', mine: false })
  }

  async function handleSeedCatalog() {
    try {
      setSeeding(true)
      setError(null)
      setFeedback(null)
      const res = await seedDefaultCatalog()
      setFeedback(res.message)
      const [matsRes, catsRes] = await Promise.all([getMaterials(filters), getCategories()])
      setMaterials(matsRes.data?.materials || [])
      setStats(matsRes.data?.stats || { total: 0, compra: 0, venta: 0, disponibles: 0 })
      setCategories(catsRes.data?.categories || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setSeeding(false)
    }
  }

  async function handleDelete(material) {
    const confirmed = window.confirm(`¿Eliminar la publicacion "${material.nombre}"?`)
    if (!confirmed) return

    try {
      setBusyId(material._id)
      setError(null)
      setFeedback(null)
      await deleteMaterial(material._id)
      setFeedback('Material eliminado correctamente.')
      await refreshMaterials(filters)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const hasActiveFilters = Boolean(
    filters.search || filters.tipo_operacion || filters.estado || filters.categoria_id || filters.mine
  )

  return (
    <section className='materials-page'>
      <div className='page-header'>
        <div>
          <h1 className='page-title'>Catálogo de Compra y Venta de Metales</h1>
          <p className='page-subtitle'>
            Cotizaciones por kilogramo, volúmenes disponibles y categorías de materiales recuperables
          </p>
        </div>
        <div className='page-actions'>
          <Link to='/categories' className='btn btn--secondary'>
            <FiFolder size={16} />
            <span>Categorías</span>
          </Link>
          {isAuthenticated && (
            <>
              <button
                type='button'
                className='btn btn--secondary'
                disabled={seeding}
                onClick={handleSeedCatalog}
                title='Carga las 4 categorias y 12 metales base de Metales Reciclaje en tu cuenta'
              >
                <FiDatabase size={16} />
                <span>{seeding ? 'Cargando…' : 'Cargar catálogo base'}</span>
              </button>
              <Link to='/materials/new' className='btn btn--primary'>
                <FiPlus size={16} />
                <span>Publicar metal</span>
              </Link>
            </>
          )}
        </div>
      </div>

      <div className='stats-grid'>
        <div className='stat-card'>
          <span className='stat-card__label'>Materiales listados</span>
          <strong className='stat-card__value'>{stats.total}</strong>
        </div>
        <div className='stat-card stat-card--success'>
          <span className='stat-card__label'>Compramos</span>
          <strong className='stat-card__value'>{stats.compra}</strong>
        </div>
        <div className='stat-card stat-card--info'>
          <span className='stat-card__label'>Vendemos</span>
          <strong className='stat-card__value'>{stats.venta}</strong>
        </div>
        <div className='stat-card'>
          <span className='stat-card__label'>Disponibles</span>
          <strong className='stat-card__value'>{stats.disponibles}</strong>
        </div>
      </div>

      <div className='filters-bar surface-card'>
        <div className='filters-bar__search'>
          <FiSearch size={16} className='filters-bar__icon' />
          <input
            type='search'
            name='search'
            value={filters.search}
            onChange={handleFilterChange}
            placeholder='Buscar metal (cobre, bronce, tungsteno...)'
            className='form-field__input filters-bar__input'
          />
        </div>

        <select
          name='tipo_operacion'
          value={filters.tipo_operacion}
          onChange={handleFilterChange}
          className='form-field__select'
          aria-label='Filtrar por operacion'
        >
          <option value=''>Compra y Venta</option>
          <option value='compra'>Solo Compra</option>
          <option value='venta'>Solo Venta</option>
        </select>

        <select
          name='estado'
          value={filters.estado}
          onChange={handleFilterChange}
          className='form-field__select'
          aria-label='Filtrar por estado'
        >
          <option value=''>Todos los estados</option>
          <option value='disponible'>Disponible</option>
          <option value='pausado'>Pausado</option>
          <option value='agotado'>Agotado</option>
        </select>

        <select
          name='categoria_id'
          value={filters.categoria_id}
          onChange={handleFilterChange}
          className='form-field__select'
          aria-label='Filtrar por categoria'
        >
          <option value=''>Todas las categorias</option>
          <option value='sin_categoria'>Sin categoria</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.nombre}
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button type='button' className='btn btn--secondary' onClick={handleResetFilters}>
            <FiRefreshCw size={15} />
            <span>Limpiar</span>
          </button>
        )}
      </div>

      {isAuthenticated && (
        <label className='mine-filter-toggle'>
          <input
            type='checkbox'
            name='mine'
            checked={filters.mine}
            onChange={handleFilterChange}
          />
          <span>Mostrar solo mis publicaciones</span>
        </label>
      )}

      {error && <Alert type='error'>{error}</Alert>}
      {feedback && <Alert type='success'>{feedback}</Alert>}

      {loading ? (
        <div className='surface-card'>
          <p>Cargando catálogo de metales...</p>
        </div>
      ) : materials.length === 0 ? (
        <div className='empty-state'>
          <h2 className='empty-state__title'>
            {hasActiveFilters ? 'No hay materiales que coincidan con tu búsqueda' : 'Todavía no hay materiales publicados'}
          </h2>
          <p className='empty-state__text'>
            {hasActiveFilters
              ? 'Probá ajustando o limpiando los filtros.'
              : isAuthenticated
                ? 'Podés publicar un metal manualmente o cargar los 12 metales base de Metales Reciclaje.'
                : 'Iniciá sesión para publicar materiales y gestionar el catálogo.'}
          </p>
          <div className='empty-state__actions'>
            {hasActiveFilters ? (
              <button type='button' className='btn btn--secondary' onClick={handleResetFilters}>
                Limpiar filtros
              </button>
            ) : isAuthenticated ? (
              <>
                <button type='button' className='btn btn--secondary' onClick={handleSeedCatalog} disabled={seeding}>
                  <FiDatabase size={16} />
                  <span>Cargar catálogo base</span>
                </button>
                <Link to='/materials/new' className='btn btn--primary'>
                  <FiPlus size={16} />
                  <span>Publicar primer material</span>
                </Link>
              </>
            ) : (
              <Link to='/login' className='btn btn--primary'>
                Iniciar sesión
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className='materials-catalog-grid'>
          {materials.map((material) => (
            <MaterialCard
              key={material._id}
              material={material}
              currentUserId={currentUserId}
              busyId={busyId}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </section>
  )
}

export default MaterialsListScreen

