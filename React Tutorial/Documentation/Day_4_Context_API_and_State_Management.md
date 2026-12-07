# Day 4 – Context API and State Management

**Date:** 04 December 2026  
**Videos Completed:** 13 (*Chai aur React* Series)  
**Projects Covered:** `Projects for Practice/08miniContext`, `Projects for Practice/09thinkswitcher`

![Day 4 Playlist – Video 13](images/day4_video_13.png)

---

## 1. Topics Covered

### 1.1 Context API Crash Course with Two Projects (Video 13)
- **What is Prop Drilling?**
  - Passing data from a top-level component down through intermediate components that do not even need that data, just to reach a deeply nested child (`App -> Dashboard -> Sidebar -> UserProfile`).
  - As apps grow, prop drilling makes components tightly coupled and harder to maintain.
- **How Context API Solves Prop Drilling:**
  - Context creates a **shared global/scoped store** so any component wrapped inside a **Provider** can directly read or update shared data using `useContext()`, skipping intermediate components.
- **3 Core Steps of Context API:**
  1. **Create Context:** `const MyContext = React.createContext()` (or `createContext(defaultValue)`).
  2. **Provide Context:** Wrap child components with `<MyContext.Provider value={...}>`.
  3. **Consume Context:** Call `useContext(MyContext)` inside any descendant component.

#### Props vs Context API
| Feature | Props | Context API |
| --- | --- | --- |
| Data Flow | Strictly parent → direct child | Provider → any nested descendant |
| Best Used For | Component-specific customization (`title`, `onClick`) | Shared app-wide state (Auth user, Theme, Language) |
| Deep Nesting | Causes **prop drilling** | Eliminates prop drilling |

---

### Project 1: Mini Context – User Login & Profile (`08miniContext`)
*Pattern: Dedicated Context file + Separate `UserContextProvider` wrapper component.*

#### 1. Create Context (`08miniContext/src/context/UserContext.js`)
```javascript
import React from "react";

const UserContext = React.createContext()

export default UserContext;
```

#### 2. Create Provider Component (`08miniContext/src/context/UserContextProvider.jsx`)
```jsx
import React from "react";
import UserContext from "./UserContext";

const UserContextProvider = ({ children }) => {
    const [user, setUser] = React.useState(null)

    return (
        <UserContext.Provider value={{ user, setUser }}>
            {children}
        </UserContext.Provider>
    )
}

export default UserContextProvider
```

#### 3. Write to Context (`08miniContext/src/components/Login.jsx`)
```jsx
import React, { useState, useContext } from 'react'
import UserContext from '../context/UserContext'

function Login() {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')

    const { setUser } = useContext(UserContext)

    const handleSubmit = (e) => {
        e.preventDefault()
        setUser({ username, password })
    }

    return (
        <div>
            <h2>Login</h2>
            <input
                type='text'
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder='username'
            />
            {"   "}
            <input
                type='text'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder='password'
            />
            <button onClick={handleSubmit}>Submit</button>
        </div>
    )
}

export default Login
```

#### 4. Read from Context (`08miniContext/src/components/Profile.jsx`)
```jsx
import React, { useContext } from 'react'
import UserContext from '../context/UserContext'

function Profile() {
    const { user } = useContext(UserContext)

    if (!user) return <div>Please Login</div>

    return <div>Welcome {user.username}</div>
}

export default Profile
```

#### 5. Wrap App with Provider (`08miniContext/src/App.jsx`)
```jsx
import UserContextProvider from './context/UserContextProvider'
import Login from './components/Login'
import Profile from './components/Profile'
import './App.css'

function App() {
  return (
    <UserContextProvider>
      <h1>Context API</h1>
      <Login />
      <Profile />
    </UserContextProvider>
  )
}

export default App
```

---

### Project 2: Theme Switcher (`09thinkswitcher`)
*Pattern: Cleaner production-style Context setup — exporting `ThemeContext`, `ThemeProvider`, and a custom Hook `useTheme()` from a single file.*

#### 1. Context + Provider + Custom Hook (`09thinkswitcher/src/Context/theme.js`)
```javascript
import { createContext, useContext } from "react";

export const ThemeContext = createContext({
    themeMode: "light",
    darkTheme: () => {},
    lightTheme: () => {},
})

export const ThemeProvider = ThemeContext.Provider

export default function useTheme() {
    return useContext(ThemeContext)
}
```

