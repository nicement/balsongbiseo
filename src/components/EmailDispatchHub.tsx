import React, { useState } from 'react';
import {
  Lock,
  Unlock,
  KeyRound,
  Copy,
  Check,
  Download,
  Share2,
  Mail,
  Send,
  ExternalLink,
  ShieldCheck,
  Store,
  FileSpreadsheet,
  Paperclip,
  AlertCircle,
  HelpCircle,
  MessageCircle,
  ArrowLeft,
} from 'lucide-react';
import { ParcelItem, EmailDispatchConfig } from '../types';
import {
  generateEmailSubject,
  generateEmailBody,
  getEmailLaunchLinks,
  tryWebShareFile,
} from '../utils/emailLauncher';
import { generateParcelExcelBlob, downloadExcelFile } from '../services/excelExport';
import { track } from '../utils/analytics';
import { copyTextToClipboard } from '../utils/clipboard';

interface EmailDispatchHubProps {
  items: ParcelItem[];
  config: EmailDispatchConfig;
  onChangeConfig: (newConfig: EmailDispatchConfig) => void;
  onBackToTable: () => void;
}

const STORE_PRESETS = [
  '조안농원',
];

export const EmailDispatchHub: React.FC<EmailDispatchHubProps> = ({
  items,
  config,
  onChangeConfig,
  onBackToTable,
}) => {
  const [showPassword, setShowPassword] = useState(true);
  const [copiedSubject, setCopiedSubject] = useState(false);
  const [copiedBody, setCopiedBody] = useState(false);
  const [copiedPassword, setCopiedPassword] = useState(false);
  const [copiedKakaoText, setCopiedKakaoText] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [attachmentNotice, setAttachmentNotice] = useState<string | null>(null);

  const emailSubject = generateEmailSubject(config, items.length);
  const emailBody = generateEmailBody(config, items, config.fileName);

  // Generate Kakao / SMS Friendly Text summary
  const generateKakaoSummary = () => {
    const lines = [
      `[택배 발송 명단 - 총 ${items.length}건]`,
      config.senderStoreName ? `발송처: ${config.senderStoreName}` : '',
      `========================`,
    ].filter(Boolean);

    items.forEach((item, idx) => {
      lines.push(`[${idx + 1}번 건]`);
      // 보내는 분 (송하인)
      const sender = [item.senderName || config.senderStoreName || '', item.senderPhone || ''].filter(Boolean).join(' / ');
      lines.push(`▶ 보내는 분: ${sender || '발송처 동일'}`);

      // 받는 분 (수하인)
      const recipient = [item.recipientName || '수령인', item.recipientPhone || ''].filter(Boolean).join(' / ');
      lines.push(`▶ 받는 분: ${recipient}`);
      lines.push(`   주소: ${item.recipientAddress || '-'}`);
      if (item.notes && item.notes.trim()) {
        lines.push(`   비고: ${item.notes.trim()}`);
      }
      lines.push(`------------------------`);
    });

    return lines.join('\n');
  };

  // Generate 6-digit PIN
  const generateRandomPin = () => {
    const pin = Math.floor(100000 + Math.random() * 900000).toString();
    onChangeConfig({ ...config, password: pin, enablePasswordProtection: true });
  };

  const copyToClipboard = async (text: string, setCopied: (v: boolean) => void) => {
    const success = await copyTextToClipboard(text);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  // Download Excel
  const handleDownloadExcel = async () => {
    if (items.length === 0) return;
    setIsExporting(true);
    try {
      const { blob, fileName } = await generateParcelExcelBlob({
        items,
        password: config.enablePasswordProtection ? config.password : '',
        protectSheet: config.enablePasswordProtection,
        partnerName: config.senderStoreName,
      });
      downloadExcelFile(blob, fileName);
      track('excel_download', { items: items.length });
      setAttachmentNotice(
        `[${fileName}] 엑셀 파일이 기기에 다운로드되었습니다! 메일 앱이나 카톡에서 첨부해 보내실 수 있습니다.`
      );
    } catch (err) {
      console.error('Excel export error:', err);
    } finally {
      setIsExporting(false);
    }
  };

  // Mobile Web Share
  const handleWebShare = async () => {
    if (items.length === 0) return;
    setIsExporting(true);
    try {
      const { blob, fileName } = await generateParcelExcelBlob({
        items,
        password: config.enablePasswordProtection ? config.password : '',
        protectSheet: config.enablePasswordProtection,
        partnerName: config.senderStoreName,
      });

      const file = new File([blob], fileName, {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      const shared = await tryWebShareFile(file, emailSubject, emailBody);
      track('share_file', { items: items.length });
      if (shared) {
        setAttachmentNotice('공유 창이 열렸습니다. 카카오톡 또는 메일 앱을 선택해주세요.');
      } else {
        downloadExcelFile(blob, fileName);
        setAttachmentNotice('엑셀 파일이 다운로드되었습니다. 메일 창에서 파일을 첨부해주세요.');
        const links = getEmailLaunchLinks(config.recipientEmail, emailSubject, emailBody, config.ccEmail);
        window.open(links.gmailUrl, '_blank');
      }
    } catch (err) {
      console.error('Share error:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const emailLinks = getEmailLaunchLinks(config.recipientEmail, emailSubject, emailBody, config.ccEmail);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Banner (Large Text for 50+) */}
      <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6 sm:p-7 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-neutral-900 text-white text-sm font-bold flex items-center justify-center">
                3
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight">
                엑셀 파일 받기 및 지점 발송
              </h1>
            </div>
            <p className="text-base sm:text-lg text-neutral-600 mt-1 font-normal">
              총 <strong className="text-neutral-900 font-bold">{items.length}건</strong>의 배송 명단이 준비되었습니다. 먼저 암호 설정을 확인한 후 엑셀을 다운로드하세요.
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToTable}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm sm:text-base font-bold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-xl transition-colors self-start sm:self-center"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>주소 목록으로 돌아가기</span>
          </button>
        </div>

        {/* 1. Prior Step: Excel Password Security Configuration (Placed ABOVE Download) */}
        <div className="p-4 sm:p-5 bg-neutral-50 rounded-2xl border-2 border-neutral-200 space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-700" />
              <h2 className="text-base sm:text-lg font-bold text-neutral-900">
                엑셀 비밀번호 잠금 설정 (다운로드 전 확인)
              </h2>
            </div>

            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={config.enablePasswordProtection}
                onChange={(e) =>
                  onChangeConfig({ ...config, enablePasswordProtection: e.target.checked })
                }
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-neutral-900" />
            </label>
          </div>

          {config.enablePasswordProtection ? (
            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm sm:text-base font-bold text-neutral-800">
                  설정된 엑셀 암호:
                </span>
                <input
                  type="text"
                  value={config.password}
                  onChange={(e) => onChangeConfig({ ...config, password: e.target.value })}
                  placeholder="암호 입력"
                  className="px-3.5 py-1.5 text-lg font-extrabold font-mono text-neutral-900 bg-white rounded-lg border-2 border-neutral-300 w-36 tracking-wider focus:outline-hidden focus:ring-2 focus:ring-neutral-900"
                />
                <button
                  type="button"
                  onClick={generateRandomPin}
                  className="px-3 py-1.5 text-xs sm:text-sm font-bold bg-neutral-200 hover:bg-neutral-300 rounded-lg text-neutral-800 transition-colors"
                >
                  다른 번호 생성
                </button>
                <button
                  type="button"
                  onClick={() => copyToClipboard(config.password, setCopiedPassword)}
                  className="px-3 py-1.5 text-xs sm:text-sm font-semibold bg-white border border-neutral-300 hover:bg-neutral-100 rounded-lg text-neutral-700 transition-colors flex items-center gap-1"
                >
                  {copiedPassword ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700 font-bold">복사됨</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-neutral-500" />
                      <span>암호 복사</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                💡 다운로드 시 <strong className="text-neutral-900 font-bold">위 암호({config.password})로 보호된 엑셀</strong>이 생성되며, 지점 전송 이메일 본문에도 파일 암호가 자동으로 함께 기재됩니다. (카톡 텍스트 복사 시에는 개인정보 보호를 위해 주소 정보만 깔끔하게 복사됩니다.)
              </p>
            </div>
          ) : (
            <p className="text-xs sm:text-sm text-neutral-500">
              비밀번호 잠금이 해제되었습니다. 암호 없이 누구나 즉시 열어볼 수 있는 일반 엑셀 파일로 다운로드됩니다.
            </p>
          )}
        </div>

        {/* 2. Action Cards for 50+ Users (Placed AFTER Password Configuration) */}
        <div className="pt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Action 1: Instant Excel Download (Most Common) */}
          <div className="p-5 sm:p-6 bg-emerald-50/60 border-2 border-emerald-300 rounded-2xl flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-2 text-emerald-900 font-extrabold text-lg sm:text-xl">
                <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
                <span>방법 1. 엑셀 파일 바로 받기</span>
              </div>
              <p className="text-sm sm:text-base text-emerald-800 mt-2 leading-relaxed">
                택배사 접수용 2단계 헤더(보내는 분/받는 분) 규격의 엑셀 파일이 내 폰이나 컴퓨터에 즉시 저장됩니다.
              </p>
            </div>

            <button
              type="button"
              onClick={handleDownloadExcel}
              disabled={isExporting}
              className="w-full py-4 px-6 rounded-xl text-lg sm:text-xl font-extrabold text-white bg-emerald-700 hover:bg-emerald-800 active:scale-98 transition-all shadow-md flex items-center justify-center gap-3 cursor-pointer"
            >
              <Download className="w-6 h-6" />
              <span>엑셀 파일 다운로드 ({items.length}건)</span>
            </button>
          </div>

          {/* Action 2: KakaoTalk Text Quick Copy */}
          <div className="p-5 sm:p-6 bg-amber-50/60 border-2 border-amber-300 rounded-2xl flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-2 text-amber-950 font-extrabold text-lg sm:text-xl">
                <MessageCircle className="w-6 h-6 text-amber-600" />
                <span>방법 2. 카톡 &amp; 문자용 주소 복사</span>
              </div>
              <p className="text-sm sm:text-base text-amber-900 mt-2 leading-relaxed">
                기사님과의 카카오톡 대화방에 바로 붙여넣기 할 수 있도록 정리된 주소 텍스트를 한 번에 복사합니다.
              </p>
            </div>

            <button
              type="button"
              onClick={() => copyToClipboard(generateKakaoSummary(), setCopiedKakaoText)}
              className="w-full py-4 px-6 rounded-xl text-lg sm:text-xl font-extrabold text-neutral-900 bg-amber-300 hover:bg-amber-400 active:scale-98 transition-all shadow-md flex items-center justify-center gap-3 cursor-pointer border border-amber-400"
            >
              {copiedKakaoText ? (
                <>
                  <Check className="w-6 h-6 text-emerald-700" />
                  <span className="text-emerald-900">클립보드에 복사 완료!</span>
                </>
              ) : (
                <>
                  <Copy className="w-6 h-6" />
                  <span>카톡용 주소 전체 복사하기</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Notice upon file download */}
        {attachmentNotice && (
          <div className="mt-4 p-4 bg-emerald-100 border border-emerald-300 rounded-xl text-sm sm:text-base text-emerald-950 font-medium flex items-center gap-3 animate-in fade-in">
            <Check className="w-5 h-5 text-emerald-700 shrink-0" />
            <span>{attachmentNotice}</span>
          </div>
        )}
      </div>

      {/* Method 3: Direct Email Launchers (Mobile / PC) */}
      <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6 sm:p-7 shadow-sm space-y-5">
        <div className="flex items-center gap-2 pb-3 border-b border-neutral-100">
          <Mail className="w-6 h-6 text-neutral-900" />
          <h2 className="text-xl sm:text-2xl font-bold text-neutral-900">
            방법 3. 계약 택배지점으로 이메일 전송
          </h2>
        </div>

        {/* Sender Name & Email Input Form */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm sm:text-base font-bold text-neutral-800 mb-1">
              보내는 분 상호 (농원/판매장 이름)
            </label>
            <input
              type="text"
              value={config.senderStoreName}
              onChange={(e) => onChangeConfig({ ...config, senderStoreName: e.target.value })}
              placeholder="예: 조안농원"
              className="w-full px-3.5 py-3 text-base sm:text-lg font-bold text-neutral-900 bg-neutral-50 border border-neutral-300 rounded-xl focus:bg-white"
            />
            {/* Store Quick Chips */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {STORE_PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => onChangeConfig({ ...config, senderStoreName: p })}
                  className={`text-xs sm:text-sm px-2.5 py-1 rounded-lg transition-colors font-medium ${
                    config.senderStoreName === p
                      ? 'bg-neutral-900 text-white font-bold'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm sm:text-base font-bold text-neutral-800 mb-1">
              택배지점 기사님/담당자 이메일
            </label>
            <input
              type="email"
              value={config.recipientEmail}
              onChange={(e) => onChangeConfig({ ...config, recipientEmail: e.target.value })}
              placeholder="이메일을 입력해주세요"
              className="w-full px-3.5 py-3 text-base sm:text-lg text-neutral-900 bg-neutral-50 border border-neutral-300 rounded-xl focus:bg-white font-mono"
            />
          </div>
        </div>

        {/* One-Click Mail Buttons */}
        <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Buttons, not <a href>: the compose URL carries the mail body (file password, phone number),
              and Google Analytics automatically records the URL of every outbound link click. */}
          {/* Naver Mail */}
          <button
            type="button"
            onClick={() => {
              track('email_open', { provider: 'naver' });
              window.open(emailLinks.naverUrl, '_blank', 'noopener,noreferrer');
              handleDownloadExcel();
            }}
            className="flex items-center justify-center gap-3 p-4 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-base sm:text-lg shadow-sm transition-all cursor-pointer"
          >
            <span className="w-6 h-6 rounded bg-white text-emerald-700 font-extrabold flex items-center justify-center text-sm">
              N
            </span>
            <span>네이버 메일로 보내기</span>
          </button>

          {/* Gmail */}
          <button
            type="button"
            onClick={() => {
              track('email_open', { provider: 'gmail' });
              window.open(emailLinks.gmailUrl, '_blank', 'noopener,noreferrer');
              handleDownloadExcel();
            }}
            className="flex items-center justify-center gap-3 p-4 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl font-bold text-base sm:text-lg shadow-sm transition-all cursor-pointer"
          >
            <span className="w-6 h-6 rounded bg-red-600 text-white font-extrabold flex items-center justify-center text-sm">
              G
            </span>
            <span>Gmail로 보내기</span>
          </button>

          {/* Smartphone Share */}
          <button
            type="button"
            onClick={handleWebShare}
            disabled={isExporting}
            className="flex items-center justify-center gap-3 p-4 bg-neutral-100 hover:bg-neutral-200 text-neutral-900 border border-neutral-300 rounded-xl font-bold text-base sm:text-lg transition-all"
          >
            <Share2 className="w-5 h-5 text-neutral-700" />
            <span>스마트폰 앱으로 공유</span>
          </button>
        </div>

        {/* Helpful Attachment Tip */}
        <div className="p-3.5 bg-neutral-50 rounded-xl border border-neutral-200 text-xs sm:text-sm text-neutral-600 flex items-start gap-2">
          <Paperclip className="w-4 h-4 text-neutral-500 shrink-0 mt-0.5" />
          <span>
            <strong>도움말:</strong> 네이버나 Gmail 버튼을 누르면 엑셀 파일이 기기에 자동 다운로드된 후 메일 화면이 열립니다. 메일 작성 창에서 📎 [파일 첨부]를 눌러 다운로드된 파일을 첨부해 주시면 됩니다.
          </span>
        </div>
      </div>
    </div>
  );
};
