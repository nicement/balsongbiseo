/**
 * Generates sample test image files programmatically on canvas
 * so users can test immediately without searching for pictures.
 * All phone numbers use fictional/unassigned '019' prefix to protect privacy.
 */

export interface SamplePresetItem {
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  notes: string;
  senderName?: string;
  senderPhone?: string;
  boundingBox?: { ymin: number; xmin: number; ymax: number; xmax: number };
}

export interface SamplePreset {
  id: string;
  title: string;
  badge: string;
  description: string;
  createFile: () => Promise<File>;
  defaultItems?: SamplePresetItem[];
}

export function createHandwrittenSample(): Promise<File> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 1400;
    const ctx = canvas.getContext('2d')!;

    // Yellow lined paper background
    ctx.fillStyle = '#FEFCE8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Red left margin line
    ctx.strokeStyle = '#FCA5A5';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(180, 0);
    ctx.lineTo(180, canvas.height);
    ctx.stroke();

    // Blue horizontal ruled lines
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.5;
    for (let y = 140; y < canvas.height; y += 75) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Title / Header
    ctx.fillStyle = '#1E293B';
    ctx.font = 'bold 38px "Malgun Gothic", sans-serif';
    ctx.fillText('오늘 보낼 택배 명단 (수기 메모)', 210, 100);

    // Handwritten-style text
    ctx.font = '28px "Malgun Gothic", sans-serif';
    ctx.fillStyle = '#0F172A';

    const lines = [
      '★ 보내는사람 : 나주 배 판매장 019-3321-9988',
      '',
      '1. 김민수 / 019-8821-4567',
      '   서울시 강남구 논현로 124길 18 302호 (문 앞 보관)',
      '',
      '2. 이지은 / 019-9943-1289',
      '   부산광역시 해운대구 마린시티2로 33 105동 1201호',
      '   (부재 시 경비실에 맡겨주세요)',
      '',
      '3. 박찬호 / 019-2231-7711',
      '   경기도 성남시 분당구 판교역로 146번길 20 5층 연구실',
      '',
      '4. 최수현 / 019-5544-3322',
      '   대구광역시 수성구 달구벌대로 2450 102호 (직접 수령 요망)',
      '',
      '5. 정우성 / 019-7766-8899',
      '   인천광역시 연수구 송도과학로 32 테크노파크 IT센터 12층',
    ];

    let currentY = 190;
    lines.forEach((line) => {
      ctx.save();
      ctx.translate(210, currentY);
      ctx.rotate(-0.005);
      ctx.fillText(line, 0, 0);
      ctx.restore();
      currentY += 55;
    });

    canvas.toBlob((blob) => {
      const file = new File([blob!], '수기_택배메모_샘플.png', { type: 'image/png' });
      resolve(file);
    }, 'image/png');
  });
}

export function createPrintedTableSample(): Promise<File> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1400;
    canvas.height = 1100;
    const ctx = canvas.getContext('2d')!;

    // Clean white printed paper
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Header Title
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 36px "Malgun Gothic", sans-serif';
    ctx.fillText('물류 배송 출고 의뢰서 (인쇄 표)', 80, 80);

    ctx.font = '20px "Malgun Gothic", sans-serif';
    ctx.fillStyle = '#64748B';
    ctx.fillText('발송처: 나주배판매장 | 발송일: 2026.09.28 | 송하인: 나주배판매장 (019-8820-9900)', 80, 125);

    // Table drawing
    const startX = 80;
    const startY = 160;
    const colWidths = [70, 160, 200, 480, 330];
    const rowHeight = 65;

    const headers = ['No.', '수하인 성명', '수하인 연락처', '배송지 주소', '배송 비고'];

    // Header background
    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(startX, startY, 1240, rowHeight);

    // Header text
    ctx.fillStyle = '#1E293B';
    ctx.font = 'bold 22px "Malgun Gothic", sans-serif';
    let currentX = startX;
    headers.forEach((h, i) => {
      ctx.fillText(h, currentX + 15, startY + 42);
      currentX += colWidths[i];
    });

    // Rows with fictional 019 numbers
    const data = [
      ['1', '강다혜', '019-3342-9901', '서울특별시 마포구 월드컵북로 400 7층', '신선 과일 / 파손주의'],
      ['2', '윤서준', '019-4491-0023', '경기도 수원시 영통구 광교중앙로 170 203동 502호', '문 앞 보관 (벨 X)'],
      ['3', '한예슬', '019-7712-3849', '대전광역시 유성구 대학로 291 카이스트 기숙사', '부재시 경비실 보관'],
      ['4', '송태섭', '019-8812-7744', '광주광역시 북구 용봉로 77 전남대학교 공대 1호관', '배송 전 문자 필수'],
      ['5', '배수지', '019-6623-1188', '세종특별자치시 나성로 96 어반아트리움 3층', '상가 출입문 안쪽'],
    ];

    data.forEach((row, rowIdx) => {
      const y = startY + (rowIdx + 1) * rowHeight;
      if (rowIdx % 2 === 1) {
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(startX, y, 1240, rowHeight);
      }

      ctx.fillStyle = '#334155';
      ctx.font = '20px "Malgun Gothic", sans-serif';
      let x = startX;
      row.forEach((cell, colIdx) => {
        ctx.fillText(cell, x + 15, y + 40);
        x += colWidths[colIdx];
      });

      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(startX, y + rowHeight);
      ctx.lineTo(startX + 1240, y + rowHeight);
      ctx.stroke();
    });

    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.strokeRect(startX, startY, 1240, (data.length + 1) * rowHeight);

    canvas.toBlob((blob) => {
      const file = new File([blob!], '인쇄표_배송의뢰서_샘플.png', { type: 'image/png' });
      resolve(file);
    }, 'image/png');
  });
}

