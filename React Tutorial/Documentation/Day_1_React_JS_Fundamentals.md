# Day 1 – React JS Fundamentals

**Date:** 01 December 2026  
**Videos Completed:** 1–5 (*Chai aur React* Series)  
**Projects Covered:** `01basicsreact`, `01vitereact`, `custom_react`, `hook_and_project`

![Day 1 Playlist – Videos 1 to 5](images/day1_videos_1_5.png)

---

## 1. Topics Covered

### 1.1 React JS Roadmap and Introduction (Video 1)
- **What is React JS?** React is a JavaScript **library** (not a full framework) for building fast, interactive user interfaces, especially Single Page Applications (SPAs).
- **Component-Based Architecture:** The UI is broken down into small, independent, reusable building blocks called **components** (e.g., `Header`, `Card`, `Button`). Each component manages its own structure (JSX) and logic.
- **Why React?**
  - Declarative UI: You describe *what* the UI should look like for a given state, and React handles updating the DOM.
  - Reusable components reduce duplicate HTML/JS code.
  - Strong ecosystem (React Router, Context API, Redux Toolkit, Next.js).
- **Learning Roadmap & Workflow:**
  1. Core React setup (CRA & Vite) and folder flow
  2. Custom React & JSX internals
  3. Hooks (`useState`, `useEffect`, `useRef`, `useCallback`) & mini-projects
  4. Tailwind CSS & Props
  5. Custom Hooks & React Router
  6. State Management (Context API, Redux Toolkit)

---

### 1.2 Creating React Projects (Video 2)
- **Role of Node.js & npm:**
  - **Node.js** provides the JavaScript runtime outside the browser so build tools and dev servers can run locally.
  - **npm** (Node Package Manager) installs packages listed in `package.json` and runs project scripts.
  - **npx** executes npm packages directly without permanently installing them globally.

#### Checking Environment Versions
```bash
node -v
npm -v
```

#### Method 1: Create React App (CRA) – Traditional Setup (`01basicsreact`)
```bash
npx create-react-app 01basicsreact
cd 01basicsreact
npm start        # Starts development server (http://localhost:3000)
npm run build    # Creates optimized production bundle in build/
```

**`01basicsreact/package.json`:**
```json
{
  "name": "01basicsreact",
  "version": "0.1.0",
  "private": true,
  "dependencies": {
    "@testing-library/dom": "^10.4.2",
    "@testing-library/jest-dom": "^6.9.1",
    "@testing-library/react": "^16.3.3",
    "@testing-library/user-event": "^13.5.0",
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "react-scripts": "5.0.1",
    "web-vitals": "^2.1.4"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  }
}
```

#### Method 2: Vite – Modern Fast Setup (`01vitereact`)
```bash
npm create vite@latest 01vitereact
cd 01vitereact
npm install
npm run dev      # Starts Vite dev server (http://localhost:5173)
npm run build    # Creates production bundle in dist/
```

**`01vitereact/package.json`:**
```json
{
  "name": "01vitereact",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "oxlint",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^19.3.1",
    "react-dom": "^19.3.1"
  },
  "devDependencies": {
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "@vitejs/plugin-react": "^6.3.0",
    "oxlint": "^1.94.0",
    "vite": "^8.4.0"
  }
}
```

#### Create React App vs Vite
| Feature | Create React App (`01basicsreact`) | Vite (`01vitereact`) |
| --- | --- | --- |
| Dev Server Speed | Slower (bundles everything first via Webpack) | Very fast (native ES modules + HMR) |
| Start Command | `npm start` | `npm run dev` |
| HTML Location | `public/index.html` | Root `index.html` |
| Entry JS File | `src/index.js` | `src/main.jsx` |
| Component Extension | `.js` or `.jsx` | Must use `.jsx` for files containing JSX |

---

### 1.3 Understanding React Flow and Structure (Video 3)
- **Single Page Application (SPA) Flow:**
  1. The browser loads a single HTML file containing `<div id="root"></div>`.
  2. JavaScript attaches React to `#root` using `createRoot(document.getElementById('root')).render(...)`.
  3. React renders `<App />` and any child components inside `#root`.
- **Key Rules & Conventions:**
  - Component function names **must start with an uppercase letter** (e.g., `Chai`, `App`) so React distinguishes them from lowercase HTML tags.
  - A component must return **one single root element** — wrap multiple elements in a **React Fragment** (`<> ... </>`).
  - In Vite, files returning JSX use the `.jsx` extension.

#### A. Create React App Flow (`01basicsreact`)

**`01basicsreact/public/index.html`** *(Note: `react-scripts` injects the bundled JS automatically)*
```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <link rel="icon" href="%PUBLIC_URL%/favicon.ico" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>React App</title>
  </head>
  <body>
    <noscript>You need to enable JavaScript to run this app.</noscript>
    <div id="root"></div>
  </body>
</html>
```

**`01basicsreact/src/index.js`**
```javascript
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

**`01basicsreact/src/chai.jsx`**
```jsx
function chai() {
  return (
    <h2>chai in react</h2>
  );
}

export default chai;
```

**`01basicsreact/src/App.js`**
```javascript
import './App.css';
import Chai from './chai';

function App() {
  return (
    <>
      <Chai />
      <h1>Hello World!</h1>
    </>
  );
}

export default App;
```

#### B. Vite React Flow (`01vitereact`)

**`01vitereact/index.html`** *(Explicitly loads `/src/main.jsx` as an ES module)*
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>01vitereact</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

**`01vitereact/src/chai.jsx`**
```jsx
function Chai() {
  return (
    <h3>chai is ready</h3>
  );
}

