import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const xmlPath = path.join(__dirname, '../public/data/corp.xml');
const jsonPathSrc = path.join(__dirname, '../src/data/corpList.json');
const jsonPathPublic = path.join(__dirname, '../public/data/corpList.json');

try {
  const xmlContent = fs.readFileSync(xmlPath, 'utf-8');
  
  // XML 파싱 (간단한 정규식 기반 파싱)
  const listMatches = xmlContent.matchAll(/<list>([\s\S]*?)<\/list>/g);
  const corpList = [];
  
  for (const match of listMatches) {
    const listContent = match[1];
    const corpCode = listContent.match(/<corp_code>(.*?)<\/corp_code>/)?.[1]?.trim();
    const corpName = listContent.match(/<corp_name>(.*?)<\/corp_name>/)?.[1]?.trim();
    const corpEngName = listContent.match(/<corp_eng_name>(.*?)<\/corp_eng_name>/)?.[1]?.trim() || '';
    const stockCode = listContent.match(/<stock_code>(.*?)<\/stock_code>/)?.[1]?.trim() || '';
    const modifyDate = listContent.match(/<modify_date>(.*?)<\/modify_date>/)?.[1]?.trim() || '';
    
    if (corpCode && corpName) {
      corpList.push({
        corp_code: corpCode,
        corp_name: corpName,
        corp_eng_name: corpEngName,
        stock_code: stockCode,
        modify_date: modifyDate
      });
    }
  }
  
  // JSON 파일로 저장 (src와 public 모두에 저장)
  fs.writeFileSync(jsonPathSrc, JSON.stringify(corpList, null, 2), 'utf-8');
  fs.writeFileSync(jsonPathPublic, JSON.stringify(corpList, null, 2), 'utf-8');
  console.log(`✅ 변환 완료: ${corpList.length}개 회사 데이터를 저장했습니다.`);
  console.log(`   - ${jsonPathSrc}`);
  console.log(`   - ${jsonPathPublic}`);
} catch (error) {
  console.error('❌ 오류 발생:', error.message);
  process.exit(1);
}
