import { ParcelItem } from '../types';
import { formatKoreanPhoneNumber, evaluateItemValidation } from '../utils/validation';

/**
 * Turns a Gemini SDK / network failure into a message a non-technical user can act on
 */
export function describeGeminiError(err: any): { code: string; message: string } {
  const status = err?.status;
  const raw = String(err?.message || '');
  if (!status && /failed to fetch|networkerror|load failed/i.test(raw)) {
    return { code: 'network', message: '인터넷 연결을 확인한 뒤 다시 시도해 주세요.' };
  }
  if (status === 401 || status === 403 || /API key not valid|API_KEY_INVALID|PERMISSION_DENIED/i.test(raw)) {
    return { code: 'invalid_key', message: 'API 키가 올바르지 않습니다. 상단의 API 키 버튼에서 키를 다시 확인해 주세요.' };
  }
  if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(raw)) {
    return { code: 'quota', message: 'Gemini 사용 한도를 초과했습니다. 잠시 후 다시 시도하거나 다른 API 키를 사용해 주세요.' };
  }
  if (status === 500 || status === 503 || /UNAVAILABLE|overloaded/i.test(raw)) {
    return { code: 'server_busy', message: 'Google AI 서버가 혼잡합니다. 잠시 후 다시 시도해 주세요.' };
  }
  if (status === 400) {
    return { code: 'bad_image', message: '사진을 분석할 수 없습니다. 다른 사진(JPG/PNG)으로 다시 시도해 주세요.' };
  }
  return { code: 'other', message: 'AI 사진 분석에 실패했습니다. 잠시 후 다시 시도해 주세요.' };
}

/**
 * Call Gemini API directly from the browser with the user's own key
 * (static hosting, no backend) for high-precision parsing of handwriting or complex tables
 */
