/**
 * OpenDart API 클라이언트 함수
 */
export async function fetchFinancialData(corpCode, bsnsYear, reprtCode) {
  const params = new URLSearchParams({
    corp_code: corpCode,
    bsns_year: bsnsYear,
    reprt_code: reprtCode
  });

  const response = await fetch(`/api/opendart?${params.toString()}`);
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.message || error.error || 'API 호출 실패');
  }

  return response.json();
}
