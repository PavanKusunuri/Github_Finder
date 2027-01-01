import type { RouteObject } from 'react-router'
import { Crash } from './components/Crash'
import { Layout } from './components/Layout'
import { About } from './pages/About'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { Profile } from './pages/Profile'
import { Showcase } from './pages/Showcase'

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    errorElement: <Crash />,
    children: [
      { index: true, element: <Home /> },
      { path: 'user/:login', element: <Profile /> },
      { path: 'showcase', element: <Showcase /> },
      { path: 'about', element: <About /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]
