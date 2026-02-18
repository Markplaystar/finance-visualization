import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { fetchFinancialData } from '../api/opendartApi'
import FinancialCharts from '../components/FinancialCharts'
import AIAnalysis from '../components/AIAnalysis'
import './CompanyDetailPage.css'

function CompanyDetailPage() {
  const { corpCode } = useParams()
  const navigate = useNavigate()
  
  const [companyInfo, setCompanyInfo] = useState(null)
  const [bsnsYear, setBsnsYear] = useState(new Date().getFullYear().toString())
  const [reprtCode, setReprtCode] = useState('11011') // 기본값: 사업보고서
  const [financialData, setFinancialData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // 보고서 코드 옵션
  const reprtCodeOptions = [
    { value: '11013', label: '1분기 보고서' },
    { value: '11012', label: '반기 보고서' },
    { value: '11014', label: '3분기 보고서' },
    { value: '11011', label: '사업보고서' }
  ]

  // 회사 정보 로드
  useEffect(() => {
    const loadCompanyInfo = async () => {
      try {
        // JSON 또는 XML에서 회사 정보 찾기
        let corpList = []
        
        try {
          // 먼저 import 시도
          try {
            const corpListModule = await import('../data/corpList.json')
            corpList = corpListModule.default || corpListModule
          } catch {
            // import 실패 시 fetch 시도
            const jsonResponse = await fetch('/data/corpList.json')
            if (jsonResponse.ok) {
              corpList = await jsonResponse.json()
            }
          }
        } catch {
          const xmlResponse = await fetch('/data/corp.xml')
          const xmlText = await xmlResponse.text()
          const parser = new DOMParser()
          const xmlDoc = parser.parseFromString(xmlText, 'text/xml')
          const lists = xmlDoc.getElementsByTagName('list')
          
          for (let i = 0; i < lists.length; i++) {
            const list = lists[i]
            const code = list.getElementsByTagName('corp_code')[0]?.textContent?.trim()
            const name = list.getElementsByTagName('corp_name')[0]?.textContent?.trim()
            const engName = list.getElementsByTagName('corp_eng_name')[0]?.textContent?.trim() || ''
            const stockCode = list.getElementsByTagName('stock_code')[0]?.textContent?.trim() || ''
            
            if (code && name) {
              corpList.push({
                corp_code: code,
                corp_name: name,
                corp_eng_name: engName,
                stock_code: stockCode
              })
            }
          }
        }

        const company = corpList.find(c => c.corp_code === corpCode)
        if (company) {
          setCompanyInfo(company)
        } else {
          setError('회사 정보를 찾을 수 없습니다.')
        }
      } catch (err) {
        console.error('회사 정보 로드 오류:', err)
        setError('회사 정보를 불러오는 중 오류가 발생했습니다.')
      }
    }

    loadCompanyInfo()
  }, [corpCode])

  // 재무 데이터 로드
  useEffect(() => {
    if (!corpCode || !bsnsYear || !reprtCode) return

    const loadFinancialData = async () => {
      setLoading(true)
      setError(null)

      try {
        const data = await fetchFinancialData(corpCode, bsnsYear, reprtCode)
        
        if (data.status !== '000') {
          throw new Error(data.message || '재무 데이터를 불러올 수 없습니다.')
        }

        setFinancialData(data)
      } catch (err) {
        console.error('재무 데이터 로드 오류:', err)
        setError(err.message || '재무 데이터를 불러오는 중 오류가 발생했습니다.')
        setFinancialData(null)
      } finally {
        setLoading(false)
      }
    }

    loadFinancialData()
  }, [corpCode, bsnsYear, reprtCode])

  const handleBack = () => {
    navigate('/')
  }

  // 연도 옵션 생성 (최근 5년)
  const currentYear = new Date().getFullYear()
  const yearOptions = Array.from({ length: 5 }, (_, i) => currentYear - i)

  return (
    <div className="company-detail-page">
      <button className="back-button" onClick={handleBack}>
        ← 검색으로 돌아가기
      </button>

      {companyInfo && (
        <div className="company-header">
          <h2>{companyInfo.corp_name}</h2>
          {companyInfo.corp_eng_name && (
            <p className="company-eng-name">{companyInfo.corp_eng_name}</p>
          )}
          <div className="company-meta">
            <span>고유번호: {companyInfo.corp_code}</span>
            {companyInfo.stock_code && (
              <span>종목코드: {companyInfo.stock_code}</span>
            )}
          </div>
        </div>
      )}

      <div className="filter-section">
        <div className="filter-group">
          <label htmlFor="bsns-year">사업연도:</label>
          <select
            id="bsns-year"
            value={bsnsYear}
            onChange={(e) => setBsnsYear(e.target.value)}
          >
            {yearOptions.map(year => (
              <option key={year} value={year}>{year}년</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="reprt-code">보고서:</label>
          <select
            id="reprt-code"
            value={reprtCode}
            onChange={(e) => setReprtCode(e.target.value)}
          >
            {reprtCodeOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="error-message">
          <strong>오류:</strong> {error}
        </div>
      )}

      {loading && (
        <div className="loading-message">재무 데이터를 불러오는 중...</div>
      )}

      {financialData && !loading && (
        <>
          <FinancialCharts data={financialData} loading={loading} />
          <AIAnalysis
            financialData={financialData}
            companyName={companyInfo?.corp_name || ''}
            bsnsYear={bsnsYear}
            reprtCode={reprtCode}
          />
        </>
      )}
    </div>
  )
}

export default CompanyDetailPage
