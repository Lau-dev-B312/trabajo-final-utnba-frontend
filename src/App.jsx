import React from 'react'
import { Navigate, Route, Routes } from 'react-router'
import AuthMiddleware from './Middlewares/AuthMiddleware'
import AppLayout from './Components/Layout/AppLayout'
import LoginScreen from './screens/LoginScreen/LoginScreen'
import RegisterScreen from './screens/RegisterScreen/RegisterScreen'
import VerifyEmailScreen from './screens/VerifyEmailScreen/VerifyEmailScreen'
import ResendEmailVerificationScreen from './screens/ResendEmailVerificationScreen/ResendEmailVerificationScreen'
import ForgotPasswordScreen from './screens/ForgotPasswordScreen/ForgotPasswordScreen'
import ResetPasswordScreen from './screens/ResetPasswordScreen/ResetPasswordScreen'
import HomeLandingScreen from './screens/HomeLandingScreen/HomeLandingScreen'
import MaterialsListScreen from './screens/MaterialsListScreen/MaterialsListScreen'
import MaterialDetailScreen from './screens/MaterialDetailScreen/MaterialDetailScreen'
import MaterialFormScreen from './screens/MaterialFormScreen/MaterialFormScreen'
import CategoriesListScreen from './screens/CategoriesListScreen/CategoriesListScreen'
import CategoryDetailScreen from './screens/CategoryDetailScreen/CategoryDetailScreen'
import CategoryFormScreen from './screens/CategoryFormScreen/CategoryFormScreen'

const App = () => {
  return (
    <Routes>
      {/* Landing pública — sin AppLayout, sin AuthMiddleware */}
      <Route path='/' element={<HomeLandingScreen />} />

      {/* Rutas públicas con AppLayout (navbar + footer) */}
      <Route element={<AppLayout />}>
        <Route path='/materials' element={<MaterialsListScreen />} />
        <Route path='/materials/:material_id' element={<MaterialDetailScreen />} />
        <Route path='/categories' element={<CategoriesListScreen />} />
        <Route path='/categories/:category_id' element={<CategoryDetailScreen />} />
      </Route>

      {/* Rutas protegidas (requieren login) */}
      <Route element={<AuthMiddleware />}>
        <Route element={<AppLayout />}>
          <Route path='/materials/new' element={<MaterialFormScreen />} />
          <Route path='/materials/:material_id/edit' element={<MaterialFormScreen />} />
          <Route path='/categories/new' element={<CategoryFormScreen />} />
          <Route path='/categories/:category_id/edit' element={<CategoryFormScreen />} />
        </Route>
      </Route>

      {/* Auth */}
      <Route path='/login' element={<LoginScreen />} />
      <Route path='/register' element={<RegisterScreen />} />
      <Route path='/verify-email' element={<VerifyEmailScreen />} />
      <Route path='/resend-email-verification' element={<ResendEmailVerificationScreen />} />
      <Route path='/forgot-password' element={<ForgotPasswordScreen />} />
      <Route path='/reset-password' element={<ResetPasswordScreen />} />
      <Route path='*' element={<Navigate to='/' replace />} />
    </Routes>
  )
}

export default App
