import { StrictMode, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import {jsx as _jsx} from "react/jsx-runtime.js"

function MyApp()
{
  return( 
    <div>
      <h1>Custom App</h1>
    </div>
  )
}

const anotherElement = (
  <a href="https://google.com" target="_blank" rel="noopener noreferrer">Visit google</a>
)

const anotherUser = "chai aur react"

const reactElement = createElement(
  'a',
  { href: 'https://www.google.com', target: '_blank', rel: 'noopener noreferrer' },
  'click me to visit google',
  anotherUser

) 

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    
    <MyApp />
    {reactElement}
    {anotherElement}
    react
  </StrictMode>,
)
