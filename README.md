# 재무 데이터 시각화 분석 서비스

누구나 쉽게 이해할 수 있는 재무 데이터 시각화 분석 서비스입니다.

## 주요 기능

1. **회사 검색**: corp.xml 기반으로 회사명을 검색하여 고유번호(corp_code)를 찾습니다.
2. **재무 데이터 시각화**: OpenDart API를 통해 단일회사 주요계정 데이터를 조회하고 Recharts로 시각화합니다.
3. **AI 분석**: Gemini API를 활용하여 재무 정보를 일반인이 이해하기 쉽게 분석해드립니다.

## 기술 스택

- **프레임워크**: React 18 + Vite
- **라우팅**: React Router v6
- **차트**: Recharts
- **배포**: Vercel (Serverless Functions)

## 설치 및 실행

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경변수 설정

`.env.example` 파일을 참고하여 `.env` 파일을 생성하고 API 키를 설정하세요:

```env
OPENDART_API_KEY=your_opendart_api_key
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.0-flash
```

**OpenDart API 키 발급**: https://opendart.fss.or.kr/mng/userApiKeyListView.do

**Gemini API 키 발급**: https://makersuite.google.com/app/apikey

### 3. 회사 데이터 변환 (선택사항)

빌드 시 성능 향상을 위해 XML을 JSON으로 변환할 수 있습니다:

```bash
npm run convert-corp
```

이 명령은 `public/data/corp.xml`을 읽어 `src/data/corpList.json`을 생성합니다.

### 4. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 http://localhost:3000 을 열어 확인하세요.

### 5. 빌드

```bash
npm run build
```

빌드 결과는 `dist` 폴더에 생성됩니다.

## Vercel 배포

### 1. 프로젝트 연결

Vercel 대시보드에서 GitHub 저장소를 연결하거나 Vercel CLI를 사용하세요:

```bash
npm i -g vercel
vercel
```

### 2. 환경변수 설정

Vercel 대시보드의 프로젝트 설정 > Environment Variables에서 다음 변수를 설정하세요:

- `OPENDART_API_KEY`: OpenDart API 키
- `GEMINI_API_KEY`: Gemini API 키
- `GEMINI_MODEL`: (선택) Gemini 모델명 (기본값: gemini-2.0-flash)

### 3. 배포

GitHub에 푸시하면 자동으로 배포되거나, 다음 명령으로 수동 배포할 수 있습니다:

```bash
vercel --prod
```

## 프로젝트 구조

```
finance/
├── api/                      # Vercel Serverless Functions
│   ├── opendart.js          # OpenDart API 프록시
│   └── analyze.js           # Gemini AI 분석 API
├── public/
│   └── data/
│       └── corp.xml         # 회사 목록 데이터
├── src/
│   ├── api/                 # 클라이언트 API 함수
│   ├── components/          # React 컴포넌트
│   │   ├── FinancialCharts.jsx
│   │   └── AIAnalysis.jsx
│   ├── pages/              # 페이지 컴포넌트
│   │   ├── SearchPage.jsx
│   │   └── CompanyDetailPage.jsx
│   └── data/
│       └── corpList.json   # (선택) 변환된 회사 목록
├── scripts/
│   └── corpXmlToJson.js    # XML → JSON 변환 스크립트
└── vercel.json             # Vercel 설정
```

## API 엔드포인트

### GET /api/opendart

OpenDart API 프록시

**쿼리 파라미터:**
- `corp_code` (필수): 회사 고유번호 (8자리)
- `bsns_year` (필수): 사업연도 (4자리)
- `reprt_code` (필수): 보고서 코드
  - `11013`: 1분기 보고서
  - `11012`: 반기 보고서
  - `11014`: 3분기 보고서
  - `11011`: 사업보고서

### POST /api/analyze

Gemini AI 재무 분석

**요청 본문:**
```json
{
  "financialData": [...],
  "companyName": "회사명",
  "bsnsYear": "2024",
  "reprtCode": "11011"
}
```

## 주의사항

- API 키는 절대 클라이언트 코드에 노출하지 마세요. 모든 API 호출은 Serverless Functions를 통해 이루어집니다.
- OpenDart API는 일일 요청 제한이 있을 수 있습니다.
- Gemini API도 사용량 제한이 있으니 주의하세요.
- 실제 데이터만 사용하며 데모 데이터는 사용하지 않습니다.

## 라이선스

MIT
