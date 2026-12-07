# Day 3 – Custom Hooks and React Router

**Date:** 03 December 2026  
**Videos Completed:** 11–12 (*Chai aur React* Series)  
**Projects Covered:** `currency_converter_project_Day_3`, `Projects for Practice/react_router_project_Day_3/react_project`, `Projects for Practice/Guess_the_Number_Day_3`

![Day 3 Playlist – Videos 11 to 12](images/day3_videos_11_12.png)

---

## 1. Topics Covered

### 1.1 Custom Hooks in React – Currency Converter Project (Video 11)
- **What is a Custom Hook?**
  - A JavaScript function whose name starts with `use` (e.g., `useCurrencyInfo`) and that can call built-in React Hooks (`useState`, `useEffect`).
- **Why Custom Hooks?**
  - **Reusability:** Share stateful logic across multiple components without duplicating code.
  - **Separation of Concerns:** Keep API fetching and business logic separate from UI components.
- **Additional Concepts Practiced:**
  - `useId()` Hook for generating unique accessible IDs binding `<label htmlFor={...}>` to `<input id={...}>`.
  - Barrel exports (`src/components/index.js`) for clean imports.
  - `Object.keys(currencyInfo)` to populate dropdown currency options dynamically.
  - Controlled components & passing callback props (`onAmountChange`, `onCurrencyChange`).

#### Step 1: Custom Hook (`currency_converter_project_Day_3/src/hooks/useCurrencyinfo.js`)
```javascript
import { useEffect, useState } from "react";

function useCurrencyInfo(currency) {
    const [data, setData] = useState({})

    useEffect(() => {
        let cancelled = false

        fetch(`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${currency}.json`)
            .then((res) => {
                if (!res.ok) throw new Error(`Currency data request failed: ${res.status}`)
                return res.json()
            })
            .then((res) => {
                if (!cancelled) setData(res[currency] ?? {})
            })
            .catch((error) => {
                console.error(error)
                if (!cancelled) setData({})
            })

        return () => { cancelled = true }
    }, [currency])

    return data
}

export default useCurrencyInfo;
```

#### Step 2: Reusable `InputBox` Component (`currency_converter_project_Day_3/src/components/InputBox.jsx`)
```jsx
import React, { useId } from 'react'

function InputBox({
    label,
    amount,
    onAmountChange,
    onCurrencyChange,
    currencyOptions = [],
    selectCurrency = "usd",
    amountDisable = false,
    currencyDisable = false,
    className = "",
}) {
    const amountInputId = useId()

    return (
        <div className={`bg-white p-3 rounded-lg text-sm flex ${className}`}>
            <div className="w-1/2">
                <label htmlFor={amountInputId} className="text-black/40 mb-2 inline-block">
                    {label}
                </label>
                <input
                    id={amountInputId}
                    className="outline-none w-full bg-transparent py-1.5"
                    type="number"
                    placeholder="Amount"
                    disabled={amountDisable}
                    value={amount}
                    onChange={(e) => onAmountChange && onAmountChange(Number(e.target.value))}
                />
            </div>
            <div className="w-1/2 flex flex-wrap justify-end text-right">
                <p className="text-black/40 mb-2 w-full">Currency Type</p>
                <select
                    className="rounded-lg px-1 py-1 bg-gray-100 cursor-pointer outline-none"
                    value={selectCurrency}
                    onChange={(e) => onCurrencyChange && onCurrencyChange(e.target.value)}
                    disabled={currencyDisable}
                >
                    {currencyOptions.map((currency) => (
                        <option key={currency} value={currency}>
                            {currency}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    );
}

export default InputBox;
```

#### Step 3: Barrel Export (`currency_converter_project_Day_3/src/components/index.js`)
```javascript
import InputBox from "./InputBox";

export { InputBox }
```

