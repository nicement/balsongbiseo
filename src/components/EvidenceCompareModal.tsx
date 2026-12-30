import React, { useState, useEffect } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Check,
  User,
  Phone,
  MapPin,
  FileText,
  AlertTriangle,
  Crop,
  Layers,
  Sparkles,
} from 'lucide-react';
import { ParcelItem, BoundingBox } from '../types';
import { formatKoreanPhoneNumber } from '../utils/validation';
import { CroppedSnippetView } from './CroppedSnippetView';

interface EvidenceCompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: ParcelItem[];
  currentItemId: string | null;
  onSelectItemId: (id: string) => void;
  onUpdateItem: (id: string, updated: Partial<ParcelItem>) => void;
}

export const EvidenceCompareModal: React.FC<EvidenceCompareModalProps> = ({
  isOpen,
  onClose,
  items,
  currentItemId,
  onSelectItemId,
  onUpdateItem,
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'crop_focus' | 'full_overlay'>('crop_focus');

  const currentIndex = items.findIndex((i) => i.id === currentItemId);
  const currentItem = currentIndex >= 0 ? items[currentIndex] : null;

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        onSelectItemId(items[currentIndex - 1].id);
      } else if (e.key === 'ArrowRight' && currentIndex < items.length - 1) {
        onSelectItemId(items[currentIndex + 1].id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex, items, onClose, onSelectItemId]);

  // Reset zoom on item change
  useEffect(() => {
    setZoomLevel(1);
  }, [currentItemId]);

  if (!isOpen || !currentItem) return null;

  const box = currentItem.boundingBox || { ymin: 150, xmin: 50, ymax: 300, xmax: 950 };
  const hasMultiple = items.length > 1;

  const handlePrev = () => {
    if (currentIndex > 0) {
      onSelectItemId(items[currentIndex - 1].id);
    }
  };

  const handleNext = () => {
    if (currentIndex < items.length - 1) {
      onSelectItemId(items[currentIndex + 1].id);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-2xl border border-neutral-300 shadow-2xl max-w-6xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Modal Top Bar */}
        <div className="px-5 py-3.5 bg-neutral-900 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 text-neutral-950 font-black flex items-center justify-center text-sm">
              {currentIndex + 1}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold">원본 근거 사진 대조기</h2>
                <span className="text-xs bg-neutral-800 text-neutral-300 px-2 py-0.5 rounded-full border border-neutral-700">
                  {currentIndex + 1} / {items.length}건
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                수기 메모나 송장의 원본 사진과 추출된 텍스트를 나란히 비교하며 오타를 즉시 수정하세요.
              </p>
            </div>
          </div>

          {/* Navigation & Close */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {hasMultiple && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={currentIndex === 0}
                  className="p-1.5 sm:px-2.5 sm:py-1.5 text-xs font-semibold rounded-lg bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40 disabled:hover:bg-neutral-800 text-white flex items-center gap-1 transition-colors"
                  title="이전 배송건 (단축키: ←)"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">이전</span>
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={currentIndex === items.length - 1}
                  className="p-1.5 sm:px-2.5 sm:py-1.5 text-xs font-semibold rounded-lg bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40 disabled:hover:bg-neutral-800 text-white flex items-center gap-1 transition-colors"
                  title="다음 배송건 (단축키: →)"
                >
                  <span className="hidden sm:inline">다음</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 sm:p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors ml-2"
              title="닫기 (ESC)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Main Body (Split View) */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-neutral-200">
          {/* Left Column: Image Evidence View (7 cols) */}
          <div className="lg:col-span-7 bg-neutral-950 p-4 sm:p-6 flex flex-col justify-between space-y-4">
            {/* View Mode & Zoom Toolbar */}
            <div className="flex items-center justify-between gap-2 bg-neutral-900/90 p-2 rounded-xl border border-neutral-800 text-neutral-300 text-xs">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setViewMode('crop_focus')}
                  className={`px-2.5 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-colors ${
                    viewMode === 'crop_focus'
                      ? 'bg-emerald-700 text-white'
                      : 'hover:bg-neutral-800 text-neutral-400'
                  }`}
                >
                  <Crop className="w-3.5 h-3.5" />
                  <span>잘라낸 근거 영역</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('full_overlay')}
                  className={`px-2.5 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-colors ${
                    viewMode === 'full_overlay'
                      ? 'bg-neutral-700 text-white'
                      : 'hover:bg-neutral-800 text-neutral-400'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>전체 사진 속 위치</span>
                </button>
              </div>

              {/* Zoom Controls */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.max(0.6, z - 0.25))}
                  className="p-1 hover:bg-neutral-800 rounded text-neutral-300 hover:text-white"
                  title="축소"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="font-mono text-xs w-11 text-center font-bold">
                  {Math.round(zoomLevel * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.25))}
                  className="p-1 hover:bg-neutral-800 rounded text-neutral-300 hover:text-white"
                  title="확대"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomLevel(1)}
                  className="p-1 hover:bg-neutral-800 rounded text-neutral-400 hover:text-white ml-1"
                  title="원래 크기 (100%)"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Image Canvas Container */}
            <div className="flex-1 min-h-[260px] sm:min-h-[380px] flex items-center justify-center overflow-auto p-2 bg-neutral-900 rounded-xl border border-neutral-800 relative">
              {viewMode === 'crop_focus' ? (
                // Cropped Snippet View
                <div
                  className="transition-transform duration-100 ease-out max-w-full w-full flex flex-col items-center justify-center p-2"
                  style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center' }}
                >
                  <CroppedSnippetView
                    imageUrl={currentItem.sourceImagePreview || currentItem.cropPreviewUrl}
                    box={currentItem.boundingBox}
                    alt={`${currentIndex + 1}번 건 수기 근거`}
                    itemNumber={currentIndex + 1}
                    className="w-full max-w-lg min-h-[160px] max-h-[360px] p-3 shadow-2xl"
                  />
                </div>
              ) : (
                // Full Photo with Bounding Box Overlay
                <div
                  className="transition-transform duration-100 ease-out max-w-full flex items-center justify-center relative"
                  style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center' }}
                >
                  {currentItem.sourceImagePreview ? (
                    <div className="relative inline-block">
                      <img
                        src={currentItem.sourceImagePreview}
                        alt="전체 원본 사진"
                        className="block rounded-lg shadow-xl max-h-[320px] sm:max-h-[420px] select-none"
                      />
                      {/* Bounding Box Highlight */}
                      <div
                        className="absolute border-2 border-emerald-400 bg-emerald-500/20 rounded shadow-md pointer-events-none transition-all duration-200"
                        style={{
                          top: `${box.ymin / 10}%`,
                          left: `${box.xmin / 10}%`,
                          height: `${Math.max(1, (box.ymax - box.ymin) / 10)}%`,
                          width: `${Math.max(3, (box.xmax - box.xmin) / 10)}%`,
                        }}
                      >
                        <span className="absolute -top-6 left-0 bg-emerald-500 text-neutral-950 text-[10px] font-black px-1.5 py-0.5 rounded shadow">
                          {currentIndex + 1}번 {currentItem.recipientName || '수하인'}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-neutral-500 text-sm">연결된 원본 사진이 없습니다.</div>
                  )}
                </div>
              )}
            </div>

            {/* Source Info Footer */}
            <div className="text-xs text-neutral-400 flex items-center justify-between">
              <span>파일명: {currentItem.sourceFileName || '사진 파일'}</span>
              <span className="flex items-center gap-1 text-emerald-400">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI 시각 근거 자동 매핑됨</span>
              </span>
            </div>
          </div>

          {/* Right Column: Editable Fields for Real-Time Correction (5 cols) */}
          <div className="lg:col-span-5 p-5 sm:p-6 bg-white flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="border-b border-neutral-200 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-neutral-900 text-lg sm:text-xl">
                    {currentIndex + 1}번 배송 데이터 대조 및 수정
                  </h3>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    왼쪽 원본 사진의 손글씨와 비교하여 필요한 경우 수정하세요.
                  </p>
                </div>
              </div>

              {/* Validation Warning if invalid */}
              {!currentItem.validation.isValid && currentItem.validation.errors.length > 0 && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs sm:text-sm text-amber-900 flex items-start gap-2 font-medium">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block">검증 확인 필요:</strong>
                    <span>{currentItem.validation.errors.join(', ')}</span>
                  </div>
                </div>
              )}

              {/* Form Input Fields */}
              <div className="space-y-3.5 text-sm">
                {/* 1. Recipient Name */}
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-neutral-700 mb-1 flex items-center gap-1">
                    <User className="w-4 h-4 text-neutral-500" />
                    <span>받는 분 성함</span>
                  </label>
                  <input
                    type="text"
                    value={currentItem.recipientName}
                    onChange={(e) => onUpdateItem(currentItem.id, { recipientName: e.target.value })}
                    placeholder="수령인 성함"
                    className="w-full px-3 py-2 text-base font-bold text-neutral-900 bg-neutral-50 border border-neutral-300 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-900"
                  />
                </div>

                {/* 2. Recipient Phone */}
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-neutral-700 mb-1 flex items-center gap-1">
                    <Phone className="w-4 h-4 text-neutral-500" />
                    <span>받는 분 전화번호</span>
                  </label>
                  <input
                    type="text"
                    value={currentItem.recipientPhone}
                    onChange={(e) => onUpdateItem(currentItem.id, { recipientPhone: e.target.value })}
                    onBlur={(e) =>
                      onUpdateItem(currentItem.id, {
                        recipientPhone: formatKoreanPhoneNumber(e.target.value),
                      })
                    }
                    placeholder="010-XXXX-XXXX"
                    className="w-full px-3 py-2 text-base font-bold text-neutral-900 bg-neutral-50 border border-neutral-300 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-900"
                  />
                </div>

                {/* 3. Recipient Address */}
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-neutral-700 mb-1 flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-neutral-500" />
                    <span>배송지 주소</span>
                  </label>
                  <textarea
                    rows={3}
                    value={currentItem.recipientAddress}
                    onChange={(e) => onUpdateItem(currentItem.id, { recipientAddress: e.target.value })}
                    placeholder="시/도/구/동 및 번지, 동호수 등 전체 주소"
                    className="w-full px-3 py-2 text-sm sm:text-base font-medium text-neutral-900 bg-neutral-50 border border-neutral-300 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-900 resize-none leading-relaxed"
                  />
                </div>

                {/* 4. Notes */}
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-neutral-700 mb-1 flex items-center gap-1">
                    <FileText className="w-4 h-4 text-neutral-500" />
                    <span>비고 / 요청사항</span>
                  </label>
                  <input
                    type="text"
                    value={currentItem.notes}
                    onChange={(e) => onUpdateItem(currentItem.id, { notes: e.target.value })}
                    placeholder="예: 문 앞 보관, 부재 시 연락"
                    className="w-full px-3 py-2 text-sm text-neutral-800 bg-neutral-50 border border-neutral-300 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-900"
                  />
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-3 border-t border-neutral-200 flex items-center justify-between gap-3">
              <div className="text-xs text-neutral-500">
                수정 사항은 즉시 자동 저장됩니다.
              </div>

              <div className="flex items-center gap-2">
                {currentIndex < items.length - 1 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-4 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-sm font-bold flex items-center gap-1.5 transition-all shadow-sm"
                  >
                    <span>다음 건 대조</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-sm font-bold flex items-center gap-1.5 transition-all shadow-sm"
                  >
                    <Check className="w-4 h-4" />
                    <span>대조 확인 완료</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
