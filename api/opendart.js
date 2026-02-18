export default async function handler(req, res) {
  // CORS 헤더 설정
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const { corp_code, bsns_year, reprt_code } = req.query;

  // 필수 파라미터 검증
  if (!corp_code || !bsns_year || !reprt_code) {
    res.status(400).json({ 
      error: '필수 파라미터가 누락되었습니다.',
      required: ['corp_code', 'bsns_year', 'reprt_code']
    });
    return;
  }

  // API 키 확인
  const apiKey = process.env.OPENDART_API_KEY;
  if (!apiKey) {
    res.status(503).json({ 
      error: 'OpenDart API 키가 설정되지 않았습니다.',
      message: '환경변수 OPENDART_API_KEY를 설정해주세요.'
    });
    return;
  }

  try {
    // OpenDart API 호출
    const url = new URL('https://opendart.fss.or.kr/api/fnlttSinglAcnt.json');
    url.searchParams.append('crtfc_key', apiKey);
    url.searchParams.append('corp_code', corp_code);
    url.searchParams.append('bsns_year', bsns_year);
    url.searchParams.append('reprt_code', reprt_code);

    const response = await fetch(url.toString());
    const data = await response.json();

    // OpenDart API 오류 처리
    if (data.status !== '000') {
      res.status(400).json({
        error: 'OpenDart API 오류',
        status: data.status,
        message: data.message || '알 수 없는 오류가 발생했습니다.'
      });
      return;
    }

    // 성공 응답
    res.status(200).json(data);
  } catch (error) {
    console.error('OpenDart API 호출 오류:', error);
    res.status(500).json({
      error: '서버 오류',
      message: error.message || 'API 호출 중 오류가 발생했습니다.'
    });
  }
}