#### Step 4: Main Converter App (`currency_converter_project_Day_3/src/App.jsx`)
```jsx
import { useState } from 'react'
import './App.css'
import { InputBox } from './components'
import useCurrencyInfo from './hooks/useCurrencyinfo'

function App() {
  const [amount, setAmount] = useState(0)
  const [from, setFrom] = useState("usd")
  const [to, setTo] = useState("inr")
  const [convertedAmount, setConvertedAmount] = useState(0)

  const currencyInfo = useCurrencyInfo(from)
  const options = Object.keys(currencyInfo)

  const swap = () => {
    setFrom(to)
    setTo(from)
    setConvertedAmount(amount)
    setAmount(convertedAmount)
  }

  const convert = () => {
    setConvertedAmount(amount * currencyInfo[to])
  }

  return (
    <div
      className="w-full h-screen flex flex-wrap justify-center items-center bg-cover bg-no-repeat"
      style={{
        backgroundImage: `url('https://images.pexels.com/photos/3532540/pexels-photo-3532540.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2')`,
      }}
    >
      <div className="w-full">
        <div className="w-full max-w-md mx-auto border border-gray-60 rounded-lg p-5 backdrop-blur-sm bg-white/30">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              convert()
            }}
          >
            <div className="w-full mb-1">
              <InputBox
                label="From"
                amount={amount}
                currencyOptions={options}
                onCurrencyChange={(currency) => setFrom(currency)}
                selectCurrency={from}
                onAmountChange={(amount) => setAmount(amount)}
              />
            </div>
            <div className="relative w-full h-0.5">
              <button
                type="button"
                className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 border-2 border-white rounded-md bg-blue-600 text-white px-2 py-0.5"
                onClick={swap}
              >
                swap
              </button>
            </div>
            <div className="w-full mt-1 mb-4">
              <InputBox
                label="To"
                amount={convertedAmount}
                currencyOptions={options}
                onCurrencyChange={(currency) => setTo(currency)}
                selectCurrency={to}
                amountDisable
              />
            </div>
            <button type="submit" className="w-full bg-blue-600 text-white px-4 py-3 rounded-lg">
              Convert {from.toUpperCase()} to {to.toUpperCase()}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default App
```

---

### 1.2 React Router Crash Course (Video 12)
- **What is Client-Side Routing?**
  - In traditional websites, clicking `<a href="/about">` reloads the entire page from the server.
  - **React Router** (`react-router-dom`) updates the URL and swaps components in-place **without a full-page reload**.
- **Installation:**
  ```bash
  npm install react-router-dom
  ```
- **Core Concepts:**
  - **`Link` vs `NavLink`:** Use `Link` instead of `<a>` to prevent page reloads. `NavLink` additionally provides `{ isActive }` to style the currently active route.
  - **`Layout` + `<Outlet />`:** Keep shared `<Header />` and `<Footer />` fixed while `<Outlet />` renders the active child route.
  - **Router Setup (`createBrowserRouter` + `RouterProvider`):** Modern Data Router API supporting route `loader` functions and `errorElement` boundaries (alongside traditional `<BrowserRouter>` / `<Routes>` / `<Route>`).
  - **Dynamic Routes:** `/user/:id` read via `useParams()`.
  - **Data Loaders:** `loader={githubInfoLoader}` pre-fetches data before/during navigation and exposes it via `useLoaderData()`, with `useRouteError()` in `errorElement`.
  - **404 Fallback:** `path="*"` catches unknown routes.

#### Step 1: Layout Wrapper (`react_router_project_Day_3/react_project/src/Layout.jsx`)
```jsx
import React from 'react'
import { Outlet } from 'react-router-dom'
import Header from './components/Header/Header'
import Footer from './components/Footer/Footer'

function Layout() {
  return (
    <>
      <Header />
      <Outlet />
      <Footer />
    </>
  )
}

export default Layout
```

#### Step 2: Router Configuration (`react_router_project_Day_3/react_project/src/main.jsx`)
```jsx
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
```

#### Step 3: Header with `Link` & `NavLink` (`src/components/Header/Header.jsx`)
```jsx
import { Link, NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
  { to: '/github', label: 'GitHub' },
]

export default function Header() {
  return (
    <header className="site-header">
      <nav className="nav-wrap" aria-label="Main navigation">
        <Link to="/" className="brand" aria-label="React Router Studio home">
          <span className="brand-mark" aria-hidden="true">R</span>
          <span className="brand-copy">
            <span className="brand-name">React Router Studio</span>
            <span className="brand-caption">A small web project</span>
          </span>
        </Link>

        <div className="nav-links">
          {links.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              {label}
            </NavLink>
          ))}
        </div>

        <Link to="/contact" className="nav-cta">
          Say hello <span aria-hidden="true">↗</span>
        </Link>
      </nav>
    </header>
  )
}
```

#### Step 4: Dynamic Route with `useParams()` (`src/components/User/User.jsx`)
```jsx
import { Link, useParams } from 'react-router-dom'

export default function User() {
  const { id } = useParams()

  return (
    <main className="site-main page-width page-content">
      <section className="page-heading">
        <div className="eyebrow"><span className="eyebrow-dot" />Dynamic route</div>
        <h1 className="page-title">User profile</h1>
        <p className="page-description">
          This page reads the user identifier from the URL.
        </p>
      </section>
      <article className="content-card">
        <span className="eyebrow">Route parameter</span>
        <h2 style={{ marginTop: 16 }}>User: {id}</h2>
        <p>The value above comes from the <code>/user/:id</code> route.</p>
        <div className="button-row">
          <Link className="button button-secondary" to="/">Back home</Link>
        </div>
      </article>
    </main>
  )
}
```

