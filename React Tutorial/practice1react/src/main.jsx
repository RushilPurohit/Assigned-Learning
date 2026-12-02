import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

function Hello(){
  return (
    <><h1>Rushil Purohit</h1><h2>Rushil Purohit</h2></>
  );
}


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    <Hello />
  </StrictMode>,
)
