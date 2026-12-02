import { useState } from 'react'
import './App.css'

function createPassword(length, numberAllowed, charAllowed) {
  let characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
  if (numberAllowed) characters += '0123456789'
  if (charAllowed) characters += "!@#$%^&*(){}[];'.,><~`"

  const randomValues = new Uint32Array(length)
  window.crypto.getRandomValues(randomValues)
  const limit = Math.floor(0x100000000 / characters.length) * characters.length
  let generatedPassword = ''

  for (let i = 0; i < length; i += 1) {
    let value = randomValues[i]
    while (value >= limit) {
      const nextValue = new Uint32Array(1)
      window.crypto.getRandomValues(nextValue)
      value = nextValue[0]
    }
    generatedPassword += characters[value % characters.length]
  }

  return generatedPassword
}

function App() {
  const [length, setLength] = useState(8)
  const [numberAllowed, setNumberAllowed] = useState(false)
  const [charAllowed, setCharAllowed] = useState(false)
  const [password, setPassword] = useState(() => createPassword(8, false, false))
  const [copyStatus, setCopyStatus] = useState('')

  const passwordGenerator = () => {
    setPassword(createPassword(length, numberAllowed, charAllowed))
    setCopyStatus('')
  }

  const copyPassword = async () => {
    try {
      await window.navigator.clipboard.writeText(password)
      setCopyStatus('Password copied.')
    } catch {
      setCopyStatus('Could not copy. Select the password and copy it manually.')
    }
  }

  return (
    <main className="password-app">
      <section className="generator-card" aria-labelledby="page-title">
        <p className="eyebrow">SECURE PASSWORD TOOL</p>
        <h1 id="page-title">Password Generator</h1>
        <p className="description">
          Create a strong password that works for you.
        </p>

        <div className="password-output">
          <input
            aria-label="Generated password"
            className="password-input"
            type="text"
            value={password}
            readOnly
            spellCheck="false"
          />
          <button
            className="copy-button"
            type="button"
            onClick={copyPassword}
            aria-label="Copy password"
          >
            Copy
          </button>
        </div>
        <p className="copy-status" aria-live="polite">{copyStatus}</p>

        <div className="length-control">
          <label htmlFor="password-length">Password length</label>
          <output htmlFor="password-length">{length}</output>
          <input
            id="password-length"
            type="range"
            min="4"
            max="32"
            value={length}
            onChange={(event) => {
              const nextLength = Number(event.target.value)
              setLength(nextLength)
              setPassword(createPassword(nextLength, numberAllowed, charAllowed))
              setCopyStatus('')
            }}
          />
        </div>

        <div className="options">
          <label className="option">
            <input
              type="checkbox"
              checked={numberAllowed}
              onChange={(event) => {
                const allowed = event.target.checked
                setNumberAllowed(allowed)
                setPassword(createPassword(length, allowed, charAllowed))
                setCopyStatus('')
              }}
            />
            <span>Include numbers</span>
          </label>
          <label className="option">
            <input
              type="checkbox"
              checked={charAllowed}
              onChange={(event) => {
                const allowed = event.target.checked
                setCharAllowed(allowed)
                setPassword(createPassword(length, numberAllowed, allowed))
                setCopyStatus('')
              }}
            />
            <span>Include symbols</span>
          </label>
        </div>

        <button className="generate-button" type="button" onClick={passwordGenerator}>
          Generate new password
        </button>
      </section>
    </main>
  )
}

export default App
