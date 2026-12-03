import React, { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { FiArrowRight } from 'react-icons/fi'
import { getMaterials } from '../../services/materialService'
import { formatPrice, getStoredUser } from '../../utils/materialFormatters'
import './HomeLandingScreen.css'

const FALLBACK_MATERIALS = [
  {
    id: 'cobre-1ra',
    nombre: 'Cobre Brillante de 1ra',
    tipo_operacion: 'venta',
    precio_por_kg: 9200,
    moneda: 'ARS',
    stock_kg: 180,
    vendedor: 'Metalúrgica San Martín',
    descripcion: 'Cobre pelado limpio sin esmalte ni soldaduras. Lote listo para retiro.',
    imagen_url: '/images/Cobre.jpeg'
  },
  {
    id: 'bronce-industrial',
    nombre: 'Bronce Industrial y Válvulas',
    tipo_operacion: 'venta',
    precio_por_kg: 6400,
    moneda: 'ARS',
    stock_kg: 320,
    vendedor: 'Reciclados del Sur',
    descripcion: 'Piezas de bronce macizo, bujes y recortes clasificados de tornería.',
    imagen_url: '/images/Bronce.jpeg'
  },
  {
    id: 'aluminio-perfil',
    nombre: 'Aluminio Perfil Limpio',
    tipo_operacion: 'venta',
    precio_por_kg: 2850,
    moneda: 'ARS',
    stock_kg: 650,
    vendedor: 'Aberturas Oeste S.R.L.',
    descripcion: 'Recortes de carpintería de aluminio sin pintura ni hierro.',
    imagen_url: '/images/Aluminio.jpeg'
  },
  {
    id: 'tungsteno-widias',
    nombre: 'Insertos de Tungsteno / Widia',
    tipo_operacion: 'compra',
    precio_por_kg: 24500,
    moneda: 'ARS',
    stock_kg: 90,
    vendedor: 'Taller Industrial Norte',
    descripcion: 'Compramos insertos, fresas y mechas de carburo de tungsteno.',
    imagen_url: '/images/Widias.jpeg'
  },
  {
    id: 'acero-inox',
    nombre: 'Acero Inoxidable 304 / 316',
    tipo_operacion: 'venta',
    precio_por_kg: 1950,
    moneda: 'ARS',
    stock_kg: 900,
    vendedor: 'Inox Mendoza',
    descripcion: 'Chapas, cañerías y recortes de acero inoxidable calidad alimenticia.',
    imagen_url: '/images/Acero inoxidable.jpeg'
  },
  {
    id: 'plomo-lingotes',
    nombre: 'Plomo en Lingotes y Caños',
    tipo_operacion: 'venta',
    precio_por_kg: 2100,
    moneda: 'ARS',
    stock_kg: 410,
    vendedor: 'Fundición Central',
    descripcion: 'Plomo recuperado limpio en lingotes y recortes de cañería.',
    imagen_url: '/images/plomo.jpeg'
  },
  {
    id: 'baterias-auto',
    nombre: 'Baterías Automotrices en Desuso',
    tipo_operacion: 'compra',
    precio_por_kg: 980,
    moneda: 'ARS',
    stock_kg: 1200,
    vendedor: 'EcoPlomo Logística',
    descripcion: 'Compramos lotes de baterías de auto, camión y autoelevadores.',
    imagen_url: '/images/Baterias.jpeg'
  },
  {
    id: 'motores-electricos',
    nombre: 'Motores Eléctricos y Compresores',
    tipo_operacion: 'venta',
    precio_por_kg: 1650,
    moneda: 'ARS',
    stock_kg: 540,
    vendedor: 'Bobinados Avellaneda',
    descripcion: 'Lote de motores trifásicos en desuso con bobinado de cobre intacto.',
    imagen_url: '/images/Motores.jpeg'
  },
  {
    id: 'transformadores',
    nombre: 'Transformadores Industriales',
    tipo_operacion: 'venta',
    precio_por_kg: 2300,
    moneda: 'ARS',
    stock_kg: 750,
    vendedor: 'Energía & Rezago',
    descripcion: 'Transformadores de media tensión dados de baja para recuperación.',
    imagen_url: '/images/Transformadores.jpeg'
  },
  {
    id: 'titanio-piezas',
    nombre: 'Titanio Industrial Grado 2/5',
    tipo_operacion: 'venta',
    precio_por_kg: 14800,
    moneda: 'ARS',
    stock_kg: 65,
    vendedor: 'Aleaciones Especiales',
    descripcion: 'Planchas, ánodos y recortes de titanio certificados.',
    imagen_url: '/images/Titanio.jpeg'
  },
  {
    id: 'chatarra-electronica',
    nombre: 'Plaquetas y Chatarra Electrónica',
    tipo_operacion: 'venta',
    precio_por_kg: 3900,
    moneda: 'ARS',
    stock_kg: 210,
    vendedor: 'TechRecycle AR',
    descripcion: 'Motherboards, placas de servidores y rezagos informáticos clasificados.',
    imagen_url: '/images/chatarra electronica.jpeg'
  },
  {
    id: 'metales-especiales',
    nombre: 'Catalizadores y Metales Especiales',
    tipo_operacion: 'compra',
    precio_por_kg: 32000,
    moneda: 'ARS',
    stock_kg: 40,
    vendedor: 'Metales Nobles Sur',
    descripcion: 'Compramos catalizadores, paladio, platino y rodio industrial.',
    imagen_url: '/images/paladio.jpeg'
  }
]

const SERVICES_LIST = [
  {
    id: 'publicar-lote',
    title: 'Publicá tu lote en minutos',
    desc: 'Cargá tus metales con precio por kilo, stock disponible, categoría y fotos para que otros usuarios puedan ofertar.',
    image: '/images/cotizacion personalizada.jpg'
  },
  {
    id: 'compra-directa',
    title: 'Comprá y vendé sin intermediarios',
    desc: 'Compará publicaciones activas de cobre, aluminio, bronce o acero y conectá directo dentro de la plataforma.',
    image: '/images/retiro de materiales a domicilio.jpg'
  },
  {
    id: 'grandes-volumenes',
    title: 'Lotes chicos e industriales',
    desc: 'Publicaciones pensadas tanto para talleres y metalúrgicas con toneladas de rezago como para lotes particulares.',
    image: '/images/operaciones con grandes volumenes.jpg'
  },
  {
    id: 'categorias-claras',
    title: 'Catálogo organizado por rubro',
    desc: 'Filtrá rápidamente por compra o venta, estado de disponibilidad, categoría de metal y rango de precio.',
    image: '/images/retiro integral en fabricas.jpg'
  }
]

function HomeLandingScreen() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [dbMaterials, setDbMaterials] = useState([])

  const isAuthenticated = Boolean(localStorage.getItem('auth_token'))
  const storedUser = getStoredUser()

  useEffect(() => {
    let active = true
    getMaterials({ estado: 'disponible' })
      .then((res) => {
        if (active && Array.isArray(res.data?.materials)) {
          setDbMaterials(res.data.materials.slice(0, 12))
        }
      })
      .catch(() => {
        // Si la API no tiene materiales cargados aun, mostramos las publicaciones de muestra
      })
    return () => {
      active = false
    }
  }, [])

  const displayedMaterials = dbMaterials.length > 0 ? dbMaterials : FALLBACK_MATERIALS

  return (
    <div className='page-wrapper'>
      <header className='site-header'>
        <div className='nav-container'>
          <Link to='/' className='brand-logo-link'>
            <div className='logo-badge-small'>
              <img src='/images/icono-reciclaje.png' alt='Metales Reciclaje' className='logo-img-small' />
            </div>
            <span className='brand-title'>Metales Reciclaje</span>
          </Link>

          <button
            type='button'
            className={`mobile-menu-toggle ${isMobileMenuOpen ? 'active' : ''}`}
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label='Abrir menú'
          >
            <span className='bar'></span>
            <span className='bar'></span>
            <span className='bar'></span>
          </button>

          <nav className={`main-nav ${isMobileMenuOpen ? 'open' : ''}`}>
            <a href='#materiales' onClick={() => setIsMobileMenuOpen(false)}>Publicaciones</a>
            <a href='#servicios' onClick={() => setIsMobileMenuOpen(false)}>Cómo funciona</a>
            <a href='#venta' onClick={() => setIsMobileMenuOpen(false)}>Vender</a>
            <a href='#nosotros' onClick={() => setIsMobileMenuOpen(false)}>Nosotros</a>
            <Link to='/materials' onClick={() => setIsMobileMenuOpen(false)}>Explorar catálogo</Link>
            <Link to='/categories' onClick={() => setIsMobileMenuOpen(false)}>Categorías</Link>
            {isAuthenticated ? (
              <Link to='/materials/new' className='nav-auth-pill' onClick={() => setIsMobileMenuOpen(false)}>
                Publicar ({storedUser?.nombre || 'Mi cuenta'})
              </Link>
            ) : (
              <>
                <Link to='/login' onClick={() => setIsMobileMenuOpen(false)}>Ingresar</Link>
                <Link to='/register' className='nav-auth-pill' onClick={() => setIsMobileMenuOpen(false)}>
                  Registrarse
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <section className='hero-section'>
        <div className='hero-container'>
          <div className='hero-left-column'>
            <h1 className='hero-main-title'>Comprá y vendé todo tipo de Metales</h1>
            <p className='hero-description'>
              El marketplace especializado en compra y venta de metales ferrosos, no ferrosos y rezagos industriales. Publicá tus lotes gratis con precio por kilo, compará ofertas de otros usuarios y operá de forma directa y transparente.
            </p>

            <div className='hero-cta-wrapper'>
              <Link to='/materials' className='btn-quote-green'>
                Explorar publicaciones
              </Link>
              <Link
                to={isAuthenticated ? '/materials/new' : '/register'}
                className='btn-quote-outline'
              >
                {isAuthenticated ? 'Publicar mi lote' : 'Crear cuenta para vender'}
              </Link>
            </div>

            <div className='hero-features-row'>
              <Link to='/materials?tipo_operacion=venta' className='feature-card clickable-feature'>
                <span className='feature-tag'>LOTES EN</span>
                <strong className='feature-highlight'>VENTA DIRECTA</strong>
              </Link>

              <Link to='/materials?tipo_operacion=compra' className='feature-card clickable-feature'>
                <span className='feature-tag'>ÓRDENES DE</span>
                <strong className='feature-highlight'>COMPRA ACTIVA</strong>
              </Link>

              <Link to='/materials' className='feature-card clickable-feature'>
                <span className='feature-tag'>PUBLICACIONES</span>
                <strong className='feature-highlight'>EN TODA ARGENTINA</strong>
              </Link>
            </div>
          </div>

          <div className='hero-right-column'>
            <Link to='/materials' className='brand-display-card clickable-brand-card'>
              <div className='brand-logo-large-box'>
                <img src='/images/metalesreciclaje.jpg' alt='Metales Reciclaje' className='brand-logo-large-img' />
              </div>
              <h2 className='brand-display-title'>METALES RECICLAJE</h2>
              <div className='brand-display-divider'>
                <span className='divider-line'></span>
                <span className='divider-text'>MARKETPLACE DE METALES</span>
                <span className='divider-line'></span>
              </div>
              <p className='brand-metals-list'>
                TUNGSTENO <span>•</span> COBRE <span>•</span> BRONCE <span>•</span> ALUMINIO <span>•</span> ACERO <span>•</span> PLOMO
              </p>
            </Link>
          </div>
        </div>
      </section>

      <section id='materiales' className='materials-section'>
        <div className='materials-container'>
          <div className='section-header-block section-header-row'>
            <div>
              <div className='kicker-wrapper'>
                <span className='section-kicker'>PUBLICACIONES ACTIVAS</span>
                <div className='kicker-line'></div>
              </div>
              <h2 className='section-heading'>Últimos metales en compra y venta</h2>
              <p className='section-subheading'>
                Explorá lotes publicados por talleres, recicladoras y particulares. Hacé clic en cualquier publicación para ver su precio por kilo, stock y vendedor.
              </p>
            </div>
            <Link to='/materials' className='btn btn--primary'>
              Ver todas las publicaciones
            </Link>
          </div>

          <div className='materials-grid'>
            {displayedMaterials.map((mat) => {
              const cardKey = mat._id || mat.id
              const detailLink = mat._id ? `/materials/${mat._id}` : '/materials'
              const sellerName = mat.fk_id_usuario?.nombre || mat.vendedor || 'Vendedor verificado'
              return (
                <div key={cardKey} className='material-card'>
                  <Link to={detailLink} className='material-image-wrap'>
                    <img
                      src={mat.imagen_url || '/images/Cobre.jpeg'}
                      alt={mat.nombre}
                      className='material-card-img'
                    />
                    <div className='material-card-overlay'></div>
                  </Link>

                  <div className='material-card-content'>
                    <Link to={detailLink} className='material-text-info'>
                      <h3 className='material-card-title'>{mat.nombre}</h3>
                      <p className='material-card-desc'>
                        {mat.precio_por_kg
                          ? `${formatPrice(mat.precio_por_kg, mat.moneda)} / kg · ${mat.tipo_operacion === 'venta' ? 'Venta' : 'Compra'} · ${sellerName}`
                          : mat.descripcion}
                      </p>
                    </Link>

                    <Link
                      to={detailLink}
                      className='material-card-whatsapp-btn'
                      aria-label={`Ver publicación de ${mat.nombre}`}
                      title='Ver publicación'
                    >
                      <FiArrowRight size={20} color='#ffffff' />
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section id='servicios' className='services-section'>
        <div className='services-container'>
          <div className='section-header-block'>
            <div className='kicker-wrapper'>
              <span className='section-kicker'>CÓMO FUNCIONA</span>
              <div className='kicker-line'></div>
            </div>
            <h2 className='section-heading'>Comprá y vendé en pocos pasos</h2>
          </div>

          <div className='services-grid'>
            {SERVICES_LIST.map((srv) => (
              <Link
                key={srv.id}
                to={srv.id === 'publicar-lote' ? (isAuthenticated ? '/materials/new' : '/register') : '/materials'}
                className='service-card'
              >
                <div className='service-card-image-wrap'>
                  <img src={srv.image} alt={srv.title} className='service-card-img' />
                  <div className='service-card-overlay'></div>
                </div>

                <div className='service-card-content'>
                  <h3 className='service-card-title'>{srv.title}</h3>
                  <p className='service-card-desc'>{srv.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id='venta' className='industrial-banner-section'>
        <div className='industrial-banner-container'>
          <div className='industrial-card'>
            <span className='industrial-kicker'>MERCADO DE METALES</span>
            <h2 className='industrial-title'>¿Tenés metales para vender o buscás materia prima?</h2>
            <p className='industrial-description'>
              <span className='diamond'>♦</span> Publicá lotes de metales ferrosos y no ferrosos con precio por kilo en ARS o USD.{' '}
              <span className='diamond'>♦</span> Compará ofertas activas de talleres, industrias y vendedores particulares.{' '}
              <span className='diamond'>♦</span> Administrá el stock, pausá publicaciones o editá valores desde tu cuenta en cualquier momento.
            </p>
            <div className='industrial-actions'>
              <Link to='/materials' className='industrial-cta-btn'>
                Explorar catálogo activo
              </Link>
              <Link to={isAuthenticated ? '/materials/new' : '/register'} className='industrial-secondary-btn'>
                {isAuthenticated ? 'Publicar lote de metal' : 'Crear cuenta para publicar'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id='nosotros' className='about-split-section'>
        <div className='about-split-container'>
          <div className='about-split-left'>
            <div className='kicker-wrapper'>
              <span className='section-kicker'>SOBRE LA PLATAFORMA</span>
              <div className='kicker-line'></div>
            </div>
            <h2 className='about-split-title'>Un punto de encuentro para comprar y vender metales reciclables</h2>
          </div>

          <div className='about-split-right'>
            <p>
              <strong>Metales Reciclaje</strong> nació para conectar de forma transparente a vendedores de rezagos metálicos, talleres mecánicos, obras y fundiciones con compradores de todo el país.
            </p>
            <p>
              Impulsamos la <strong>economía circular</strong> facilitando que cobre, bronce, aluminio, acero inoxidable, plomo y chatarra electrónica encuentren rápidamente un comprador al mejor valor del mercado.
            </p>
            <p>
              Cada usuario puede crear su cuenta verificada, publicar sus propios materiales en venta o compra, organizarlos por categoría y gestionar su stock en tiempo real.
            </p>
          </div>
        </div>
      </section>

      <footer className='site-footer'>
        <div className='footer-main-container'>
          <div className='footer-brand-col'>
            <Link to='/' className='footer-brand-header'>
              <div className='footer-logo-box'>
                <img src='/images/icono-reciclaje.png' alt='Metales Reciclaje' className='footer-logo-img' />
              </div>
              <span className='footer-brand-name'>METALES RECICLAJE</span>
            </Link>
            <p className='footer-brand-tagline'>
              Marketplace de compra y venta de metales reciclables y rezagos industriales en toda la Argentina.
            </p>
          </div>

          <div className='footer-nav-col'>
            <h3 className='footer-col-title'>NAVEGACIÓN</h3>
            <ul className='footer-links-list'>
              <li><Link to='/materials'>Explorar Publicaciones</Link></li>
              <li><Link to='/categories'>Categorías de Metales</Link></li>
              <li><a href='#servicios'>Cómo funciona</a></li>
              <li><a href='#nosotros'>Nosotros</a></li>
              <li><Link to={isAuthenticated ? '/materials/new' : '/login'}>{isAuthenticated ? 'Publicar Material' : 'Iniciar Sesión'}</Link></li>
            </ul>
          </div>

          <div className='footer-contact-col'>
            <h3 className='footer-col-title'>PLATAFORMA</h3>
            <div className='footer-contact-info'>
              <p>
                <strong>Operaciones:</strong> Compra y Venta de Lotes
              </p>
              <p style={{ marginTop: '6px' }}>
                <strong>Soporte:</strong> soporte@metalesreciclaje.com
              </p>
            </div>
          </div>
        </div>

        <div className='footer-bottom-bar'>
          <div className='footer-bottom-container'>
            <p className='footer-copyright'>© 2026 Metales Reciclaje. Todos los derechos reservados.</p>
            <span className='footer-country'>Argentina</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default HomeLandingScreen
