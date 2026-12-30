import { ParcelItem, ValidationItemResult } from '../types';

/**
 * Standardize and clean Korean phone numbers
 */
export function formatKoreanPhoneNumber(input: string): string {
  if (!input) return '';
  const digits = input.replace(/\D/g, '');

  if (digits.length === 0) return input.trim();

  // 02 (Seoul) area code
  if (digits.startsWith('02')) {
    if (digits.length === 9) {
      return `${digits.slice(0, 2)}-${digits.slice(2, 5)}-${digits.slice(5)}`;
    }
    if (digits.length === 10) {
      return `${digits.slice(0, 2)}-${digits.slice(2, 6)}-${digits.slice(6)}`;
    }
  }

  // 1588, 1544, 1577 representational numbers
  if (digits.length === 8 && /^(15|16|18)\d{2}/.test(digits)) {
    return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  }

  // Standard mobile (010, 011, etc.) or 3-digit regional codes (031, 051, 070, etc.)
  if (digits.length === 11) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  }

  // Fallback if unusual digit length
  return input.trim();
}

/**
 * Validate phone number quality
 */
export function validatePhoneNumber(phone: string): { isValid: boolean; message?: string } {
  if (!phone || phone.trim() === '') {
    return { isValid: false, message: '연락처가 비어있습니다.' };
  }

  const digits = phone.replace(/\D/g, '');
  if (digits.length < 8) {
    return { isValid: false, message: `전화번호 자릿수 부족 (${digits.length}자리)` };
  }
  if (digits.length > 12) {
    return { isValid: false, message: `전화번호 자릿수 초과 (${digits.length}자리)` };
  }

  if (!digits.startsWith('0') && !/^(15|16|18)/.test(digits)) {
    return { isValid: false, message: '지역번호 또는 010으로 시작하지 않습니다.' };
  }

  return { isValid: true };
}

/**
 * Validate recipient name
 */
export function validateName(name: string): { isValid: boolean; message?: string } {
  if (!name || name.trim() === '') {
    return { isValid: false, message: '이름이 비어있습니다.' };
  }
  const clean = name.trim();
  if (clean.length < 2) {
    return { isValid: false, message: '이름이 1글자로 너무 짧습니다.' };
  }
  if (/[\d~!@#$%^&*()_+={}\[\]:;"'<>,.?/\\|]/.test(clean)) {
    return { isValid: false, message: '이름에 숫자 또는 특수문자가 포함됨' };
  }
  return { isValid: true };
}

/**
 * Validate address
 */
export function validateAddress(address: string): { isValid: boolean; warning?: string } {
  if (!address || address.trim() === '') {
    return { isValid: false, warning: '주소가 비어있습니다.' };
  }

  const clean = address.trim();
  if (clean.length < 5) {
    return { isValid: false, warning: '주소 길이가 너무 짧습니다.' };
  }

  const hasRegion = /(서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충북|충남|전북|전남|경북|경남|제주|시|군|구|읍|면|동|로|길)/.test(clean);
  if (!hasRegion) {
    return { isValid: true, warning: '시/도/구/로/길 행정구역 명칭이 누락되었을 수 있습니다.' };
  }

  // Check detail address presence (numbers, building, dong/ho)
  const hasDetailNumbers = /\d+/.test(clean);
  if (!hasDetailNumbers) {
    return { isValid: true, warning: '번지나 동/호수 등 상세주소 번호가 누락되었을 수 있습니다.' };
  }

  return { isValid: true };
}

/**
 * Validates a single item and detects errors/warnings
 */
export function evaluateItemValidation(item: Omit<ParcelItem, 'validation'>): ValidationItemResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Recipient checks
  const rNameVal = validateName(item.recipientName);
  if (!rNameVal.isValid && rNameVal.message) {
    errors.push(`[수령인] ${rNameVal.message}`);
  }

  const rPhoneVal = validatePhoneNumber(item.recipientPhone);
  if (!rPhoneVal.isValid && rPhoneVal.message) {
    errors.push(`[수령인 연락처] ${rPhoneVal.message}`);
  }

  const addrVal = validateAddress(item.recipientAddress);
  if (!addrVal.isValid && addrVal.warning) {
    errors.push(`[배송지] ${addrVal.warning}`);
  } else if (addrVal.warning) {
    warnings.push(`[배송지] ${addrVal.warning}`);
  }

  // Sender checks (warnings rather than blocking errors)
  if (!item.senderName || item.senderName.trim() === '') {
    warnings.push('[발송인] 보내는 분 이름이 없습니다.');
  }
  if (!item.senderPhone || item.senderPhone.trim() === '') {
    warnings.push('[발송인] 보내는 분 연락처가 없습니다.');
  } else {
    const sPhoneVal = validatePhoneNumber(item.senderPhone);
    if (!sPhoneVal.isValid && sPhoneVal.message) {
      warnings.push(`[발송인 연락처] ${sPhoneVal.message}`);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Check all items in the list for duplicates and re-evaluate validations
 */
export function validateAndDetectDuplicates(items: ParcelItem[]): ParcelItem[] {
  // Map of recipient phone -> ids
  const phoneMap = new Map<string, string[]>();
  const addressMap = new Map<string, string[]>();

  items.forEach((item) => {
    const cleanPhone = item.recipientPhone.replace(/\D/g, '');
    if (cleanPhone.length >= 8) {
      const list = phoneMap.get(cleanPhone) || [];
      list.push(item.id);
      phoneMap.set(cleanPhone, list);
    }

    const cleanAddr = item.recipientAddress.replace(/\s+/g, '');
    if (cleanAddr.length >= 8) {
      const list = addressMap.get(cleanAddr) || [];
      list.push(item.id);
      addressMap.set(cleanAddr, list);
    }
  });

  return items.map((item) => {
    const val = evaluateItemValidation(item);
    const cleanPhone = item.recipientPhone.replace(/\D/g, '');
    const cleanAddr = item.recipientAddress.replace(/\s+/g, '');

    const phoneDuplicates = phoneMap.get(cleanPhone)?.length || 0;
    const addrDuplicates = addressMap.get(cleanAddr)?.length || 0;

    const isDuplicate = phoneDuplicates > 1 || addrDuplicates > 1;
    if (isDuplicate) {
      val.isDuplicate = true;
      if (phoneDuplicates > 1) {
        val.warnings.push('동일한 수령인 연락처가 중복 등록되었습니다.');
      } else {
        val.warnings.push('동일한 배송지 주소가 중복 등록되었습니다.');
      }
    }

    return {
      ...item,
      validation: val,
    };
  });
}
