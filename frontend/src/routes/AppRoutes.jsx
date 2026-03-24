import React from 'react'
import {Route, BrowserRouter, Routes} from 'react-router-dom'
import Login from '../screens/login.jsx'
import Register from '../screens/register.jsx'
import Home from '../screens/home.jsx'
import Project from '../screens/project.jsx'
import UserAuth from '../auth/UserAuth.jsx'
import Landing from '../screens/landing.jsx'

const AppRoutes =()=> {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Landing />} />
        <Route path='/home' element={<UserAuth><Home /></UserAuth>} />
         <Route path='/login' element={<Login />} />
          <Route path='/register' element={<Register />} />
          <Route path='/project' element={<UserAuth><Project /></UserAuth>} />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes
