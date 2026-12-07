# Day 2 – React Concepts, Tailwind CSS and JavaScript Fundamentals

**Date:** 02 December 2026  
**Videos Completed:** 6–10 (*Chai aur React* Series) + JavaScript Fundamentals  
**Projects Covered:** `03_tailwind_props`, `hook_and_project`, `project_background_color_change`, `Password_Generator`

![Day 2 Playlist – Videos 6 to 10](images/day2_videos_6_10.png)

---

## 1. Topics Covered

### 1.1 Virtual DOM, Fiber and Reconciliation (Video 6)
- **What is the Virtual DOM?**
  - A lightweight JavaScript object representation of the actual browser DOM maintained in memory by React.
  - Calling `createRoot()` creates a parallel tree structure that React uses to calculate minimal updates before touching the real DOM.
- **Real DOM vs Virtual DOM:**

| Aspect | Real DOM | Virtual DOM |
| --- | --- | --- |
| Nature | Actual browser HTML node tree | Lightweight JS object tree in memory |
| Update Cost | Expensive (triggers layout/reflow & repaint) | Very fast (JS object diffing in memory) |
| Update Strategy | Naive DOM manipulation can rebuild whole sections | Batches changes and updates only modified nodes |

- **React Fiber Architecture:**
  - Fiber is React's reconciliation engine (introduced in React 16) that represents each UI element as a unit of work ("fiber node").
  - Key capabilities of Fiber:
    1. **Pause** work and come back to it later.
    2. **Assign priority** to different types of updates (e.g., user typing/animation > background data fetch).
    3. **Reuse** previously completed work.
    4. **Abort** work if it is no longer needed.
- **Reconciliation & Diffing:**
  - **Reconciliation** is the algorithm React uses to compare the previous Virtual DOM tree with the newly generated tree to decide which real DOM nodes need updating.
  - **Importance of `key` in lists:** Keys allow React Fiber to track list items across re-renders without recreating unchanged elements.

---

### 1.2 Tailwind CSS and Props in React (Video 7)

#### Tailwind CSS Setup with Vite (`03_tailwind_props`)
- Tailwind CSS is a **utility-first CSS framework** where styles are applied directly in JSX via `className` utilities (e.g., `bg-red-400`, `p-4`, `rounded-xl`, `flex`).

```bash
npm install tailwindcss @tailwindcss/vite
```

**`03_tailwind_props/vite.config.js`:**
```javascript
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
})
```

**`03_tailwind_props/src/index.css`:**
```css
@import "tailwindcss";
```

#### Props in React (`03_tailwind_props`)
- **Props (Properties)** allow a parent component (`App`) to pass data (strings, numbers, arrays, objects, functions) down to child components (`Card`) to make them reusable.
- **Destructuring & Default Values:** Instead of `props.username`, destructure directly in the parameter list with a fallback default: `function Card({ username, btnText = "visit me" })`.

**`03_tailwind_props/src/components/Card.jsx`:**
```jsx
import React from 'react'

function Card({ username, btnText = "visit me" }) {
  return (
    <div
      className="flex flex-col rounded-xl p-4"
      style={{
        border: "0.88px solid",
        backdropFilter: "saturate(180%) blur(14px)",
        background: "#ffffff0d",
      }}
    >
      <div>
        <img
          src="https://res.cloudinary.com/ddcg0rzlo/image/upload/v1652470298/9StaF0UBJfih_df0248.gif"
          alt="nft-gif"
          width="350"
          height="350"
          className="rounded-xl"
        />
      </div>
      <div className="flex flex-col rounded-b-xl py-4">
        <div className="flex justify-between">
          <h1 className="font-RubikBold">{username}</h1>
          <h1 className="font-bold font-RubikBold">{username}</h1>
        </div>
        <div className="flex justify-between font-mono">
          <p>#345</p>
          <p>0.01</p>
        </div>
        <button className="mt-2 inline-flex cursor-pointer items-center text-sm font-semibold text-white">
          {btnText} →
        </button>
      </div>
    </div>
  )
}

export default Card
```

