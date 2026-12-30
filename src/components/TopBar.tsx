import React from 'react';
import { Send, Share2, Key } from 'lucide-react';

interface TopBarProps {
  activeTab?: 'upload' | 'table' | 'dispatch';
  setActiveTab?: (tab: 'upload' | 'table' | 'dispatch') => void;
  itemsCount?: number;
  invalidCount?: number;
  onOpenShare: () => void;
  onOpenSampleModal?: () => void;
  onQuickExport?: () => void;
  onOpenPrivacyPolicy?: () => void;
  onShowToast?: (msg: string) => void;
  apiKey: string;
  onOpenApiKeyModal: () => void;
  serverHasKey?: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  onOpenShare,
  apiKey,
  onOpenApiKeyModal,
  serverHasKey = false,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Zone 1: Single text element wordmark */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-neutral-900 text-white flex items-center justify-center font-bold text-sm shadow-xs">
              <Send className="w-4 h-4 text-emerald-400 -rotate-12" />
            </div>
            <div className="flex items-center gap-2">
              <a href="/" className="text-base font-bold tracking-tight text-neutral-900 hover:text-neutral-700 transition-colors">
                발송비서
              </a>
              <span className="text-neutral-300 hidden sm:inline" aria-hidden="true">&middot;</span>
              <span className="text-xs text-neutral-500 font-medium hidden sm:inline">
                스마트 택배 솔루션
              </span>
            </div>
          </div>

          {/* Zone 3: Actions (API Key & Share) */}
          <div className="flex items-center gap-2">
            {/* API Key Config Button */}
            <button
              type="button"
              onClick={onOpenApiKeyModal}
              className={`inline-flex items-center gap-1.5 px-3 py-2.5 sm:py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer shadow-2xs ${
                apiKey
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100'
                  : serverHasKey
                  ? 'bg-neutral-50 text-neutral-800 border-neutral-300 hover:bg-neutral-100'
                  : 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
              }`}
              title="Google Gemini API 키 입력 및 설정"
            >
              <Key className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                {apiKey
                  ? `API 키: ${apiKey.slice(0, 4)}•••`
                  : serverHasKey
                  ? 'API 키 설정'
                  : 'API 키 입력 필요'}
              </span>
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  apiKey || serverHasKey ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'
                }`}
              />
            </button>

            <button
              type="button"
              onClick={onOpenShare}
              className="inline-flex items-center gap-1.5 px-3.5 py-3 sm:py-1.5 text-xs font-bold text-neutral-800 bg-neutral-100 hover:bg-neutral-200/90 rounded-lg transition-colors border border-neutral-200/90 cursor-pointer shadow-2xs"
              title="친구 및 동료에게 발송비서 공유하기"
            >
              <Share2 className="w-3.5 h-3.5 text-emerald-700" />
              <span className="hidden sm:inline">공유하기</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
