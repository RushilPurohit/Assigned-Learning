import { useEffect, useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'
import { TodoProvider } from './Context'
import TodoForm from './Components/TodoForm'
import TodoItem from './Components/TodoItem'

function App() {
  const [todos, setTodos]=useState([])
  const addTodos=(todos)=>{
    setTodos(prev)=>[{id:Date.now(),...todos}, ...prev]) 
  }

  const updatedTodo = (id, todo)=> {
    setTodos((prev)=>prev.map(prevTodo)=>(prevTodo.id===id ? todo : prevTodo )))
  }

  const deleteTodo = (id) => {
    setTodos((prev)=>prev.filter((todo)=>todo.id !== id))
  }
  const toggleComplele = (id)=>{
    setTodos((prev)=>prev.map((prevTodo)=>prevTodo.id===id?{...prevTodo, completed: !prevTodo.completed}:prevTodo))
  }

  useEffect(()=>{
    const todos = JSON.parse(localStorage.getItem("todos"))

    if (todos&&todos.length>0){
      setTodos(todos)
    }
  },[])

useEffect(()=>{localStorage.setItem("todas",JSON.stringify(todos))},[todos])


  return (
    <TodoProvider value={{todos, addTodo, updateTodo, deleteTodo,toggleComplele}}>
     <div className='bg-green min-h-screen py-8'>
      <div className='w-full max-w-2xl mx-auto shadow-md rounded-lg px-4 py-3 text-red'>
        <h1 className='text-2xl font-bold text-center mb-8 mt-2'>Your Todos Tools</h1>
        <div className='mb-4'>,
          {/* Todo form goes here*/}
          <TodoForm>
            {todos.map((todo)=>{(
              <div key={todo.id}
              className='w-full'>

                <TodoItem todo={todo}/>


              </div>
            )})}
          </TodoForm>
        </div>
        <div className='flex flex-wrap gap-y-3'>
          
        </div>
      </div>
     </div>
    </TodoProvider>
  )
}

export default App
