import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import './lib/charts'
import App from './App'
import { StoreProvider } from './store'
import { AuthProvider } from './auth'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider><StoreProvider><App /></StoreProvider></AuthProvider>
  </React.StrictMode>
)
