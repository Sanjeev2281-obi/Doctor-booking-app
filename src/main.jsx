import React from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import App from './App.jsx'
import Home from './pages/Home'
import About from './pages/About'
import Contact from './pages/Contact'
import Doctors from './pages/Doctor'
import Login from './pages/Login'
import MyProfile from './pages/MyProfile'
import MyAppointment from './pages/MyAppointment'
import AppContextProvider from './context/AppContext.jsx'
import Appointment from './pages/Appointment.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import DoctorDashboard from './pages/DoctorDashboard.jsx'
import DoctorDoctors from './pages/DoctorDoctors.jsx'
import DoctorProfile from './pages/DoctorProfile.jsx'
import DoctorSubscription from './pages/DoctorSubscription.jsx'
import RegisterDoctor from './pages/RegisterDoctor.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import './index.css'

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />, 
    children: [
      { index: true, element: <Home /> },
      { path: '/about', element: <About /> },
      { path: '/contact', element: <Contact /> },
      { path: '/doctors', element: <Doctors /> },
      { path: '/doctors/:speciality', element: <Doctors /> },
      { path: '/login', element: <Login /> },
      { path: '/register-doctor', element: <RegisterDoctor /> },
      
      // Protected Patient Routes
      {
        element: <ProtectedRoute allowedRoles={['PATIENT']} />,
        children: [
          { path: '/my-profile', element: <MyProfile /> },
          { path: '/my-appointment', element: <MyAppointment /> },
          { path: '/my-appointment/:docId', element: <Appointment /> },
        ]
      }
    ],
  },
  
  // Protected Doctor Dashboard Routes
  {
    element: <ProtectedRoute allowedRoles={['DOCTOR']} />,
    children: [
      {
        path: '/doctor-dashboard',
        element: <DoctorDashboard />,
        children: [
          { path: 'doctors', element: <DoctorDoctors /> },
          { path: 'profile', element: <DoctorProfile /> },
          { path: 'subscription', element: <DoctorSubscription /> }
        ]
      }
    ]
  },

  // Protected Admin Dashboard Route
  {
    element: <ProtectedRoute allowedRoles={['ADMIN']} />,
    children: [
      { path: '/admin-dashboard', element: <AdminDashboard /> }
    ]
  }
])

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppContextProvider>
      <RouterProvider router={router} />
    </AppContextProvider>
  </React.StrictMode>
)