#### Step 5: Route Loader & `useLoaderData()` (`githubLoader.js`, `github.jsx`, `GithubError.jsx`)
```javascript
// src/components/github/githubLoader.js
export async function githubInfoLoader() {
  const response = await fetch('https://api.github.com/users/RushilPurohit')

  if (!response.ok) {
    throw new Error(`GitHub profile request failed (${response.status}).`)
  }

  return response.json()
}
```

```jsx
// src/components/github/github.jsx
import { useLoaderData } from 'react-router-dom'

export default function Github() {
  const profile = useLoaderData()

  return (
    <main className="site-main page-width page-content">
      <header className="page-heading">
        <div className="eyebrow"><span className="eyebrow-dot" />GitHub profile</div>
        <h1 className="page-title">A little more about the account.</h1>
      </header>

      <article className="github-card">
        <img className="github-avatar" src={profile.avatar_url} alt={`${profile.login} profile`} />
        <div>
          <h2 className="github-name">{profile.name || profile.login}</h2>
          <a className="github-login" href={profile.html_url} target="_blank" rel="noreferrer">
            @{profile.login} ↗
          </a>
          {profile.bio && <p className="github-bio">{profile.bio}</p>}
          <div className="github-stats">
            <span className="github-stat"><strong>{profile.followers.toLocaleString()}</strong> followers</span>
            <span className="github-stat"><strong>{profile.following.toLocaleString()}</strong> following</span>
            <span className="github-stat"><strong>{profile.public_repos.toLocaleString()}</strong> repositories</span>
          </div>
        </div>
      </article>
    </main>
  )
}
```

```jsx
// src/components/github/GithubError.jsx
import { Link, useRouteError } from 'react-router-dom'

export default function GithubError() {
  const error = useRouteError()
  const message = error instanceof Error ? error.message : 'The GitHub profile could not be loaded.'

  return (
    <main className="site-main page-width not-found">
      <h1>Profile unavailable</h1>
      <p>{message}</p>
      <Link className="button button-secondary" to="/github">Try again ↻</Link>
    </main>
  )
}
```

#### Step 6: Alternative `BrowserRouter` + `Routes` Syntax (Quick Reference)
```jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom'

<BrowserRouter>
  <Routes>
    <Route path="/" element={<Layout />}>
      <Route index element={<Home />} />
      <Route path="about" element={<About />} />
      <Route path="user/:id" element={<User />} />
    </Route>
  </Routes>
</BrowserRouter>
```

---

### 1.3 Bonus Day 3 Practice Project – Guess the Number (`Guess_the_Number_Day_3`)
*Demonstrates React Class Component state, `defaultProps`, controlled input, and conditional rendering.*

**`Projects for Practice/Guess_the_Number_Day_3/src/App.jsx`:**
```jsx
import React, { Component } from 'react'
import Result from './result'
import './App.css'

class App extends Component {
    static defaultProps = {
        secret: Math.floor(Math.random() * 1000) + 1
    }

    constructor(props) {
        super(props)
        this.state = { term: '' }
        this.handleChange = this.handleChange.bind(this)
    }

    handleChange(event) {
        this.setState({
            [event.target.name]: event.target.value
        })
    }

    render() {
        return (
            <div className='container'>
                <div className='head'>
                    <label htmlFor='term'>
                        Guess Number between 1 to 20
                    </label>
                </div>
                <input
                    id='term'
                    type='text'
                    name='term'
                    value={this.state.term}
                    onChange={this.handleChange}
                />

                <Result term={this.state.term} secretNum={this.props.secret} />
            </div>
        )
    }
}

export default App
```

**`Projects for Practice/Guess_the_Number_Day_3/src/result.jsx`:**
```jsx
import React from "react";

const Result = ({ term, secretNum }) => {
    let result;
    if (term) {
        if (secretNum > term) {
            result = "Lower"
        } else if (secretNum < term) {
            result = "Higher"
        } else if (secretNum == term) {
            result = "Correct"
        } else {
            result = "Enter Valid Input"
        }
    }
    return <h3>You Guessed: {result}</h3>
}

export default Result
```

---

## 2. Practical Implementation
- Created a reusable custom Hook `useCurrencyInfo` with API fetching and cleanup (`currency_converter_project_Day_3`).
- Built the Currency Converter UI using reusable `InputBox` components, `useId`, and swap/convert functionality.
- Configured multi-page client-side routing using `createBrowserRouter`, `Layout` + `Outlet`, `Link`, `NavLink`, `useParams`, `loader`, `useLoaderData`, `errorElement`, and a `404` catch-all route.
- Practiced class component state & conditional output in `Guess_the_Number_Day_3`.

---

## 3. Key Learnings
- Understood how custom Hooks (`use...` prefix) separate API/business logic from UI components.
- Learned how to pass callbacks and controlled values between parent and child components.
- Learned how React Router handles SPA navigation without full-page reloads.
- Understood dynamic route parameters (`useParams`) and route data loaders (`useLoaderData`).
