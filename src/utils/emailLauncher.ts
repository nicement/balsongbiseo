import { ParcelItem, EmailDispatchConfig } from '../types';

/**
 * Generates an email subject line tailored for logistics/courier dispatch
 * Format: [{발송처}] 택배 발송 요청 (총 {N}건)
 */
export function generateEmailSubject(config: EmailDispatchConfig, itemsCount: number): string {
  const store = config.senderStoreName.trim() || '발송처';
  return `[${store}] 택배 발송 요청 (총 ${itemsCount}건)`;
}

/**
 * Generates email body text including file password and courier request instructions
 * 1. "안녕하세요. {발송처} 입니다."
 * 2. "금일 집하" 문구 제거 후 기존 배송 요청 내용 유지
 */
export function generateEmailBody(
  config: EmailDispatchConfig,
  items: ParcelItem[],
  fileName: string
): string {
  const store = config.senderStoreName.trim() || '발송처';
  const itemsCount = items.length;
  // If user has a sender phone in the items, or fallback
  const firstSenderPhone = items.find((i) => i.senderPhone)?.senderPhone || '-';

  const passwordSection = config.enablePasswordProtection && config.password
    ? `🔒 첨부파일 보안 암호: ${config.password}\n   (엑셀 파일 편집 및 열람 보호가 설정되어 있습니다.)`
    : `🔒 파일 암호: 보안 암호 미설정`;

  const customNotesSection = config.customNotes
    ? `\n[추가 요청사항]\n${config.customNotes}\n`
    : '';

  return `안녕하세요. ${store} 입니다.

배송을 요청드리는 배송 목록을 엑셀 파일로 작성하여 송부드립니다.
내용 확인 후 안전한 배송 처리 부탁드립니다.

==================================================
1. 발송 요약
==================================================
- 요청 건수: 총 ${itemsCount}건
- 발송처(상호): ${store}
- 발송인 연락처: ${firstSenderPhone}
- 첨부 파일명: ${fileName}
${passwordSection}

==================================================
2. 요청 및 당부사항
==================================================
- 첨부된 엑셀 파일의 [수하인 주소] 및 [배송 요청사항/비고]를 확인하시어 분류 바랍니다.
- 송장 출력 후 운송장 번호(송장번호) 리스트를 본 메일로 회신해 주시면 감사하겠습니다.
- 파손 주의 물품이 포함되어 있을 수 있으니 상하차 시 유의 부탁드립니다.
${customNotesSection}
감사합니다.
${store} 드림.`;
}

/**
 * Generates web compose URLs
 */
export function getEmailLaunchLinks(to: string, subject: string, body: string, cc?: string) {
  const encTo = encodeURIComponent(to.trim());
  const encSubject = encodeURIComponent(subject.trim());
  const encBody = encodeURIComponent(body);
  const encCc = cc ? encodeURIComponent(cc.trim()) : '';

  // Gmail Web Compose
  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encTo}&su=${encSubject}&body=${encBody}${encCc ? `&cc=${encCc}` : ''}`;

  // Naver Mail Web Compose
  const naverUrl = `https://mail.naver.com/v2/new?to=${encTo}&subject=${encSubject}&body=${encBody}`;

  // Daum/Hanmail Web Compose
  const daumUrl = `https://mail.daum.net/`;

  // Universal mailto: protocol (Apple Mail, Outlook, Thunderbird, etc.)
  const mailtoUrl = `mailto:${encTo}?subject=${encSubject}&body=${encBody}${encCc ? `&cc=${encCc}` : ''}`;

  return {
    gmailUrl,
    naverUrl,
    daumUrl,
    mailtoUrl,
  };
}

/**
 * Attempts to invoke the Web Share API with a real File attachment
 */
export async function tryWebShareFile(file: File, title: string, text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.canShare && navigator.share) {
    try {
      const shareData = {
        title,
        text,
        files: [file],
      };
      if (navigator.canShare(shareData)) {
        await navigator.share(shareData);
        return true;
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.warn('Web Share failed, fallback to download:', err);
      }
    }
  }
  return false;
}