export default Chai;
```

**`01vitereact/src/App.jsx`**
```jsx
import Chai from "./chai";

function App() {
  const username = "chai aur code";
  return (
    <>
      <Chai />
      <h1>chai aur react {true && username}</h1>
      <p>test para</p>
    </>
  );
}

export default App;
```

> **JSX Expression Rule:** Inside `{ ... }` in JSX, you can only write **evaluated expressions** (like `{username}` or `{true && username}`), **not** statements like `if (...)` or `for (...)`.

---

### 1.4 Creating a Custom React Library and JSX (Video 4)
- **How React Works Under the Hood:**
  - React converts JSX into plain JavaScript objects describing the element (`type`, `props`, `children`) using Babel / Vite's JSX transform (`createElement` or `_jsx`).
  - A renderer walks that element tree, creates real DOM nodes (`document.createElement`), applies attributes (`setAttribute`), and appends them to `#root`.

#### Custom React Implementation (`custom_react`)

**`custom_react/index.html`**
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Custom React App</title>
</head>
<body>
    <div id="root"></div>
    <script src="./customreact.js"></script>
</body>
</html>
```

**`custom_react/customreact.js`**
```javascript
function customRender(reactElement, container) {
    /* Version 1 (manual props):
    const domElement = document.createElement(reactElement.type)
    domElement.innerHTML = reactElement.children
    domElement.setAttribute("href", reactElement.props.href)
    domElement.setAttribute("target", reactElement.props.target)
    container.appendChild(domElement)
    */

    // Version 2 (loop through props):
    const domElement = document.createElement(reactElement.type)
    domElement.innerHTML = reactElement.Children
    for (const prop in reactElement.props) {
        if (prop === 'Children') continue;
        domElement.setAttribute(prop, reactElement.props[prop])
    }
    container.appendChild(domElement)
}

const reactElement = {
    type: 'a',
    props: {
        href: 'https://google.com',
        target: '_blank'
    },
    Children: 'Click me to visit google'
}

const mainContainer = document.querySelector('#root')
customRender(reactElement, mainContainer)
```
> **Note:** In the practice file `custom_react/customreact.js`, line 1 had an unused `require("react")` and line 33 had a typo `reachElement` instead of `reactElement`. The cleaned snippet above runs directly in the browser.

#### JSX vs `React.createElement` (`01vitereact/src/main.jsx`)
```jsx
import { StrictMode, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

function MyApp() {
  return (
    <div>
      <h1>Custom App</h1>
    </div>
  )
}

const anotherElement = (
  <a href="https://google.com" target="_blank" rel="noopener noreferrer">
    Visit google
  </a>
)

const anotherUser = "chai aur react"

// How React represents JSX under the hood:
const reactElement = createElement(
  'a',
  { href: 'https://www.google.com', target: '_blank', rel: 'noopener noreferrer' },
  'click me to visit google ',
  anotherUser
)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    <MyApp />
    {reactElement}
    {anotherElement}
  </StrictMode>
)
```

---

### 1.5 Introduction to React Hooks and Project (Video 5)
- **Why Do We Need Hooks?**
  - If you declare a normal variable (`let counter = 15`) and update it inside a click handler, the console value changes, **but the UI does not update**.
  - React controls UI rendering. **Hooks** (starting with `use`, like `useState`) let functional components tap into React's state and lifecycle so that updating state automatically re-renders every place in the UI where that state is displayed.
- **`useState` Syntax:**
  ```javascript
  const [stateValue, setStateValue] = useState(initialValue);
  ```

#### Counter Project (`hook_and_project/src/App.jsx`)
```jsx
import { useState } from 'react'
import './App.css'

function App() {
  let [counter, setCounter] = useState(15)

  const addValue = () => {
    if (counter < 20) {
      setCounter(counter + 1)
    }
  }

  const removeValue = () => {
    if (counter > 0) {
      setCounter(counter - 1)
    }
  }

  return (
    <>
      <h1>Chai aur react</h1>
      <h2>Counter value: {counter}</h2>
      <button onClick={addValue}>Add Value {counter}</button>
      <br />
      <button onClick={removeValue}>Remove Value {counter}</button>
      <p>footer: {counter}</p>
    </>
  )
}

export default App
```

> **Note from `hook_and_project/src/App.jsx`:** In the workspace file, `Counter` (capital `C`) was used in `useState(15)`, while `removeValue` referenced lowercase `counter - 1` (and also included Day 2's `prevCounter => prevCounter + 1` interview experiment). Keep state variable names consistently camelCase (`counter`, `setCounter`).

---

## 2. Practical Implementation
- Created and executed React applications using both Create React App (`01basicsreact`) and Vite (`01vitereact`).
- Explored the default React project structure (`public/`, `src/`, `index.html`, `package.json`).
- Created custom components (`Chai`) and practiced JSX rules (Fragments, PascalCase naming, evaluated expressions).
- Built a `custom_react` renderer (`customRender`) to understand how React converts element objects into DOM nodes.
- Built a Counter application (`hook_and_project`) using the `useState` Hook to sync UI updates across multiple elements.

---

## 3. Key Learnings
- Understood the fundamentals of React JS and component-based architecture.
- Learned how to create and run React projects with both CRA and Vite.
- Understood the relationship between `index.html`, `main.jsx`/`index.js`, `App.jsx`, and JSX compilation (`createElement`).
- Learned why plain JavaScript variables do not update the UI and how React Hooks (`useState`) solve UI synchronization.
