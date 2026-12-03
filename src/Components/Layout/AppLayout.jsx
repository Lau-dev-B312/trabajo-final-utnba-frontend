import React from 'react'
import { Outlet } from 'react-router'
import Navbar from '../Navbar/Navbar'
import './Layout.css'

function AppLayout() {
  return (
    <div className='app-shell'>
      <Navbar />
      <main className='app-container'>
        <Outlet />
      </main>
    </div>
  )
}

export default AppLayout

