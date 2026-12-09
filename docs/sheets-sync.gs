/**
 * MOMOS 트라이앵귤레이션 — 구글 시트 팀 저장 (서버 저장소가 없거나 안 될 때 쓰는 대안)
 *
 * 설치 (한 번만):
 *  1) 새 구글 시트를 만든다 → 확장 프로그램 → Apps Script
 *  2) 이 파일 내용을 통째로 붙여 넣고 저장
 *  3) 프로젝트 설정(톱니) → 스크립트 속성 → SECRET 추가 (아무도 못 맞출 긴 문자열)
 *  4) 배포 → 새 배포 → 유형 '웹 앱' → 실행: 나, 액세스: 모든 사용자 → 배포 → 웹 앱 URL 복사
 *  5) Vercel 환경변수: SHEETS_WEBAPP_URL = 웹 앱 URL, SHEETS_SECRET = 3)의 값
 *
 * 시트 구성:
 *  - '기기' 탭: 기기마다 한 줄 (앱이 읽고 쓰는 원본, 손대지 않기)
 *  - '기록' 탭: 세션 하나에 한 줄, 사람이 보는 표 (저장할 때마다 새로 씀)
 */
const CHUNK = 45000; // 셀 하나 5만 자 제한 → 나눠 담는다

function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents);
    const secret = PropertiesService.getScriptProperties().getProperty('SECRET');
    if (!secret || req.secret !== secret) return out({ ok: false, error: 'unauthorized' });
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      if (req.op === 'list') return out({ ok: true, docs: listDocs() });
      if (req.op === 'put') {
        putDoc(String(req.device), String(req.doc));
        writeTable(req.table || []);
        return out({ ok: true });
      }
      return out({ ok: false, error: 'unknown op' });
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

function sheet(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(name) || ss.insertSheet(name);
}

function listDocs() {
  const sh = sheet('기기');
  const rows = sh.getLastRow() ? sh.getRange(1, 1, sh.getLastRow(), sh.getLastColumn()).getValues() : [];
  return rows.filter((r) => r[0]).map((r) => r.slice(2).map(String).join(''));
}

function putDoc(device, doc) {
  const sh = sheet('기기');
  const parts = [];
  for (let i = 0; i < doc.length; i += CHUNK) parts.push(doc.slice(i, i + CHUNK));
  const row = [device, new Date()].concat(parts);
  const last = sh.getLastRow();
  const ids = last ? sh.getRange(1, 1, last, 1).getValues().map((r) => r[0]) : [];
  let at = ids.indexOf(device) + 1;
  if (!at) at = last + 1;
  sh.getRange(at, 1, 1, Math.max(sh.getLastColumn(), row.length)).clearContent();
  // 글자 그대로 (숫자 · 날짜로 바뀌지 않게)
  sh.getRange(at, 3, 1, parts.length).setNumberFormat('@');
  sh.getRange(at, 1, 1, row.length).setValues([row]);
}

function writeTable(rows) {
  const sh = sheet('기록');
  sh.clearContents();
  const head = ['날짜', '이름', '세트', '상태', '정답', '채점', '시간', '문제 원두', '복기 노트'];
  sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
  if (rows.length) sh.getRange(2, 1, rows.length, head.length).setValues(rows);
  sh.setFrozenRows(1);
}

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
