// Vercel Serverless Function — 문의 폼 → 이메일 전송
// 사용 서비스: Resend (https://resend.com) — 무료 월 3,000건

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '5mb'
    }
  }
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.CONTACT_TO_EMAIL || 'nasms88@naver.com';

  if (!apiKey) {
    return res.status(500).json({
      ok: false,
      error: 'RESEND_API_KEY 환경변수가 설정되지 않았습니다.'
    });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }

  const {
    name = '', contact = '', type = '', message = '',
    budget = '', timeline = '', source = '', website = '',
    attachment = null,
    // 정부지원사업 문의 전용 (선택 항목 · 없으면 메일에 표시하지 않음)
    govProgram = '', govStage = '', govDeadline = '', govDevType = '', govDocs = ''
  } = body || {};

  // 스팸 봇 방지 (사람에게는 보이지 않는 필드가 채워져 있으면 조용히 무시)
  if (website && String(website).trim()) {
    return res.status(200).json({ ok: true });
  }

  if (!String(name).trim() || !String(contact).trim() || !String(message).trim()) {
    return res.status(400).json({ ok: false, error: '필수 항목이 비어 있습니다.' });
  }

  // 입력값 서버 검증: 문자열 길이 제한과 정부지원사업 선택 항목의 허용값
  const LIMITS = { name: 100, contact: 100, type: 50, message: 5000, budget: 50, timeline: 50, source: 50,
    govProgram: 120, govStage: 20, govDeadline: 20, govDevType: 100, govDocs: 200 };
  const fields = { name, contact, type, message, budget, timeline, source, govProgram, govStage, govDeadline, govDevType, govDocs };
  for (const [k, v] of Object.entries(fields)) {
    if (typeof v !== 'string' || v.length > LIMITS[k]) {
      return res.status(400).json({ ok: false, error: '입력값이 올바르지 않습니다.' });
    }
  }
  const STAGES = ['', '신청 준비', '선정 완료', '협약 진행', '후속 개발', '기타'];
  const DEV_TYPES = ['MVP', '웹', '앱', 'AI', '플랫폼', '기타'];
  const DOCS = ['견적서', '계약서', '세금계산서', '거래명세서', '검수 확인 자료', '소스코드 · 산출물', '중간점검 시연 자료', '기타'];
  const inList = (csv, list) => !csv || csv.split(', ').every((x) => list.includes(x));
  if (!STAGES.includes(govStage) || !inList(govDevType, DEV_TYPES) || !inList(govDocs, DOCS)
      || (govDeadline && govDeadline !== '미정' && !/^\d{4}-\d{2}-\d{2}$/.test(govDeadline))) {
    return res.status(400).json({ ok: false, error: '입력값이 올바르지 않습니다.' });
  }

  // 첨부파일 서버 측 검증: 실제 내용 크기와 허용 확장자 확인 (브라우저 검사만으로는 우회 가능)
  if (attachment) {
    const ALLOWED_EXT = ['pdf', 'doc', 'docx', 'hwp', 'hwpx', 'txt', 'xls', 'xlsx', 'ppt', 'pptx', 'png', 'jpg', 'jpeg', 'zip'];
    const filename = String(attachment.filename || '');
    const ext = filename.includes('.') ? filename.split('.').pop().toLowerCase() : '';
    const content = String(attachment.content || '');
    const realSize = Math.floor(content.length * 3 / 4);
    if (!filename || !content || !ALLOWED_EXT.includes(ext)) {
      return res.status(400).json({ ok: false, error: '허용되지 않는 첨부파일 형식입니다.' });
    }
    if (realSize > 3 * 1024 * 1024 || Number(attachment.size) > 3 * 1024 * 1024) {
      return res.status(400).json({ ok: false, error: '첨부파일은 3MB 이하여야 합니다.' });
    }
    attachment.size = realSize;
  }

  const escape = (s) => String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const row = (label, value) => `
        <tr><td style="padding:8px 12px;background:#F6EFE3;font-weight:bold;">${label}</td>
            <td style="padding:8px 12px;border-bottom:1px solid #E5E1D8;">${escape(value)}</td></tr>`;
  const govRows = [
    ['지원사업명', govProgram], ['진행 단계', govStage], ['협약 종료 · 납품일', govDeadline],
    ['개발 유형', govDevType], ['필요 증빙 · 산출물', govDocs]
  ].filter(([, v]) => String(v || '').trim()).map(([l, v]) => row(l, v)).join('');

  const subject = `[한지 홈페이지 문의] ${name} (${type || '유형 미선택'}${budget ? ' · ' + budget : ''})`;

  const html = `
    <div style="font-family:'Apple SD Gothic Neo','맑은 고딕',sans-serif;line-height:1.7;color:#1F2A37;">
      <h2 style="color:#2E7D6B;border-bottom:2px solid #2E7D6B;padding-bottom:8px;">새로운 문의가 도착했습니다</h2>
      <table style="width:100%;border-collapse:collapse;margin-top:20px;">
        <tr><td style="padding:8px 12px;background:#F4F1EB;width:140px;font-weight:bold;">이름 / 회사명</td>
            <td style="padding:8px 12px;border-bottom:1px solid #E5E1D8;">${escape(name)}</td></tr>
        <tr><td style="padding:8px 12px;background:#F4F1EB;font-weight:bold;">연락처</td>
            <td style="padding:8px 12px;border-bottom:1px solid #E5E1D8;">${escape(contact)}</td></tr>
        <tr><td style="padding:8px 12px;background:#F4F1EB;font-weight:bold;">서비스 유형</td>
            <td style="padding:8px 12px;border-bottom:1px solid #E5E1D8;">${escape(type || '미선택')}</td></tr>
        <tr><td style="padding:8px 12px;background:#F4F1EB;font-weight:bold;">예상 예산</td>
            <td style="padding:8px 12px;border-bottom:1px solid #E5E1D8;">${escape(budget || '상담 후 결정')}</td></tr>
        <tr><td style="padding:8px 12px;background:#F4F1EB;font-weight:bold;">희망 일정</td>
            <td style="padding:8px 12px;border-bottom:1px solid #E5E1D8;">${escape(timeline || '미정')}</td></tr>
        <tr><td style="padding:8px 12px;background:#F4F1EB;font-weight:bold;">유입 버튼</td>
            <td style="padding:8px 12px;border-bottom:1px solid #E5E1D8;color:#8C97A3;">${escape(source || '-')}</td></tr>${govRows}
      </table>
      <h3 style="margin-top:24px;color:#2E7D6B;">프로젝트 내용</h3>
      <div style="background:#FBFAF7;padding:16px;border-left:3px solid #2E7D6B;white-space:pre-wrap;">
${escape(message)}
      </div>
      ${attachment && attachment.filename ? `
      <div style="margin-top:20px;padding:14px 16px;background:#E8F2EE;border-radius:6px;font-size:14px;">
        📎 <strong>첨부파일:</strong> ${escape(attachment.filename)}
        <span style="color:#4B5A6B;font-size:12px;margin-left:6px;">(${(attachment.size/1024).toFixed(0)}KB)</span>
      </div>
      ` : ''}
      <p style="margin-top:24px;font-size:12px;color:#8C97A3;">
        본 메일은 hanjilabs.co.kr 문의 폼에서 자동 발송되었습니다.
      </p>
    </div>
  `;

  const emailPayload = {
    from: '주식회사 한지 <noreply@hanjilabs.co.kr>',
    to: [toEmail],
    reply_to: contact.includes('@') ? contact : undefined,
    subject,
    html
  };

  if (attachment && attachment.filename && attachment.content) {
    emailPayload.attachments = [{
      filename: attachment.filename,
      content: attachment.content
    }];
  }

  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(emailPayload)
    });

    if (!resp.ok) {
      const errText = await resp.text();
      return res.status(502).json({ ok: false, error: 'Resend 전송 실패', detail: errText });
    }

    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(500).json({ ok: false, error: String(e) });
  }
}