**`03_tailwind_props/src/App.jsx`:**
```jsx
import './App.css'
import Card from './components/Card'

function App() {
  let myObj = {
    username: "Rushil",
    age: 21
  }
  let newArr = [1, 2, 3]

  return (
    <>
      <h1 className='bg-red-400 text-black p-4 rounded-xl'>Tailwind Test</h1>
      <Card username="chaiaurcode" someObj={newArr} btnText="click me" />
      <Card username="Rushil" btnText="visit me" />
    </>
  )
}

export default App
```
> **Note:** In `03_tailwind_props/src/App.jsx` line 19, `btnTex="visit me"` had a small typo (`btnTex` instead of `btnText`), which demonstrates why default props (`btnText = "visit me"`) are helpful!

---

### 1.3 React Interview Question – Counter (Video 8)
- **Question:** What happens if you call `setCounter(counter + 1)` four times inside a single `addValue` click handler?
- **Answer:** Because React Fiber **batches** state updates within the same event handler, all four calls read the same snapshot of `counter` (e.g., `15 + 1`), so the counter only increases by **1**, not 4!
- **Solution (Functional Updater Callback):** Pass a callback `prevCounter => prevCounter + 1`. Each queued updater receives the latest updated state value from the previous call, so four calls increase the counter by **4**.

**Code Example (`hook_and_project/src/App.jsx`):**
```jsx
import { useState } from 'react'
import './App.css'

function App() {
  const [counter, setCounter] = useState(15)

  const addValue = () => {
    // Direct calls get batched -> only +1
    // setCounter(counter + 1)
    // setCounter(counter + 1)

    // Functional updater callbacks -> queued sequentially (+4 total)
    setCounter(prevCounter => prevCounter + 1)
    setCounter(prevCounter => prevCounter + 1)
    setCounter(prevCounter => prevCounter + 1)
    setCounter(prevCounter => prevCounter + 1)
  }

  const removeValue = () => {
    setCounter(prevCounter => prevCounter - 1)
  }

  return (
    <>
      <h1>Chai aur react</h1>
      <h2>Counter value: {counter}</h2>
      <button onClick={addValue}>Add Value {counter}</button>
      <br />
      <button onClick={removeValue}>Remove Value {counter}</button>
    </>
  )
}

export default App
```

---

### 1.4 Building a React Project – Background Color Changer (Video 9)
- **Key Concept:**
  - `onClick` expects a **function reference**, not a function call.
  - Writing `onClick={setColor("red")}` immediately executes `setColor` during render!
  - Always wrap parameterized calls in an arrow callback: `onClick={() => setColor("red")}`.

**`project_background_color_change/src/App.jsx`:**
```jsx
import { useState } from 'react'
import './App.css'

function App() {
  const [color, setColor] = useState("olive")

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
            style={{ backgroundColor: "blue" }}
          >
            Blue
          </button>
          <button
            onClick={() => setColor("black")}
            className="rounded-full px-4 py-1 text-white shadow-lg"
            style={{ backgroundColor: "black" }}
          >
            Black
          </button>
          <button
            onClick={() => setColor("yellow")}
            className="rounded-full px-4 py-1 text-black shadow-lg"
            style={{ backgroundColor: "yellow" }}
          >
            Yellow
          </button>
          <button
            onClick={() => setColor("pink")}
            className="rounded-full px-4 py-1 text-black shadow-lg"
            style={{ backgroundColor: "pink" }}
          >
            Pink
          </button>
          <button
            onClick={() => setColor("green")}
            className="rounded-full px-4 py-1 text-white shadow-lg"
            style={{ backgroundColor: "green" }}
          >
            Green
          </button>
        </div>
      </div>
    </div>
  )
}

export default App
```
> **Note:** In the workspace file `project_background_color_change/src/App.jsx`, the initial state had a typo `"olvie"` instead of `"olive"` and the buttons shared `backgroundColor: "red"`. Updating each button's inline color and `"olive"` fixes the visual match.

---

