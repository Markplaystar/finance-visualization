import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import './SearchPage.css'

function SearchPage() {
  const [corpList, setCorpList] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    // corpList.json 로드 시도, 없으면 XML에서 파싱
    const loadCorpData = async () => {
      try {
        // 먼저 JSON 파일 시도 (public/data 또는 직접 import)
        try {
          // 직접 import 시도 (빌드 시 번들에 포함)
          const corpListModule = await import('../data/corpList.json')
          setCorpList(corpListModule.default || corpListModule)
          setLoading(false)
          return
        } catch (importError) {
          // import 실패 시 fetch 시도
          const jsonResponse = await fetch('/data/corpList.json')
          if (jsonResponse.ok) {
            const data = await jsonResponse.json()
            setCorpList(data)
            setLoading(false)
            return
          }
        }
      } catch (error) {
        console.log('JSON 파일을 찾을 수 없습니다. XML에서 파싱합니다.')
      }

      // XML에서 파싱
      try {
        const xmlResponse = await fetch('/data/corp.xml')
        const xmlText = await xmlResponse.text()
        const parser = new DOMParser()
        const xmlDoc = parser.parseFromString(xmlText, 'text/xml')
        const lists = xmlDoc.getElementsByTagName('list')
        
        const parsedList = []
        for (let i = 0; i < lists.length; i++) {
          const list = lists[i]
          const corpCode = list.getElementsByTagName('corp_code')[0]?.textContent?.trim()
          const corpName = list.getElementsByTagName('corp_name')[0]?.textContent?.trim()
          const corpEngName = list.getElementsByTagName('corp_eng_name')[0]?.textContent?.trim() || ''
          const stockCode = list.getElementsByTagName('stock_code')[0]?.textContent?.trim() || ''
          const modifyDate = list.getElementsByTagName('modify_date')[0]?.textContent?.trim() || ''
          
          if (corpCode && corpName) {
            parsedList.push({
              corp_code: corpCode,
              corp_name: corpName,
              corp_eng_name: corpEngName,
              stock_code: stockCode,
              modify_date: modifyDate
            })
          }
        }
        
        setCorpList(parsedList)
        setLoading(false)
      } catch (error) {
        console.error('데이터 로드 오류:', error)
        setLoading(false)
      }
    }

    loadCorpData()
  }, [])

  const filteredCorps = useMemo(() => {
    if (!searchQuery.trim()) return []
    
    const query = searchQuery.toLowerCase().trim()
    return corpList.filter(corp => 
      corp.corp_name.toLowerCase().includes(query) ||
      (corp.corp_eng_name && corp.corp_eng_name.toLowerCase().includes(query)) ||
      (corp.stock_code && corp.stock_code.includes(query))
    ).slice(0, 50) // 최대 50개만 표시
  }, [corpList, searchQuery])

  const handleCorpClick = (corpCode) => {
    navigate(`/company/${corpCode}`)
  }

  return (
    <div className="search-page">
      <div className="search-container">
        <h2>회사 검색</h2>
        <div className="search-input-wrapper">
          <input
            type="text"
            className="search-input"
            placeholder="회사명, 영문명, 또는 종목코드로 검색하세요..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoFocus
          />
        </div>
        
        {loading ? (
          <div className="loading">데이터를 불러오는 중...</div>
        ) : searchQuery.trim() && filteredCorps.length === 0 ? (
          <div className="no-results">검색 결과가 없습니다.</div>
        ) : filteredCorps.length > 0 ? (
          <div className="results-container">
            <div className="results-count">{filteredCorps.length}개 결과</div>
            <div className="results-list">
              {filteredCorps.map((corp) => (
                <div
                  key={corp.corp_code}
                  className="result-item"
                  onClick={() => handleCorpClick(corp.corp_code)}
                >
                  <div className="result-main">
                    <div className="result-name">{corp.corp_name}</div>
                    {corp.corp_eng_name && (
                      <div className="result-eng-name">{corp.corp_eng_name}</div>
                    )}
                  </div>
                  <div className="result-meta">
                    <span className="result-code">코드: {corp.corp_code}</span>
                    {corp.stock_code && (
                      <span className="result-stock">종목: {corp.stock_code}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default SearchPage
