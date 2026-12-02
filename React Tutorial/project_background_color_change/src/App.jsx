import { useState } from 'react'
import './App.css'

function App() {
  const [color, setColor] = useState("olvie")

  return (
    <div className="h-screen w-full duration-200" style={{ backgroundColor: color }}>
      <div className="fixed inset-x-0 bottom-12 flex justify-center px-2">
        <div className="flex flex-wrap justify-center gap-3 rounded-3xl bg-black px-3 py-2 shadow-lg">
          <button
            onClick={() => setColor("red")}
            className="rounded-full px-4 py-1 text-white shadow-lg"
            style={{ backgroundColor: "red" }}
          >
            Red
          </button>
          <button
            onClick={() => setColor("blue")}
            className="rounded-full px-4 py-1 text-white shadow-lg"
            style={{ backgroundColor: "red" }}
          >
            blue
          </button>
          <button
            onClick={() => setColor("black")}
            className="rounded-full px-4 py-1 text-white shadow-lg"
            style={{ backgroundColor: "red" }}
          >
            black
          </button>
          <button
            onClick={() => setColor("yellow")}
            className="rounded-full px-4 py-1 text-white shadow-lg"
            style={{ backgroundColor: "red" }}
          >
            yellow
          </button>
          <button
            onClick={() => setColor("pink")}
            className="rounded-full px-4 py-1 text-white shadow-lg"
            style={{ backgroundColor: "red" }}
          >
            pink
          </button>
          <button
            onClick={() => setColor("blue")}
            className="rounded-full px-4 py-1 text-white shadow-lg"
            style={{ backgroundColor: "red" }}
          >
            blue
          </button>
          <button
            onClick={() => setColor("green")}
            className="rounded-full px-4 py-1 text-white shadow-lg"
            style={{ backgroundColor: "red" }}
          >
            green
          </button>
        </div>
      </div>
    </div>
  )
}

export default App
