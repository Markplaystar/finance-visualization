import { useState } from 'react'
import { analyzeFinancialData } from '../api/analyzeApi'
import './AIAnalysis.css'

function AIAnalysis({ financialData, companyName, bsnsYear, reprtCode }) {
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleAnalyze = async () => {
    if (!financialData || !financialData.list || financialData.list.length === 0) {
      setError('분석할 재무 데이터가 없습니다.')
      return
    }

    setLoading(true)
    setError(null)
    setAnalysis(null)

    try {
      const result = await analyzeFinancialData(
        financialData.list,
        companyName,
        bsnsYear,
        reprtCode
      )
      setAnalysis(result.analysis)
    } catch (err) {
      setError(err.message || 'AI 분석 중 오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="ai-analysis">
      <div className="ai-analysis-header">
        <h3>AI 재무 분석</h3>
        <button
          className="analyze-button"
          onClick={handleAnalyze}
          disabled={loading || !financialData}
        >
          {loading ? '분석 중...' : 'AI 분석 시작'}
        </button>
      </div>

      {error && (
        <div className="ai-error">
          <strong>오류:</strong> {error}
        </div>
      )}

      {analysis && (
        <div className="ai-result">
          <div 
            className="ai-result-content"
            dangerouslySetInnerHTML={{ 
              __html: analysis.replace(/\n/g, '<br />').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            }}
          />
        </div>
      )}

      {!analysis && !loading && !error && (
        <div className="ai-placeholder">
          위의 "AI 분석 시작" 버튼을 클릭하여 재무 데이터를 쉽게 이해할 수 있도록 AI가 분석해드립니다.
        </div>
      )}
    </div>
  )
}

export default AIAnalysis