### 1.5 `useEffect`, `useRef` and `useCallback` (Video 10 – Password Generator Project)
- **`useCallback(fn, deps)`:** Memoizes a function definition between re-renders so it is only recreated when one of its dependencies changes (optimization).
- **`useEffect(fn, deps)`:** Runs side effects (API calls, DOM sync, regenerating values when `[length, numberAllowed, charAllowed]` change).
- **`useRef(initialValue)`:** Holds a mutable reference (e.g., to an `<input>` DOM node via `ref={passwordRef}`) without triggering re-renders when `.current` changes.

#### Workspace Implementation (`Password_Generator/src/App.jsx`)
*(Uses `window.crypto.getRandomValues` for cryptographically strong password generation, lazy `useState` initialization, and Clipboard API)*

```jsx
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
```

#### Reference Pattern: Using `useCallback`, `useEffect`, and `useRef` Together (Video 10 Concept)
```jsx
import { useState, useCallback, useEffect, useRef } from 'react'

function PasswordHooksPattern() {
  const [length, setLength] = useState(8)
  const [numberAllowed, setNumberAllowed] = useState(false)
  const [charAllowed, setCharAllowed] = useState(false)
  const [password, setPassword] = useState("")

  // 1. useRef for accessing the <input> DOM node directly
  const passwordRef = useRef(null)

  // 2. useCallback memoizes the generator function across renders
  const passwordGenerator = useCallback(() => {
    let pass = ""
    let str = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"
    if (numberAllowed) str += "0123456789"
    if (charAllowed) str += "!@#$%^&*-_+=[]{}~`"

    for (let i = 1; i <= length; i++) {
      let char = Math.floor(Math.random() * str.length)
      pass += str.charAt(char)
    }
    setPassword(pass)
  }, [length, numberAllowed, charAllowed])

  // 3. useEffect automatically runs when dependencies change
  useEffect(() => {
    passwordGenerator()
  }, [length, numberAllowed, charAllowed, passwordGenerator])

  const copyPasswordToClipboard = useCallback(() => {
    passwordRef.current?.select()
    passwordRef.current?.setSelectionRange(0, 999)
    window.navigator.clipboard.writeText(password)
  }, [password])

  return (
    <div>
      <input type="text" value={password} ref={passwordRef} readOnly />
      <button onClick={copyPasswordToClipboard}>Copy</button>
    </div>
  )
}
```

---

## 2. JavaScript Fundamentals

### 2.1 Variables – `var` (and Scope Comparison with `let` / `const`)
- `var` is **function-scoped** (or globally scoped if declared outside a function), can be **redeclared** and **reassigned**, and is hoisted with `undefined`.
- Prefer `const` by default and `let` when reassignment is needed; avoid `var` in modern React code because it ignores block `{}` scope.

```javascript
var city = "Ahmedabad";     // Declaration & initialization
city = "Gandhinagar";       // Reassignment allowed
var city = "Surat";         // Redeclaration allowed with var

function testScope() {
  var localVar = "Inside function";
  if (true) {
    var leaked = "Accessible outside if-block (function scoped)";
    let blockScoped = "Only inside if-block";
  }
  console.log(leaked);      // Works
  // console.log(blockScoped); // ReferenceError
}
```

### 2.2 Data Types
- **7 Primitive Types** (stored by value, immutable):
  1. `String` (`"Rushil"`)
  2. `Number` (`42`, `3.14`)
  3. `Boolean` (`true`, `false`)
  4. `Undefined` (declared, no value assigned)
  5. `Null` (intentional absence of value)
  6. `BigInt` (`12345678901234567890n`)
  7. `Symbol` (`Symbol("id")` – unique identifier)
- **Non-Primitive (Reference) Types**: `Object`, `Array`, `Function`.

```javascript
let name = "Rushil";            // String
let age = 21;                   // Number
let isLoggedIn = true;          // Boolean
let state;                      // Undefined
let temperature = null;         // Null (standalone empty value)
let bigNum = 99999999999999n;   // BigInt
let id = Symbol("123");         // Symbol

const heroes = ["React", "JS"]; // Array (typeof -> "object")
const user = { name: "Rushil", age: 21 }; // Object

