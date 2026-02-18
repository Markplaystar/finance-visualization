/**
 * Gemini AI 분석 API 클라이언트 함수
 */
export async function analyzeFinancialData(financialData, companyName, bsnsYear, reprtCode) {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      financialData,
      companyName,
      bsnsYear,
      reprtCode
    })
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.message || error.error || 'AI 분석 실패');
  }

  return response.json();
}
