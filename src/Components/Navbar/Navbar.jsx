import React, { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import { FiFolder, FiHome, FiLayers, FiLogIn, FiLogOut, FiMenu, FiPlus, FiUserPlus, FiX } from 'react-icons/fi'
import BrandLogo from '../BrandLogo/BrandLogo'
import { logout } from '../../services/authService'
import { getStoredUser } from '../../utils/materialFormatters'
import './Navbar.css'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()

  const token = localStorage.getItem('auth_token')
  const isAuthenticated = Boolean(token)
  const storedUser = getStoredUser()
  const userName = storedUser?.nombre || 'Mi cuenta'

  function handleLogout() {
    logout()
    setMenuOpen(false)
    navigate('/login')
  }

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <header className='navbar'>
      <div className='navbar__inner'>
        <Link to='/' className='navbar__brand' onClick={closeMenu}>
          <BrandLogo size='sm' />
        </Link>

        <button
          type='button'
          className='navbar__toggle'
          aria-label={menuOpen ? 'Cerrar menu' : 'Abrir menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>

        <nav className={`navbar__nav${menuOpen ? ' navbar__nav--open' : ''}`}>
          <div className='navbar__links'>
            <NavLink
              to='/'
              end
              className={({ isActive }) => `navbar__link${isActive ? ' navbar__link--active' : ''}`}
              onClick={closeMenu}
            >
              <FiHome size={16} />
              <span>Inicio</span>
            </NavLink>
            <NavLink
              to='/materials'
              className={({ isActive }) => `navbar__link${isActive ? ' navbar__link--active' : ''}`}
              onClick={closeMenu}
            >
              <FiLayers size={16} />
              <span>Materiales</span>
            </NavLink>
            <NavLink
              to='/categories'
              className={({ isActive }) => `navbar__link${isActive ? ' navbar__link--active' : ''}`}
              onClick={closeMenu}
            >
              <FiFolder size={16} />
              <span>Categorias</span>
            </NavLink>
            {isAuthenticated && (
              <NavLink
                to='/materials/new'
                className={({ isActive }) => `navbar__link navbar__link--cta${isActive ? ' navbar__link--active' : ''}`}
                onClick={closeMenu}
              >
                <FiPlus size={16} />
                <span>Publicar metal</span>
              </NavLink>
            )}
          </div>

          <div className='navbar__user'>
            {isAuthenticated ? (
              <>
                <span className='navbar__username' title={userName}>
                  {userName}
                </span>
                <button type='button' className='btn btn--secondary btn--sm' onClick={handleLogout}>
                  <FiLogOut size={15} />
                  <span>Salir</span>
                </button>
              </>
            ) : (
              <>
                <Link to='/login' className='btn btn--secondary btn--sm' onClick={closeMenu}>
                  <FiLogIn size={15} />
                  <span>Ingresar</span>
                </Link>
                <Link to='/register' className='btn btn--primary btn--sm' onClick={closeMenu}>
                  <FiUserPlus size={15} />
                  <span>Registrarse</span>
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  )
}

export default Navbar