export async function runServerGeminiOcr(
  imageBase64: string,
  sourceFileName: string,
  mimeType: string = 'image/jpeg',
  userApiKey?: string
): Promise<ParcelItem[]> {
  const customKey = (userApiKey || (typeof window !== 'undefined' ? localStorage.getItem('user_gemini_api_key') || '' : '')).trim();
  if (!customKey) {
    throw new Error('Gemini API 키가 설정되지 않았습니다. 상단의 API 키 버튼에서 키를 입력해 주세요.');
  }
  // Loaded on demand: the SDK is only needed once a photo is actually analyzed
  const { GoogleGenAI, Type } = await import('@google/genai');
  const ai = new GoogleGenAI({ apiKey: customKey });

  // Auto-detect MIME type from data URL prefix if available
  const mimeMatch = imageBase64.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/);
  const detectedMime = mimeMatch ? mimeMatch[1] : mimeType;
  const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '').trim();

  const promptText = `
당신은 한국 택배 송장, 수기 배송 메모(볼펜/연필 손글씨), 인쇄된 배송 주소록 표를 정밀 분석하는 OCR 및 데이터 추출 전문가입니다.
첨부된 사진을 주의 깊게 분석하여 [보내는 사람(송하인)] 및 [받는 사람(수하인)] 목록을 정확히 추출하여 지정된 JSON 스키마로 반환하세요.

필수 규칙:
1. 사진이 볼펜이나 연필로 직접 쓴 수기 메모(손글씨), 택배 운송장 스티커, 인쇄된 배송 목록 표일 수 있습니다.
2. 예시 패턴 분석:
   - "보내는 사람 : 김개똥", "전화번호 : 010-8812-3041" -> senderName: "김개똥", senderPhone: "010-8812-3041"
   - "받는 사람 : 한수환", "전화번호 : 010-1423-5533", "주소 : 서울시 송파구 위례성대로 68" -> recipientName: "한수환", recipientPhone: "010-1423-5533", recipientAddress: "서울시 송파구 위례성대로 68"
3. 여러 명의 받는 사람(수하인)이 기재된 경우, 각각을 items 배열의 별도 객체로 분리하세요.
4. 보내는 사람이 1번만 적혀있고 받는 사람이 여러 명이라면, 모든 받는 사람 항목에 해당 보내는 사람 정보를 동일하게 매핑하세요. 사진에 보내는 사람의 이름이나 전화번호가 적혀 있지 않으면 추측하거나 지어내지 말고 senderName, senderPhone을 빈 문자열("")로 두세요.
5. 전화번호는 "010-XXXX-XXXX" 또는 "02-XXX-XXXX" 등 하이픈이 포함된 한국 전화번호 표준 규격으로 정제하세요.
6. 주소는 시/도/구/동/로/길 및 번지, 건물명, 동/호수 등 상세주소까지 빠짐없이 하나로 합쳐서 작성하세요.
7. 배송 메모나 비고(예: 부재 시 문 앞 보관, 배송 전 연락 요망 등)가 있다면 notes에 기재하세요. 별도 비고가 없으면 빈 문자열("")을 넣으세요.
8. 손글씨 필기체(흘림체, 자음/모음 연결)를 정확히 읽고 누락 없이 추출하세요.
9. 각 항목마다 box_2d에 그 건이 사진에서 적혀 있는 영역을 [ymin, xmin, ymax, xmax] 형식의 0~1000 정규화 좌표로 넣으세요. 표(엑셀 시트)라면 해당 행 전체를, 메모나 송장이라면 그 건의 이름·전화번호·주소가 모두 들어가는 영역을 잡으세요.
`;

  const schemaConfig = {
    responseMimeType: 'application/json',
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        items: {
          type: Type.ARRAY,
          description: '추출된 배송 및 송장 목록',
          items: {
            type: Type.OBJECT,
            properties: {
              senderName: {
                type: Type.STRING,
                description: '보내는 사람 성명 또는 상호',
              },
              senderPhone: {
                type: Type.STRING,
                description: '보내는 사람 전화번호 (예: 010-XXXX-XXXX)',
              },
              recipientName: {
                type: Type.STRING,
                description: '받는 사람 성명 또는 상호',
              },
              recipientPhone: {
                type: Type.STRING,
                description: '받는 사람 전화번호 (예: 010-XXXX-XXXX)',
              },
              recipientAddress: {
                type: Type.STRING,
                description: '받는 사람 전체 배송지 주소 (상세주소 포함)',
              },
              notes: {
                type: Type.STRING,
                description: '배송 요청사항 또는 비고',
              },
              box_2d: {
                type: Type.ARRAY,
                description: '이 건이 적힌 영역 [ymin, xmin, ymax, xmax] (0~1000 정규화 좌표)',
                items: { type: Type.INTEGER },
              },
            },
            required: ['recipientName', 'recipientPhone', 'recipientAddress', 'box_2d'],
          },
        },
      },
      required: ['items'],
    },
  };

  // Resilient generation: try gemini-3.8-flash first, and fall back to gemini-3.1-flash-lite if busy/spike
  const modelsToTry = ['gemini-3.8-flash', 'gemini-3.1-flash-lite'];
  let lastError: any = null;
  let responseText = '';

  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: {
          parts: [{ inlineData: { data: cleanBase64, mimeType: detectedMime } }, { text: promptText }],
        },
        config: schemaConfig,
      });
      responseText = response.text || '';
      if (responseText) break;
    } catch (err: any) {
      console.warn(`Model ${model} failed, attempting next model...`, err?.message || err);
      lastError = err;
      // A bad key fails the same way on every model
      if ([400, 401, 403].includes(err?.status)) break;
    }
  }

  if (!responseText) {
    const { code, message } = describeGeminiError(lastError);
    throw Object.assign(new Error(message), { code });
  }

  let data: any = { items: [] };
  try {
    data = JSON.parse(responseText);
  } catch {
    data = { items: [] };
  }
  const rawItems = data.items || [];

  return rawItems.map((raw: any, index: number) => {
    let boundingBox = undefined;
    if (Array.isArray(raw.box_2d) && raw.box_2d.length === 4) {
      boundingBox = {
        ymin: Number(raw.box_2d[0]) || 0,
        xmin: Number(raw.box_2d[1]) || 0,
        ymax: Number(raw.box_2d[2]) || 1000,
        xmax: Number(raw.box_2d[3]) || 1000,
      };
    }

    const baseItem = {
      id: `gemini-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
      sourceFileName,
      senderName: (raw.senderName || '').trim(),
      senderPhone: formatKoreanPhoneNumber(raw.senderPhone || ''),
      recipientName: (raw.recipientName || '').trim(),
      recipientPhone: formatKoreanPhoneNumber(raw.recipientPhone || ''),
      recipientAddress: (raw.recipientAddress || '').trim(),
      notes: (raw.notes || '').trim(),
      boundingBox,
      processedAt: new Date().toLocaleString('ko-KR'),
    };

    return {
      ...baseItem,
      validation: evaluateItemValidation(baseItem),
    };
  });
}