console.log(typeof name);        // "string"
console.log(typeof age);         // "number"
console.log(typeof state);       // "undefined"
console.log(typeof temperature); // "object" (famous JS quirk!)
console.log(typeof heroes);      // "object"
```

### 2.3 Type Conversion and Operations
- **Explicit Conversion:** Using `Number()`, `String()`, `Boolean()`.
- **Implicit Conversion (Type Coercion):** JavaScript automatically converts types during operations like `+` with strings.

```javascript
// Explicit conversions
let score = "33abc";
let valueInNumber = Number(score);
console.log(typeof valueInNumber); // "number"
console.log(valueInNumber);        // NaN (Not a Number)

console.log(Number(null));         // 0
console.log(Number(undefined));    // NaN
console.log(Number(true));         // 1
console.log(Boolean(1));           // true
console.log(Boolean(""));          // false
console.log(Boolean("Rushil"));    // true
console.log(String(33));           // "33"

// Implicit coercion & arithmetic operators
console.log("1" + 2);              // "12"
console.log(1 + "2");              // "12"
console.log("1" + 2 + 2);          // "122"
console.log(1 + 2 + "2");          // "32"

console.log(2 + 3, 5 - 2, 2 * 3, 2 ** 3, 10 / 2, 10 % 3); // 5 3 6 8 5 1
```

### 2.4 Comparison Operations
- **Loose equality (`==`)** performs type coercion before comparing; **Strict equality (`===`)** checks both **value and data type** without coercion.
- Always prefer `===` and `!==` in JavaScript and React.

```javascript
console.log(2 > 1);         // true
console.log("2" > 1);       // true (coerced to number)

// Loose vs Strict Equality
console.log("2" == 2);      // true  (coercion happens)
console.log("2" === 2);     // false (different types: string vs number)
console.log("2" !== 2);     // true

// Quirky null & undefined comparisons (avoid in real code)
console.log(null > 0);      // false
console.log(null == 0);     // false
console.log(null >= 0);     // true  (comparison converts null to 0)
console.log(undefined == 0);// false
```

### 2.5 ECMAScript (ECMA)
- **ECMAScript (ECMA-262)** is the official standard specification maintained by TC39 that defines how JavaScript should work across browsers and runtimes (V8, SpiderMonkey, Node.js).
- **ES6 (ES2015) and modern ES features** heavily used in React:
  - `let` & `const`
  - Arrow functions (`() => {}`)
  - Template literals (`` `Hello ${name}` ``)
  - Destructuring (`const { username } = props`)
  - ES Modules (`import` / `export`)
  - Spread & Rest operators (`...`)

### 2.6 JavaScript Test and Practice
```javascript
// Practice 1: Predict the outputs
let a = "100";
let b = Number(a);
console.log(typeof a, typeof b); // "string" "number"

// Practice 2: Prefix vs Postfix increment
let gameCounter = 100;
console.log(gameCounter++); // Prints 100, then becomes 101
console.log(++gameCounter); // Becomes 102, then prints 102

// Practice 3: Truthy vs Falsy check
console.log(Boolean(0), Boolean(""), Boolean(null), Boolean("0"));
// false, false, false, true
```

---

## 3. Practical Implementation
- Configured Tailwind CSS v4 with Vite and styled reusable `Card` components using props and destructuring (`03_tailwind_props`).
- Tested React state batching and functional updaters in the Counter interview question (`hook_and_project`).
- Built the dynamic Background Color Changer app (`project_background_color_change`).
- Built the Password Generator app (`Password_Generator`) and studied `useEffect`, `useRef`, and `useCallback`.
- Practiced JavaScript variables, data types, explicit/implicit conversions, comparison operators, and ECMAScript concepts.

---

## 4. Key Learnings
- Understood Virtual DOM, React Fiber scheduling, and reconciliation.
- Learned how props pass data from parent to child and how Tailwind CSS speeds up UI styling.
- Understood `useState` batching (`prevCounter => prevCounter + 1`), `useEffect`, `useRef`, and `useCallback`.
- Strengthened JavaScript fundamentals (`typeof`, `NaN`, coercion, `==` vs `===`, ECMAScript) required for React development.
