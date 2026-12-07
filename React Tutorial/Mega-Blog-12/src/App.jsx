import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'

function App() {
  console.log(import.meta.env.VITE_APPWRITE_URL);
  const [count, setCount] = useState(0)

  return (
    <>
    <h1>Hello World</h1>
    </>
  )
}

export default App
