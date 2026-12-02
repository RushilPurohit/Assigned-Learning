import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'
import Card from './components/Card'

function App() {
  const [count, setCount] = useState(0)
  let myObj = {
    username: "Rushil",
    age: 21
  }
  let newArr = [1,2,3]
  return (
    <>
     <h1 className='bg-red-400 text-black p-4 rounded-xl'>Tailwind Test</h1>
     <Card username="chaiaurcode" someObj={newArr} btnText="click me"/>
     <Card username="Rushil" btnTex="visit me"/>
    </>
  )
}

export default App