export function createWaybillStickerSample(): Promise<File> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1000;
    canvas.height = 1200;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#FAFAF9';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 3;
    ctx.strokeRect(40, 40, 920, 1120);

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(40, 40, 920, 80);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 32px "Malgun Gothic", sans-serif';
    ctx.fillText('CJ 대한통운 택배 운송장', 70, 95);

    ctx.fillStyle = '#000000';
    for (let x = 60; x < 650; x += Math.floor(Math.random() * 8) + 4) {
      ctx.fillRect(x, 150, Math.random() > 0.5 ? 4 : 2, 70);
    }
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('운송장번호: 6821-4920-1124', 60, 255);

    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(60, 290, 880, 160);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(60, 290, 880, 160);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 22px "Malgun Gothic", sans-serif';
    ctx.fillText('[보내는 분 / 송하인]', 85, 330);
    ctx.font = '22px "Malgun Gothic", sans-serif';
    ctx.fillText('성명(상호): 나주 배 판매장   전화: 019-8991-2345', 85, 375);
    ctx.fillText('주소: 전라남도 나주시 금천면 영산로 12', 85, 420);

    ctx.fillStyle = '#EFF6FF';
    ctx.fillRect(60, 480, 880, 320);
    ctx.strokeStyle = '#93C5FD';
    ctx.lineWidth = 2;
    ctx.strokeRect(60, 480, 880, 320);

    ctx.fillStyle = '#1E3A8A';
    ctx.font = 'bold 26px "Malgun Gothic", sans-serif';
    ctx.fillText('[받는 분 / 수하인]', 85, 530);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 28px "Malgun Gothic", sans-serif';
    ctx.fillText('성명: 임윤아', 85, 580);
    ctx.fillText('연락처: 019-4521-8890', 500, 580);

    ctx.font = '25px "Malgun Gothic", sans-serif';
    ctx.fillText('주소: 서울특별시 송파구 올림픽로 300', 85, 635);
    ctx.fillText('       롯데월드타워 42층 시그니엘 레지던스', 85, 675);

    ctx.fillStyle = '#DC2626';
    ctx.font = 'bold 22px "Malgun Gothic", sans-serif';
    ctx.fillText('배송 요청사항: 과일 상자이므로 경비실에 보관 후 연락 요망', 85, 755);

    ctx.fillStyle = '#64748B';
    ctx.font = '18px "Malgun Gothic", sans-serif';
    ctx.fillText('※ 본 송장은 개인정보 보호를 위해 안전하게 파기하여 주십시오.', 85, 850);
    ctx.fillText('물품명: 나주 배 5kg 1박스 / 규격: 중형', 85, 890);

    canvas.toBlob((blob) => {
      const file = new File([blob!], '택배송장_라벨_샘플.png', { type: 'image/png' });
      resolve(file);
    }, 'image/png');
  });
}

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'handwritten-list',
    title: '5인 수기 배송 명단 메모',
    badge: '수기 메모',
    description: '공책이나 메모지에 볼펜으로 적은 5명의 수기 배송 주소 명단 (가상 019 번호)',
    createFile: createHandwrittenSample,
    defaultItems: [
      {
        recipientName: '김민수',
        recipientPhone: '019-8821-4567',
        recipientAddress: '서울시 강남구 논현로 124길 18 302호',
        notes: '문 앞 보관',
        senderName: '나주 배 판매장',
        senderPhone: '019-3321-9988',
        boundingBox: { ymin: 195, xmin: 50, ymax: 320, xmax: 950 },
      },
      {
        recipientName: '이지은',
        recipientPhone: '019-9943-1289',
        recipientAddress: '부산광역시 해운대구 마린시티2로 33 105동 1201호',
        notes: '부재 시 경비실에 맡겨주세요',
        senderName: '나주 배 판매장',
        senderPhone: '019-3321-9988',
        boundingBox: { ymin: 320, xmin: 50, ymax: 470, xmax: 950 },
      },
      {
        recipientName: '박찬호',
        recipientPhone: '019-2231-7711',
        recipientAddress: '경기도 성남시 분당구 판교역로 146번길 20 5층 연구실',
        notes: '',
        senderName: '나주 배 판매장',
        senderPhone: '019-3321-9988',
        boundingBox: { ymin: 470, xmin: 50, ymax: 600, xmax: 950 },
      },
      {
        recipientName: '최수현',
        recipientPhone: '019-5544-3322',
        recipientAddress: '대구광역시 수성구 달구벌대로 2450 102호',
        notes: '직접 수령 요망',
        senderName: '나주 배 판매장',
        senderPhone: '019-3321-9988',
        boundingBox: { ymin: 600, xmin: 50, ymax: 730, xmax: 950 },
      },
      {
        recipientName: '정우성',
        recipientPhone: '019-7766-8899',
        recipientAddress: '인천광역시 연수구 송도과학로 32 테크노파크 IT센터 12층',
        notes: '',
        senderName: '나주 배 판매장',
        senderPhone: '019-3321-9988',
        boundingBox: { ymin: 730, xmin: 50, ymax: 870, xmax: 950 },
      },
    ],
  },
  {
    id: 'printed-table',
    title: '인쇄된 배송 명단 (표 양식)',
    badge: '프린트 표',
    description: '물류 출고 의뢰서 형식으로 출력된 다단 표 문서 (가상 019 번호)',
    createFile: createPrintedTableSample,
    defaultItems: [
      {
        recipientName: '한수환',
        recipientPhone: '019-3342-8812',
        recipientAddress: '서울특별시 강동구 고덕로 261 102동 504호',
        notes: '파손주의 / 신선식품',
        senderName: '나주 배 물류센터',
        senderPhone: '019-3321-9988',
        boundingBox: { ymin: 360, xmin: 40, ymax: 450, xmax: 960 },
      },
      {
        recipientName: '송혜교',
        recipientPhone: '019-7721-3341',
        recipientAddress: '경기도 수원시 영통구 광교중앙로 170 301동',
        notes: '문 앞 보관',
        senderName: '나주 배 물류센터',
        senderPhone: '019-3321-9988',
        boundingBox: { ymin: 450, xmin: 40, ymax: 540, xmax: 960 },
      },
      {
        recipientName: '강동원',
        recipientPhone: '019-8833-2190',
        recipientAddress: '대전광역시 유성구 테크노2로 187 본관 3층',
        notes: '배송 전 연락 요망',
        senderName: '나주 배 물류센터',
        senderPhone: '019-3321-9988',
        boundingBox: { ymin: 540, xmin: 40, ymax: 630, xmax: 960 },
      },
    ],
  },
  {
    id: 'waybill-label',
    title: '택배 송장 스티커 (개별 송장)',
    badge: '운송장 라벨',
    description: '바코드와 송하인/수하인 정보가 기재된 표준 배송 라벨 (가상 019 번호)',
    createFile: createWaybillStickerSample,
    defaultItems: [
      {
        recipientName: '임윤아',
        recipientPhone: '019-4521-8890',
        recipientAddress: '서울특별시 송파구 올림픽로 300 롯데월드타워 42층 시그니엘 레지던스',
        notes: '과일 상자이므로 경비실에 보관 후 연락 요망',
        senderName: '나주 배 직판장',
        senderPhone: '019-3321-9988',
        boundingBox: { ymin: 510, xmin: 60, ymax: 780, xmax: 940 },
      },
    ],
  },
];
