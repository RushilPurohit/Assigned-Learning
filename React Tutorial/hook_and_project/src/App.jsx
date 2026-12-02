import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  let [Counter, setCounter] = useState(15)

  //let Counter = 15
  const addValue = () => {
    console.log("clicked",Math.random())
    Counter = Counter + 1
    setCounter(prevCounter=>prevCounter + 1)
    setCounter(prevCounter=>prevCounter + 1)
    setCounter(prevCounter=>prevCounter + 1)
    setCounter(prevCounter=>prevCounter + 1)

    // Counter = Counter + 1 
    // Counter = Counter + 1
    // Counter = Counter + 1 
    setCounter(Counter)
  }

  const remvoeValue = () => {
    setCounter(counter - 1)
  }
  return (
    <>
    <h1>Chai aur react</h1>
    <h2>Counter value: {Counter}</h2>
    <button onClick={addValue}>Add Value{Counter}</button>
    <br />
    <button onClick={remvoeValue}>remove Value {Counter}</button>
    </>
  )
}

export default App
