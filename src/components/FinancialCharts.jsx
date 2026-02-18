import { useMemo } from 'react'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'
import './FinancialCharts.css'

function FinancialCharts({ data, loading }) {
  // 재무상태표(BS) 데이터 가공
  const bsData = useMemo(() => {
    if (!data || !data.list) return []
    
    const bsItems = data.list.filter(item => item.sj_div === 'BS')
    const importantAccounts = [
      '자산총계',
      '부채총계',
      '자본총계',
      '유동자산',
      '비유동자산',
      '유동부채',
      '비유동부채'
    ]
    
    return importantAccounts.map(accountName => {
      const item = bsItems.find(i => i.account_nm === accountName)
      if (!item) return null
      
      return {
        account: accountName,
        당기: item.thstrm_amount ? parseInt(item.thstrm_amount.replace(/,/g, '')) : 0,
        전기: item.frmtrm_amount ? parseInt(item.frmtrm_amount.replace(/,/g, '')) : 0,
        전전기: item.bfefrmtrm_amount ? parseInt(item.bfefrmtrm_amount.replace(/,/g, '')) : 0
      }
    }).filter(Boolean)
  }, [data])

  // 손익계산서(IS) 데이터 가공
  const isData = useMemo(() => {
    if (!data || !data.list) return []
    
    const isItems = data.list.filter(item => item.sj_div === 'IS')
    const importantAccounts = [
      '매출액',
      '영업이익',
      '당기순이익',
      '매출원가',
      '판매비와관리비',
      '영업외수익',
      '영업외비용'
    ]
    
    return importantAccounts.map(accountName => {
      const item = isItems.find(i => i.account_nm === accountName)
      if (!item) return null
      
      return {
        account: accountName,
        당기: item.thstrm_amount ? parseInt(item.thstrm_amount.replace(/,/g, '')) : 0,
        전기: item.frmtrm_amount ? parseInt(item.frmtrm_amount.replace(/,/g, '')) : 0,
        전전기: item.bfefrmtrm_amount ? parseInt(item.bfefrmtrm_amount.replace(/,/g, '')) : 0
      }
    }).filter(Boolean)
  }, [data])

  // 숫자 포맷팅 함수
  const formatNumber = (num) => {
    if (num === 0) return '0'
    if (Math.abs(num) >= 1000000000000) {
      return (num / 1000000000000).toFixed(2) + '조'
    }
    if (Math.abs(num) >= 100000000) {
      return (num / 100000000).toFixed(2) + '억'
    }
    if (Math.abs(num) >= 10000) {
      return (num / 10000).toFixed(2) + '만'
    }
    return num.toLocaleString()
  }

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="tooltip-label">{payload[0].payload.account}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {`${entry.name}: ${formatNumber(entry.value)}`}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  if (loading) {
    return <div className="charts-loading">차트 데이터를 불러오는 중...</div>
  }

  if (!data || !data.list || data.list.length === 0) {
    return <div className="charts-empty">표시할 데이터가 없습니다.</div>
  }

  return (
    <div className="financial-charts">
      {bsData.length > 0 && (
        <div className="chart-section">
          <h3>재무상태표 주요 항목</h3>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={bsData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="account" 
                angle={-45} 
                textAnchor="end" 
                height={100}
                interval={0}
              />
              <YAxis tickFormatter={formatNumber} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="당기" fill="#667eea" />
              <Bar dataKey="전기" fill="#764ba2" />
              {bsData[0]?.전전기 !== undefined && (
                <Bar dataKey="전전기" fill="#f093fb" />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {isData.length > 0 && (
        <div className="chart-section">
          <h3>손익계산서 주요 항목</h3>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={isData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="account" 
                angle={-45} 
                textAnchor="end" 
                height={100}
                interval={0}
              />
              <YAxis tickFormatter={formatNumber} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line type="monotone" dataKey="당기" stroke="#667eea" strokeWidth={2} />
              <Line type="monotone" dataKey="전기" stroke="#764ba2" strokeWidth={2} />
              {isData[0]?.전전기 !== undefined && (
                <Line type="monotone" dataKey="전전기" stroke="#f093fb" strokeWidth={2} />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

export default FinancialCharts
