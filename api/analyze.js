export default async function handler(req, res) {
  // CORS 헤더 설정
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  // API 키 확인
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(503).json({ 
      error: 'Gemini API 키가 설정되지 않았습니다.',
      message: '환경변수 GEMINI_API_KEY를 설정해주세요.'
    });
    return;
  }

  const { financialData, companyName, bsnsYear, reprtCode } = req.body;

  if (!financialData || !companyName) {
    res.status(400).json({ 
      error: '필수 데이터가 누락되었습니다.',
      required: ['financialData', 'companyName']
    });
    return;
  }

  const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
  const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  try {
    // 보고서 코드를 읽기 쉬운 텍스트로 변환
    const reprtCodeMap = {
      '11013': '1분기 보고서',
      '11012': '반기 보고서',
      '11014': '3분기 보고서',
      '11011': '사업보고서'
    };
    const reprtText = reprtCodeMap[reprtCode] || '보고서';

    // 주요 재무 지표 추출
    const bsData = financialData.filter(item => item.sj_div === 'BS');
    const isData = financialData.filter(item => item.sj_div === 'IS');

    // 프롬프트 구성
    const prompt = `다음은 ${companyName}의 ${bsnsYear}년 ${reprtText} 주요 재무 계정 데이터입니다.

재무상태표(BS) 주요 항목:
${bsData.slice(0, 20).map(item => `- ${item.account_nm}: 당기 ${item.thstrm_amount || 'N/A'}, 전기 ${item.frmtrm_amount || 'N/A'}`).join('\n')}

손익계산서(IS) 주요 항목:
${isData.slice(0, 20).map(item => `- ${item.account_nm}: 당기 ${item.thstrm_amount || 'N/A'}, 전기 ${item.frmtrm_amount || 'N/A'}`).join('\n')}

위 재무 데이터를 일반인이 쉽게 이해할 수 있도록 다음 형식으로 분석해주세요:

1. **재무 요약**: 전체적인 재무 상태를 간단히 요약
2. **주요 지표 분석**: 자산, 부채, 자본, 매출, 이익 등 주요 지표의 변화와 의미
3. **건강도 평가**: 재무 건전성을 평가하고 개선점이나 우려사항이 있다면 언급
4. **투자 관점**: 일반 투자자가 알아야 할 핵심 포인트

한국어로 작성하고, 전문 용어는 쉬운 말로 풀어서 설명해주세요.`;

    const response = await fetch(`${geminiUrl}?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }]
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `Gemini API 오류: ${response.status}`);
    }

    const result = await response.json();
    
    // Gemini 응답에서 텍스트 추출
    const text = result.candidates?.[0]?.content?.parts?.[0]?.text || '분석 결과를 생성할 수 없습니다.';

    res.status(200).json({
      analysis: text,
      model: model
    });
  } catch (error) {
    console.error('Gemini API 호출 오류:', error);
    res.status(500).json({
      error: 'AI 분석 오류',
      message: error.message || 'AI 분석 중 오류가 발생했습니다.'
    });
  }
}
