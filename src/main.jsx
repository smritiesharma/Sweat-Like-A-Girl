import React from 'react'
import ReactDOM from 'react-dom/client'
import SwagLanding from './App.jsx' // <-- We import SwagLanding here
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SwagLanding /> {/* <-- We render SwagLanding here */}
  </React.StrictMode>,
)