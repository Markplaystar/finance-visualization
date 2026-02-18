import express from 'express';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json({ limit: '2mb' }));

app.get('/health', (_req, res) => {
  res.status(200).json({ ok: true });
});

app.get('/api/opendart', async (req, res) => {
  const { corp_code, bsns_year, reprt_code } = req.query ?? {};

  if (!corp_code || !bsns_year || !reprt_code) {
    res.status(400).json({
      error: '필수 파라미터가 누락되었습니다.',
      required: ['corp_code', 'bsns_year', 'reprt_code'],
    });
    return;
  }

  const apiKey = process.env.OPENDART_API_KEY;
  if (!apiKey) {
    res.status(503).json({
      error: 'OpenDart API 키가 설정되지 않았습니다.',
      message: '환경변수 OPENDART_API_KEY를 설정해주세요.',
    });
    return;
  }

  try {
    const url = new URL('https://opendart.fss.or.kr/api/fnlttSinglAcnt.json');
    url.searchParams.append('crtfc_key', apiKey);
    url.searchParams.append('corp_code', String(corp_code));
    url.searchParams.append('bsns_year', String(bsns_year));
    url.searchParams.append('reprt_code', String(reprt_code));

    const response = await fetch(url.toString());
    const data = await response.json();

    if (data.status !== '000') {
      res.status(400).json({
        error: 'OpenDart API 오류',
        status: data.status,
        message: data.message || '알 수 없는 오류가 발생했습니다.',
      });
      return;
    }

    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({
      error: '서버 오류',
      message: error?.message || 'API 호출 중 오류가 발생했습니다.',
    });
  }
});

app.post('/api/analyze', async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(503).json({
      error: 'Gemini API 키가 설정되지 않았습니다.',
      message: '환경변수 GEMINI_API_KEY를 설정해주세요.',
    });
    return;
  }

  const { financialData, companyName, bsnsYear, reprtCode } = req.body ?? {};

  if (!financialData || !companyName) {
    res.status(400).json({
      error: '필수 데이터가 누락되었습니다.',
      required: ['financialData', 'companyName'],
    });
    return;
  }

  const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
  const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  const reprtCodeMap = {
    '11013': '1분기 보고서',
    '11012': '반기 보고서',
    '11014': '3분기 보고서',
    '11011': '사업보고서',
  };
  const reprtText = reprtCodeMap[String(reprtCode)] || '보고서';

  const bsData = Array.isArray(financialData)
    ? financialData.filter((item) => item?.sj_div === 'BS')
    : [];
  const isData = Array.isArray(financialData)
    ? financialData.filter((item) => item?.sj_div === 'IS')
    : [];

  const prompt = `다음은 ${companyName}의 ${bsnsYear}년 ${reprtText} 주요 재무 계정 데이터입니다.

재무상태표(BS) 주요 항목:
${bsData
  .slice(0, 20)
  .map(
    (item) =>
      `- ${item.account_nm}: 당기 ${item.thstrm_amount || 'N/A'}, 전기 ${item.frmtrm_amount || 'N/A'}`,
  )
  .join('\n')}

손익계산서(IS) 주요 항목:
${isData
  .slice(0, 20)
  .map(
    (item) =>
      `- ${item.account_nm}: 당기 ${item.thstrm_amount || 'N/A'}, 전기 ${item.frmtrm_amount || 'N/A'}`,
  )
  .join('\n')}

위 재무 데이터를 일반인이 쉽게 이해할 수 있도록 다음 형식으로 분석해주세요:

1. **재무 요약**: 전체적인 재무 상태를 간단히 요약
2. **주요 지표 분석**: 자산, 부채, 자본, 매출, 이익 등 주요 지표의 변화와 의미
3. **건강도 평가**: 재무 건전성을 평가하고 개선점이나 우려사항이 있다면 언급
4. **투자 관점**: 일반 투자자가 알아야 할 핵심 포인트

한국어로 작성하고, 전문 용어는 쉬운 말로 풀어서 설명해주세요.`;

  try {
    const response = await fetch(`${geminiUrl}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData?.error?.message || `Gemini API 오류: ${response.status}`,
      );
    }

    const result = await response.json();
    const text =
      result?.candidates?.[0]?.content?.parts?.[0]?.text ||
      '분석 결과를 생성할 수 없습니다.';

    res.status(200).json({ analysis: text, model });
  } catch (error) {
    res.status(500).json({
      error: 'AI 분석 오류',
      message: error?.message || 'AI 분석 중 오류가 발생했습니다.',
    });
  }
});

const port = Number(process.env.API_PORT || 3002);
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`[api] listening on http://localhost:${port}`);
});

