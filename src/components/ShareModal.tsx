import React, { useState } from 'react';
import { Share2, Copy, Check, X, MessageSquare, ExternalLink } from 'lucide-react';
import { copyTextToClipboard } from '../utils/clipboard';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShowToast?: (msg: string) => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  onShowToast,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  if (!isOpen) return null;

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareMessage = `[발송비서] 종이에 적힌 주문서 사진 찍으면 택배 엑셀로 자동 변환해주는 도구예요!\n손글씨 메모나 장부 사진만 올리면 보내는 분, 받는 분, 주소를 알아서 정리해줍니다.\n👉 ${currentUrl}`;

  const handleCopyLink = async () => {
    const success = await copyTextToClipboard(currentUrl);
    if (success) {
      setCopiedLink(true);
      onShowToast?.('서비스 링크가 복사되었습니다.');
      setTimeout(() => setCopiedLink(false), 2000);
    } else {
      onShowToast?.('복사에 실패했습니다. 주소를 직접 복사해주세요.');
    }
  };

  const handleCopyMessage = async () => {
    const success = await copyTextToClipboard(shareMessage);
    if (success) {
      setCopiedText(true);
      onShowToast?.('카톡/문자용 추천 문구가 복사되었습니다.');
      setTimeout(() => setCopiedText(false), 2000);
    } else {
      onShowToast?.('복사에 실패했습니다.');
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: '발송비서 - 사진 기반 택배 엑셀 변환',
          text: '종이에 적힌 주문서 사진만 찍으면 택배 엑셀로 자동 정리해 줍니다.',
          url: currentUrl,
        });
        onClose();
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          handleCopyLink();
        }
      }
    } else {
      handleCopyLink();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="bg-white rounded-2xl border border-neutral-200 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-modal-title"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-neutral-100 flex items-center justify-between bg-neutral-50/80">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-neutral-900 text-white flex items-center justify-center">
              <Share2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h2 id="share-modal-title" className="text-base font-bold text-neutral-900">
                발송비서 주변에 알리기
              </h2>
              <p className="text-xs text-neutral-500">
                주문서 작성으로 고생하시는 동료 사장님들께 공유해보세요
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 -mr-1 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-200/60 rounded-xl transition-colors cursor-pointer"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5 space-y-4">
          {/* Quick Native Share (if supported) */}
          {typeof navigator !== 'undefined' && 'share' in navigator && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm transition-all shadow-xs cursor-pointer active:scale-[0.99]"
            >
              <Share2 className="w-4 h-4" />
              <span>카카오톡 &middot; 메시지로 바로 공유하기</span>
            </button>
          )}

          {/* Action 1: Copy Link */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-700 block">
              서비스 링크 복사
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={currentUrl}
                className="flex-1 bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs font-mono text-neutral-700 select-all focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-neutral-900 hover:bg-neutral-800 text-white transition-colors cursor-pointer flex items-center gap-1.5 shrink-0"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>복사됨</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>링크 복사</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Action 2: Copy Formatted Message */}
          <div className="space-y-1.5 pt-1">
            <label className="text-xs font-bold text-neutral-700 block">
              카카오톡 &middot; 문자 추천 문구 복사
            </label>
            <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200 text-xs text-neutral-600 space-y-2">
              <p className="whitespace-pre-line leading-relaxed text-[11px] sm:text-xs">
                {shareMessage}
              </p>
              <button
                type="button"
                onClick={handleCopyMessage}
                className="w-full py-2 px-3 bg-white border border-neutral-200 hover:bg-neutral-100 rounded-lg text-xs font-semibold text-neutral-800 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                {copiedText ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>소개 문구가 복사되었습니다!</span>
                  </>
                ) : (
                  <>
                    <MessageSquare className="w-3.5 h-3.5 text-neutral-500" />
                    <span>전체 문구 복사하기</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 sm:p-4 bg-neutral-50/80 border-t border-neutral-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-neutral-700 hover:text-neutral-900 bg-white border border-neutral-200 rounded-xl transition-colors cursor-pointer"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