#### 2. App State + `useEffect` DOM Class Sync (`09thinkswitcher/src/App.jsx`)
```jsx
import { useState, useEffect } from 'react'
import './App.css'
import { ThemeProvider } from './Context/theme'
import ThemeBtn from './Components/ThemeBtn'
import Card from './Components/Card'

function App() {
  const [themeMode, setThemeMode] = useState("light")

  const lightTheme = () => {
    setThemeMode("light")
  }

  const darkTheme = () => {
    setThemeMode("dark")
  }

  // Actual change in theme on <html> root element for Tailwind dark: classes
  useEffect(() => {
    document.querySelector('html').classList.remove("light", "dark")
    document.querySelector('html').classList.add(themeMode)
  }, [themeMode])

  return (
    <ThemeProvider value={{ themeMode, lightTheme, darkTheme }}>
      <div className="flex flex-wrap min-h-screen items-center">
        <div className="w-full">
          <div className="w-full max-w-sm mx-auto flex justify-end mb-4">
            <ThemeBtn />
          </div>

          <div className="w-full max-w-sm mx-auto">
            <Card />
          </div>
        </div>
      </div>
    </ThemeProvider>
  )
}

export default App
```

#### 3. Theme Toggle Button (`09thinkswitcher/src/Components/ThemeBtn.jsx`)
```jsx
import React from 'react'
import useTheme from '../Context/theme'

function ThemeBtn() {
    const { themeMode, lightTheme, darkTheme } = useTheme()

    const onChangeBtn = (e) => {
        const darkModeStatus = e.currentTarget.checked
        if (darkModeStatus) {
            darkTheme()
        } else {
            lightTheme()
        }
    }

    return (
        <label className="relative inline-flex items-center cursor-pointer">
            <input
                type="checkbox"
                value=""
                className="sr-only peer"
                onChange={onChangeBtn}
                checked={themeMode === "dark"}
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
            <span className="ml-3 text-sm font-medium text-gray-900">Toggle Theme</span>
        </label>
    );
}

export default ThemeBtn
```

#### 4. Theme-Aware Card (`09thinkswitcher/src/Components/Card.jsx`)
```jsx
import React from 'react'

function Card() {
    return (
        <div className="w-full bg-white border border-gray-200 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700">
            <a href="/">
                <img
                    className="p-8 rounded-t-lg"
                    src="https://images.pexels.com/photos/18264716/pexels-photo-18264716/free-photo-of-man-people-laptop-internet.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
                    alt="product_image1"
                />
            </a>
            <div className="px-5 pb-5">
                <a href="/">
                    <h5 className="text-xl font-semibold tracking-tight text-gray-900 dark:text-white">
                        Apple Watch Series 7 GPS, Aluminium Case, Starlight Sport
                    </h5>
                </a>
                <div className="flex items-center justify-between mt-4">
                    <span className="text-3xl font-bold text-gray-900 dark:text-white">$599</span>
                    <a
                        href="/"
                        className="text-white bg-blue-700 hover:bg-blue-800 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700"
                    >
                        Add to cart
                    </a>
                </div>
            </div>
        </div>
    );
}

export default Card
```

> **Tailwind Dark Mode Config Reminder:**
> - In **Tailwind v3** (`tailwind.config.js`), enable class-based dark mode with: `darkMode: "class"`.
> - In **Tailwind v4** (`src/index.css`), enable `.dark` class toggling with: `@custom-variant dark (&:where(.dark, .dark *));`.

---

## 2. Practical Implementation
- Built `08miniContext` to share authenticated user state between sibling components (`Login` and `Profile`) via `UserContextProvider`.
- Built `09thinkswitcher` using a unified `theme.js` context module (`ThemeContext`, `ThemeProvider`, `useTheme`) and synced light/dark classes onto `<html>` with `useEffect`.

---

## 3. Key Learnings
- Understood the purpose of Context API and how it eliminates prop drilling.
- Learned both patterns for creating Contexts (`UserContextProvider` wrapper vs exporting `ThemeProvider` + `useTheme` custom hook).
- Learned how `useContext` accesses shared values and functions from any nested component.
- Understood when to use local props vs centralized Context state in React applications.
