import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from 'react-router-dom'
import './index.css'
import Layout from './Layout.jsx'
import Home from './components/Home/Home.jsx'
import About from './components/About/About.jsx'
import Contact from './components/Contact Us/contact.jsx'
import User from './components/User/User.jsx'
import NotFound from './components/NotFound/NotFound.jsx'
import Github from './components/github/github.jsx'
import GithubError from './components/github/GithubError.jsx'
import { githubInfoLoader } from './components/github/githubLoader.js'

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/" element={<Layout />}>
      <Route index element={<Home />} />
      <Route path="about" element={<About />} />
      <Route path="contact" element={<Contact />} />
      <Route path="user/:id" element={<User />} />
      <Route
        path="github"
        loader={githubInfoLoader}
        element={<Github />}
        errorElement={<GithubError />}
      />
      <Route path="*" element={<NotFound />} />
    </Route>,
  ),
)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
