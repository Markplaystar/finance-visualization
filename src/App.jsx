import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import SearchPage from './pages/SearchPage'
import CompanyDetailPage from './pages/CompanyDetailPage'
import './App.css'

function App() {
  return (
    <Router>
      <div className="app">
        <header className="app-header">
          <h1>재무 데이터 시각화 분석 서비스</h1>
        </header>
        <main className="app-main">
          <Routes>
            <Route path="/" element={<SearchPage />} />
            <Route path="/company/:corpCode" element={<CompanyDetailPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
