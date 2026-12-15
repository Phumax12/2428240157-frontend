import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import BusinessesPage from './pages/BusinessesPage'
import BusinessDetailPage from './pages/BusinessDetailPage'
import CategoriesPage from './pages/CategoriesPage'
import NotFoundPage from './pages/NotFoundPage'
import RegisterPage from './pages/RegisterPage'
import DataFormPage from './pages/DataFormPage'
import LoginPage from './pages/LoginPage'
import ManageBusinessesPage from './pages/ManageBusinessesPage'
import ManageCategoriesPage from './pages/ManageCategoriesPage'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './contexts/AuthContext'
import './App.css'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="/business" element={<BusinessesPage />} />
            <Route path="/business/:id" element={<BusinessDetailPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/form-data" element={<ProtectedRoute><DataFormPage /></ProtectedRoute>} />
            <Route path="/manage-businesses" element={<ProtectedRoute><ManageBusinessesPage /></ProtectedRoute>} />
            <Route path="/manage-categories" element={<ProtectedRoute><ManageCategoriesPage /></ProtectedRoute>} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
