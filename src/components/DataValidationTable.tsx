import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle,
  Copy,
  Plus,
  Trash2,
  Wand2,
  Users,
  Search,
  Check,
  AlertCircle,
  LayoutGrid,
  Table as TableIcon,
  ArrowRight,
  Phone,
  MapPin,
  User,
  Package,
  Crop,
  Eye,
  Sparkles,
  Maximize2,
  FileSearch,
  SplitSquareVertical,
  Building,
} from 'lucide-react';
import { ParcelItem } from '../types';
import { formatKoreanPhoneNumber } from '../utils/validation';
import { copyTextToClipboard } from '../utils/clipboard';
import { EvidenceCompareModal } from './EvidenceCompareModal';
import { CroppedSnippetView } from './CroppedSnippetView';
import { BatchSenderModal } from './BatchSenderModal';

interface DataValidationTableProps {
  items: ParcelItem[];
  onUpdateItem: (id: string, updated: Partial<ParcelItem>) => void;
  onDeleteItem: (id: string) => void;
  onAddItem: () => void;
  onBatchFormatPhones: () => void;
  onBatchApplySender: (senderName?: string, senderPhone?: string) => void;
  onBatchCleanNoise: () => void;
  onClearAllItems: () => void;
  onProceedToDispatch: () => void;
  defaultStoreName?: string;
}

// Grows a textarea to fit its text so long addresses wrap instead of being cut off.
// Inline ref: re-runs on every render, so it also follows value changes.
const autoGrow = (el: HTMLTextAreaElement | null) => {
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight + 2}px`;
};

export const DataValidationTable: React.FC<DataValidationTableProps> = ({
  items,
  onUpdateItem,
  onDeleteItem,
  onAddItem,
  onBatchFormatPhones,
  onBatchApplySender,
  onBatchCleanNoise,
  onClearAllItems,
  onProceedToDispatch,
  defaultStoreName = '',
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'invalid' | 'duplicates'>('all');
  const [viewMode, setViewMode] = useState<'split' | 'cards' | 'table'>('split');
  const [copiedTooltip, setCopiedTooltip] = useState<string | null>(null);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [isBatchSenderModalOpen, setIsBatchSenderModalOpen] = useState(false);
  const [selectedCompareItemId, setSelectedCompareItemId] = useState<string | null>(null);
  const [showCropPreviews, setShowCropPreviews] = useState(true);

  // Common sender info across rows
  const commonSenderName = items.find((i) => i.senderName)?.senderName || '';
  const commonSenderPhone = items.find((i) => i.senderPhone)?.senderPhone || '';

  const handleOpenCompare = (id: string) => {
    setSelectedCompareItemId(id);
    setIsCompareModalOpen(true);
  };

  // Filter calculations
  const totalCount = items.length;
  const invalidItems = items.filter((i) => !i.validation.isValid);
  const duplicateItems = items.filter((i) => i.validation.isDuplicate);

  const filteredItems = items.filter((item) => {
    if (filterMode === 'invalid' && item.validation.isValid) return false;
    if (filterMode === 'duplicates' && !item.validation.isDuplicate) return false;

    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      item.recipientName.toLowerCase().includes(term) ||
      item.recipientPhone.includes(term) ||
      item.recipientAddress.toLowerCase().includes(term) ||
      item.senderName.toLowerCase().includes(term) ||
      item.notes.toLowerCase().includes(term)
    );
  });

  const handlePhoneBlur = (id: string, field: 'senderPhone' | 'recipientPhone', value: string) => {
    const formatted = formatKoreanPhoneNumber(value);
    onUpdateItem(id, { [field]: formatted });
  };

  const copyRowText = async (item: ParcelItem) => {
    const sender = [item.senderName, item.senderPhone].filter(Boolean).join(' ');
    const recipient = [item.recipientName, item.recipientPhone].filter(Boolean).join(' ');
    const parts = [
      sender ? `[보내는 분] ${sender}` : '',
      `[받는 분] ${recipient}`,
      `주소: ${item.recipientAddress || '-'}`,
      item.notes ? `비고: ${item.notes}` : '',
    ].filter(Boolean);
    const text = parts.join(' | ');
    const success = await copyTextToClipboard(text);
    if (success) {
      setCopiedTooltip(item.id);
      setTimeout(() => setCopiedTooltip(null), 1500);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header Banner (Large Friendly Text for 50+) */}
      <div className="bg-white border-2 border-neutral-200 rounded-2xl p-6 sm:p-7 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-neutral-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-neutral-900 text-white text-sm font-bold flex items-center justify-center">
                2
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight">
                주소 목록 확인 및 수정하기
              </h1>
            </div>
            <p className="text-base sm:text-lg text-neutral-600 mt-1 font-normal">
              사진에서 추출된 고객 주소록입니다. <strong className="text-neutral-900 font-bold">오타가 있으면 글자 칸을 눌러 바로 수정</strong>하세요.
            </p>
          </div>

          {/* Primary Next Action CTA */}
          <button
            type="button"
            onClick={onProceedToDispatch}
            disabled={items.length === 0}
            className={`inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-base sm:text-lg font-bold text-white transition-all shadow-md active:scale-98 ${
              items.length > 0
                ? 'bg-neutral-900 hover:bg-neutral-800 cursor-pointer'
                : 'bg-neutral-300 text-neutral-500 cursor-not-allowed'
            }`}
          >
            <span>3단계 가기 &rarr;</span>
          </button>
        </div>

        {/* View Mode Toggle & Easy Helper Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {/* View Mode (Split vs Card vs Table) */}
          <div className="flex w-full sm:inline-flex sm:w-auto p-1 bg-neutral-100 rounded-xl border border-neutral-200">
            <button
              type="button"
              onClick={() => setViewMode('split')}
              className={`flex flex-1 sm:flex-none items-center justify-center gap-1.5 sm:gap-2 px-2 sm:px-3.5 py-2.5 sm:py-2 rounded-lg text-sm sm:text-base font-bold whitespace-nowrap transition-all ${
                viewMode === 'split'
                  ? 'bg-neutral-900 text-white shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <SplitSquareVertical className="hidden sm:block w-4 h-4 text-emerald-400" />
              <span>1:1 대조<span className="hidden sm:inline"> (추천)</span></span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`flex flex-1 sm:flex-none items-center justify-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-2.5 sm:py-2 rounded-lg text-sm sm:text-base font-bold whitespace-nowrap transition-all ${
                viewMode === 'cards'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>카드형</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`flex flex-1 sm:flex-none items-center justify-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-2.5 sm:py-2 rounded-lg text-sm sm:text-base font-bold whitespace-nowrap transition-all ${
                viewMode === 'table'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <TableIcon className="w-4 h-4" />
              <span>표<span className="hidden sm:inline">(테이블)</span>형</span>
            </button>
          </div>

          {/* Useful Batch Buttons (Large & Clear) */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Compare All Modal Trigger */}
            <button
              type="button"
              onClick={() => {
                if (filteredItems.length > 0) {
                  handleOpenCompare(filteredItems[0].id);
                }
              }}
              disabled={filteredItems.length === 0}
              title="원본 사진과 추출 텍스트를 나란히 대조하는 뷰어 열기"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-bold text-emerald-950 bg-emerald-400 hover:bg-emerald-300 border border-emerald-500 rounded-lg shadow-2xs transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Crop className="w-4 h-4 text-emerald-950" />
              <span>📷 원본 근거 대조기</span>
            </button>

            {/* Toggle show/hide crop images in cards */}
            {viewMode === 'cards' && (
              <button
                type="button"
                onClick={() => setShowCropPreviews((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg border transition-colors ${
                  showCropPreviews
                    ? 'bg-neutral-800 text-white border-neutral-700'
                    : 'bg-white text-neutral-600 border-neutral-300 hover:bg-neutral-100'
                }`}
                title="카드 내 원본 크롭 사진 표시 여부 전환"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{showCropPreviews ? '근거 사진 켜짐' : '근거 사진 접기'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onAddItem}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-bold text-neutral-800 bg-white border border-neutral-300 hover:bg-neutral-50 rounded-lg shadow-2xs transition-colors"
            >
              <Plus className="w-4 h-4 text-emerald-600" />
              <span>주소 직접 추가</span>
            </button>

            <button
              type="button"
              onClick={onBatchFormatPhones}
              title="모든 전화번호에 010-XXXX-XXXX 하이픈 자동 정리"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors"
            >
              <Wand2 className="w-4 h-4 text-blue-600" />
              <span>전화번호 자동정리</span>
            </button>

            {/* Batch Sender Input Button */}
            <button
              type="button"
              onClick={() => setIsBatchSenderModalOpen(true)}
              title="모든 고객 행에 보낼 농원/상점/발송인 정보를 직접 입력하여 일괄 적용합니다"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-bold text-neutral-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-lg shadow-2xs transition-colors cursor-pointer"
            >
              <Users className="w-4 h-4 text-emerald-700" />
              <span>보내는 분 일괄 입력</span>
            </button>

            <button
              type="button"
              onClick={onClearAllItems}
              className="px-3 py-2 text-sm text-neutral-500 hover:text-red-600 rounded-lg transition-colors"
              title="전체 비우기"
            >
              비우기
            </button>
          </div>
        </div>

        {/* Common Sender Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 p-3 sm:p-3.5 bg-neutral-50 rounded-xl border border-neutral-200/90 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <span className="font-bold text-neutral-700 flex items-center gap-1.5">
              <Building className="w-4 h-4 text-emerald-600" />
              <span>현재 설정된 보내는 분:</span>
            </span>
            <span className="font-extrabold text-neutral-900 bg-white px-2.5 py-1 rounded-md border border-neutral-300 shadow-2xs flex items-center gap-1.5">
              {commonSenderName ? (
                <>
                  <span>{commonSenderName}</span>
                  {commonSenderPhone && (
                    <span className="text-neutral-500 font-semibold text-xs">({commonSenderPhone})</span>
                  )}
                </>
              ) : (
                <span className="text-amber-700 font-bold">미설정 (입력 필요)</span>
              )}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsBatchSenderModalOpen(true)}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-900 bg-white hover:bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-300 transition-colors flex items-center gap-1 cursor-pointer shadow-2xs"
          >
            <span>✏️ 보내는 분 전체 일괄 변경</span>
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="inline-flex p-1 bg-neutral-100 rounded-lg text-xs sm:text-sm font-medium self-start">
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={`px-3 py-2.5 sm:py-1.5 rounded-md ${
                filterMode === 'all' ? 'bg-white font-bold text-neutral-900 shadow-2xs' : 'text-neutral-600'
              }`}
            >
              전체 ({totalCount}명)
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('invalid')}
              className={`px-3 py-2.5 sm:py-1.5 rounded-md flex items-center gap-1 ${
                filterMode === 'invalid' ? 'bg-white font-bold text-neutral-900 shadow-2xs' : 'text-neutral-600'
              }`}
            >
              <span>확인 필요</span>
              {invalidItems.length > 0 && (
                <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
              )}
            </button>
          </div>

          <div className="relative sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="이름, 전화번호 검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm bg-neutral-50 border border-neutral-300 rounded-lg focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-neutral-900"
            />
          </div>
        </div>
      </div>

      {/* VIEW MODE 1: 건바이건 1:1 대조 (Side-by-Side Split View per Item) */}
      {viewMode === 'split' && (
        <div className="space-y-5">
          {filteredItems.map((item, index) => (
            <div
              key={item.id}
              className={`bg-white border-2 rounded-2xl p-5 sm:p-6 shadow-sm transition-all space-y-4 ${
                !item.validation.isValid
                  ? 'border-amber-300 bg-amber-50/15'
                  : 'border-neutral-200 hover:border-neutral-300'
              }`}
            >
              {/* Row Header */}
              <div className="flex items-center justify-between gap-3 border-b border-neutral-100 pb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-8 h-8 shrink-0 rounded-lg bg-neutral-900 text-white font-bold text-base flex items-center justify-center">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <span className="text-xs text-neutral-500 font-semibold block truncate">
                      {index + 1}번 배송건 1:1 원본 대조
                    </span>
                    <strong className="text-lg sm:text-xl font-extrabold text-neutral-900">
                      {item.recipientName || '수령인 성함 입력 필요'}
                    </strong>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenCompare(item.id)}
                    className="px-3 py-2 text-xs font-bold whitespace-nowrap text-emerald-900 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                    title="전체화면 돋보기 대조기 열기"
                  >
                    <Maximize2 className="w-3.5 h-3.5 text-emerald-700" />
                    <span><span className="hidden sm:inline">돋보기 </span>확대</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => copyRowText(item)}
                    className="p-2 text-neutral-500 hover:text-neutral-800 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors flex items-center gap-1 text-xs font-semibold"
                    title="전체 주소 복사"
                  >
                    {copiedTooltip === item.id ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span className="hidden sm:inline text-emerald-600">복사됨</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span className="hidden sm:inline">복사</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    className="p-2 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="이 주소 삭제"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Warning if invalid */}
              {!item.validation.isValid && item.validation.errors.length > 0 && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs sm:text-sm text-amber-900 flex items-center gap-2 font-medium">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>확인이 필요합니다: {item.validation.errors.join(', ')}</span>
                </div>
              )}

              {/* 1:1 Side-by-Side Comparison Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                {/* LEFT: Cropped Original Handwriting / Receipt Slice (5 cols) */}
                <div className="lg:col-span-5 bg-neutral-900 rounded-xl p-3.5 border border-neutral-800 flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between text-xs text-neutral-300">
                    <span className="font-extrabold text-emerald-400 flex items-center gap-1.5">
                      <Crop className="w-4 h-4 text-emerald-400" />
                      <span>{index + 1}번 건 원본 사진 크롭</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOpenCompare(item.id)}
                      className="text-xs font-bold text-neutral-300 hover:text-white bg-neutral-800 hover:bg-neutral-700 px-2.5 py-2 rounded transition-colors"
                    >
                      전체보기 🔍
                    </button>
                  </div>

                  {/* Guaranteed Canvas-Cropped Snippet */}
                  <div className="flex-1 min-h-[140px] max-h-[220px] flex items-center justify-center">
                    <CroppedSnippetView
                      imageUrl={item.sourceImagePreview || item.cropPreviewUrl}
                      box={item.boundingBox}
                      alt={`${index + 1}번 건 손글씨 근거`}
                      itemNumber={index + 1}
                      className="w-full h-full min-h-[130px] max-h-[210px] p-2"
                      onOpenInspect={() => handleOpenCompare(item.id)}
                    />
                  </div>

                  <p className="text-xs text-neutral-400 text-center">
                    <span className="lg:hidden">👆 위 사진의 글씨를 확인하고, 아래 입력칸의 오타를 바로 수정하세요.</span>
                    <span className="hidden lg:inline">👈 왼쪽 사진의 글씨를 확인하고, 오른쪽 입력칸의 오타를 바로 수정하세요.</span>
                  </p>
                </div>

                {/* RIGHT: Real-Time Editable Form Fields (7 cols) */}
                <div className="lg:col-span-7 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 mb-1 flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-neutral-500" />
                        <span>받는 분 성함</span>
                      </label>
                      <input
                        type="text"
                        value={item.recipientName}
                        onChange={(e) => onUpdateItem(item.id, { recipientName: e.target.value })}
                        placeholder="성함 입력"
                        className="w-full px-3 py-2 text-base font-bold text-neutral-900 bg-neutral-50 border border-neutral-300 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-neutral-700 mb-1 flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-neutral-500" />
                        <span>받는 분 전화번호</span>
                      </label>
                      <input
                        type="text"
                        value={item.recipientPhone}
                        onChange={(e) => onUpdateItem(item.id, { recipientPhone: e.target.value })}
                        onBlur={(e) => handlePhoneBlur(item.id, 'recipientPhone', e.target.value)}
                        placeholder="예: 010-1234-5678"
                        className="w-full px-3 py-2 text-base font-bold text-neutral-900 bg-neutral-50 border border-neutral-300 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-700 mb-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-neutral-500" />
                      <span>배송지 주소 (상세주소 포함)</span>
                    </label>
                    <textarea
                      rows={1}
                      ref={(el) => autoGrow(el)}
                      onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                      value={item.recipientAddress}
                      onChange={(e) => onUpdateItem(item.id, { recipientAddress: e.target.value.replace(/\n/g, ' ') })}
                      placeholder="도로명/지번 주소 및 상세주소"
                      className="w-full px-3 py-2 text-sm sm:text-base font-semibold text-neutral-900 bg-neutral-50 border border-neutral-300 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-900 resize-none overflow-hidden block"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-xs font-medium text-neutral-600 mb-1">
                        보내는 곳 / 상호
                      </label>
                      <input
                        type="text"
                        value={item.senderName}
                        onChange={(e) => onUpdateItem(item.id, { senderName: e.target.value })}
                        placeholder="발송처"
                        className="w-full px-3 py-1.5 text-xs sm:text-sm font-semibold text-neutral-800 bg-white border border-neutral-300 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-neutral-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-600 mb-1">
                        배송 비고 / 메모
                      </label>
                      <input
                        type="text"
                        value={item.notes}
                        onChange={(e) => onUpdateItem(item.id, { notes: e.target.value })}
                        placeholder="비고"
                        className="w-full px-3 py-1.5 text-xs sm:text-sm text-neutral-800 bg-neutral-50 border border-neutral-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-neutral-900"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {filteredItems.length === 0 && (
            <div className="p-12 text-center bg-white rounded-2xl border border-neutral-200">
              <p className="text-base text-neutral-500">표시할 주소 데이터가 없습니다.</p>
            </div>
          )}
        </div>
      )}

      {/* VIEW MODE 2: Large Cards (Designed for 50+ Users & Mobile) */}
      {viewMode === 'cards' && (
        <div className="space-y-4">
          {filteredItems.map((item, index) => (
            <div
              key={item.id}
              className={`bg-white border-2 rounded-2xl p-5 sm:p-6 shadow-sm transition-all space-y-4 ${
                !item.validation.isValid
                  ? 'border-amber-300 bg-amber-50/20'
                  : 'border-neutral-200 hover:border-neutral-300'
              }`}
            >
              {/* Card Header */}
              <div className="flex items-center justify-between gap-3 border-b border-neutral-100 pb-3">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-neutral-900 text-white font-bold text-base flex items-center justify-center">
                    {index + 1}
                  </span>
                  <div>
                    <span className="text-xs text-neutral-500 font-semibold block">받는 분 (고객님)</span>
                    <strong className="text-lg sm:text-xl font-extrabold text-neutral-900">
                      {item.recipientName || '성함 입력 필요'}
                    </strong>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyRowText(item)}
                    className="p-2 text-neutral-500 hover:text-neutral-800 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors flex items-center gap-1 text-xs font-semibold"
                    title="전체 주소 복사"
                  >
                    {copiedTooltip === item.id ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span className="hidden sm:inline text-emerald-600">복사됨</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span className="hidden sm:inline">복사</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    className="p-2 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="이 주소 삭제"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Warning if invalid */}
              {!item.validation.isValid && item.validation.errors.length > 0 && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs sm:text-sm text-amber-900 flex items-center gap-2 font-medium">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    확인이 필요합니다:{' '}
                    {item.validation.errors.join(', ')}
                  </span>
                </div>
              )}

              {/* Cropped Handwriting / Document Evidence Preview */}
              {showCropPreviews && (item.cropPreviewUrl || item.sourceImagePreview) && (
                <div className="bg-neutral-900 rounded-xl p-3 border border-neutral-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-400">
                      <Crop className="w-3.5 h-3.5" />
                      <span>원본 사진 추출 근거 (손글씨/송장 대조)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenCompare(item.id)}
                      className="text-xs font-bold text-white bg-neutral-800 hover:bg-neutral-700 px-2.5 py-1 rounded-md flex items-center gap-1 border border-neutral-700 transition-colors"
                      title="전체 사진과 나란히 확대 대조"
                    >
                      <Maximize2 className="w-3 h-3 text-emerald-400" />
                      <span>확대 대조하기</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-center p-1">
                    <CroppedSnippetView
                      imageUrl={item.sourceImagePreview || item.cropPreviewUrl}
                      box={item.boundingBox}
                      alt={`${index + 1}번 건 수기 근거`}
                      itemNumber={index + 1}
                      className="w-full min-h-[120px] max-h-[190px] p-2"
                      onOpenInspect={() => handleOpenCompare(item.id)}
                    />
                  </div>
                </div>
              )}

              {/* Big, Touchable Form Fields for 50+ Users */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* 1. Recipient Name */}
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-neutral-700 mb-1 flex items-center gap-1">
                    <User className="w-4 h-4 text-neutral-500" />
                    <span>받는 사람 성함</span>
                  </label>
                  <input
                    type="text"
                    value={item.recipientName}
                    onChange={(e) => onUpdateItem(item.id, { recipientName: e.target.value })}
                    placeholder="성함 입력"
                    className="w-full px-3.5 py-2.5 text-base sm:text-lg font-bold text-neutral-900 bg-neutral-50 border border-neutral-300 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-900"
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
                    value={item.recipientPhone}
                    onChange={(e) => onUpdateItem(item.id, { recipientPhone: e.target.value })}
                    onBlur={(e) => handlePhoneBlur(item.id, 'recipientPhone', e.target.value)}
                    placeholder="예: 010-1234-5678"
                    className="w-full px-3.5 py-2.5 text-base sm:text-lg font-bold text-neutral-900 bg-neutral-50 border border-neutral-300 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-900"
                  />
                </div>

                {/* 3. Recipient Address (Spans Full Width) */}
                <div className="sm:col-span-2">
                  <label className="block text-xs sm:text-sm font-bold text-neutral-700 mb-1 flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-neutral-500" />
                    <span>배송지 주소 (상세주소 포함)</span>
                  </label>
                  <textarea
                    rows={1}
                    ref={(el) => autoGrow(el)}
                    onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                    value={item.recipientAddress}
                    onChange={(e) => onUpdateItem(item.id, { recipientAddress: e.target.value.replace(/\n/g, ' ') })}
                    placeholder="도로명 또는 지번 주소"
                    className="w-full px-3.5 py-2.5 text-base sm:text-lg text-neutral-900 bg-neutral-50 border border-neutral-300 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-900 resize-none overflow-hidden block font-medium"
                  />
                </div>

                {/* 4. Sender Info (Name & Phone) */}
                <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-neutral-50/80 border border-neutral-200/90 rounded-xl">
                  <div>
                    <label className="block text-xs font-bold text-neutral-700 mb-1 flex items-center gap-1">
                      <Package className="w-3.5 h-3.5 text-neutral-500" />
                      <span>보내는 분 (성명/상호)</span>
                    </label>
                    <input
                      type="text"
                      value={item.senderName}
                      onChange={(e) => onUpdateItem(item.id, { senderName: e.target.value })}
                      placeholder="예: 나주 배 판매장"
                      className="w-full px-3 py-2 text-sm font-semibold text-neutral-900 bg-white border border-neutral-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-neutral-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-neutral-700 mb-1 flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-neutral-500" />
                      <span>보내는 분 전화번호</span>
                    </label>
                    <input
                      type="text"
                      value={item.senderPhone}
                      onChange={(e) => onUpdateItem(item.id, { senderPhone: e.target.value })}
                      onBlur={(e) => handlePhoneBlur(item.id, 'senderPhone', e.target.value)}
                      placeholder="예: 010-1234-5678"
                      className="w-full px-3 py-2 text-sm font-semibold text-neutral-900 bg-white border border-neutral-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-neutral-900"
                    />
                  </div>
                </div>

                {/* 5. Notes / Item Description */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-neutral-600 mb-1">
                    배송 요청 / 상품 메모
                  </label>
                  <input
                    type="text"
                    value={item.notes}
                    onChange={(e) => onUpdateItem(item.id, { notes: e.target.value })}
                    placeholder="예: 선물용 5kg 1박스 / 문 앞 배송"
                    className="w-full px-3 py-2 text-sm text-neutral-800 bg-neutral-50 border border-neutral-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-900"
                  />
                </div>
              </div>
            </div>
          ))}

          {filteredItems.length === 0 && (
            <div className="p-12 text-center bg-white rounded-2xl border border-neutral-200">
              <p className="text-base text-neutral-500">표시할 주소 데이터가 없습니다.</p>
            </div>
          )}
        </div>
      )}

      {/* VIEW MODE 2: Multi-Column Table View (Desktop lovers) */}
      {viewMode === 'table' && (
        <div className="bg-white border-2 border-neutral-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-100 text-neutral-800 font-bold">
                  <th className="px-3 py-3 text-center w-12 border-r border-neutral-200">No.</th>
                  <th className="px-3 py-3 text-center border-r border-neutral-200 bg-emerald-50 w-24">
                    <span className="flex items-center justify-center gap-1">
                      <Crop className="w-3.5 h-3.5 text-emerald-700" />
                      <span>근거 사진</span>
                    </span>
                  </th>
                  <th className="px-3 py-3 text-center border-r border-neutral-200 bg-slate-100 w-28">보내는 곳</th>
                  <th className="px-3 py-3 text-center border-r border-neutral-200 bg-slate-100 w-32">보내는 분 전화</th>
                  <th className="px-3 py-3 text-center border-r border-neutral-200 bg-blue-50 w-28">받는 분</th>
                  <th className="px-3 py-3 text-center border-r border-neutral-200 bg-blue-50 w-32">받는 분 전화</th>
                  <th className="px-4 py-3 text-left border-r border-neutral-200 bg-blue-50">배송 주소 (상세)</th>
                  <th className="px-3 py-3 text-left border-r border-neutral-200 w-36">비고</th>
                  <th className="px-3 py-3 text-center w-14">삭제</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {filteredItems.map((item, index) => (
                  <tr key={item.id} className="hover:bg-neutral-50/70 transition-colors">
                    <td className="px-3 py-3 text-center font-bold text-neutral-600 border-r border-neutral-200">
                      {index + 1}
                    </td>

                    {/* Evidence Cropped Thumbnail */}
                    <td className="p-1.5 border-r border-neutral-200 text-center">
                      <div className="flex items-center justify-center">
                        <CroppedSnippetView
                          imageUrl={item.sourceImagePreview || item.cropPreviewUrl}
                          box={item.boundingBox}
                          alt="근거 사진"
                          className="w-20 h-9"
                          onOpenInspect={() => handleOpenCompare(item.id)}
                        />
                      </div>
                    </td>

                    <td className="p-1.5 border-r border-neutral-200">
                      <input
                        type="text"
                        value={item.senderName}
                        onChange={(e) => onUpdateItem(item.id, { senderName: e.target.value })}
                        className="w-full px-2 py-1.5 text-sm bg-transparent rounded hover:bg-neutral-100 focus:bg-white"
                        placeholder="발송처"
                      />
                    </td>
                    <td className="p-1.5 border-r border-neutral-200">
                      <input
                        type="text"
                        value={item.senderPhone}
                        onChange={(e) => onUpdateItem(item.id, { senderPhone: e.target.value })}
                        onBlur={(e) => handlePhoneBlur(item.id, 'senderPhone', e.target.value)}
                        className="w-full px-2 py-1.5 text-sm bg-transparent rounded hover:bg-neutral-100 focus:bg-white"
                        placeholder="010-XXXX-XXXX"
                      />
                    </td>
                    <td className="p-1.5 border-r border-neutral-200">
                      <input
                        type="text"
                        value={item.recipientName}
                        onChange={(e) => onUpdateItem(item.id, { recipientName: e.target.value })}
                        className="w-full px-2 py-1.5 text-sm font-bold text-neutral-900 bg-transparent rounded hover:bg-neutral-100 focus:bg-white"
                        placeholder="수령인"
                      />
                    </td>
                    <td className="p-1.5 border-r border-neutral-200">
                      <input
                        type="text"
                        value={item.recipientPhone}
                        onChange={(e) => onUpdateItem(item.id, { recipientPhone: e.target.value })}
                        onBlur={(e) => handlePhoneBlur(item.id, 'recipientPhone', e.target.value)}
                        className="w-full px-2 py-1.5 text-sm font-bold text-neutral-900 bg-transparent rounded hover:bg-neutral-100 focus:bg-white"
                        placeholder="010-XXXX-XXXX"
                      />
                    </td>

                    {/* Address with instant Hover Tooltip */}
                    <td className="p-1.5 border-r border-neutral-200">
                      <textarea
                        rows={1}
                        ref={(el) => autoGrow(el)}
                        onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                        value={item.recipientAddress}
                        onChange={(e) => onUpdateItem(item.id, { recipientAddress: e.target.value.replace(/\n/g, ' ') })}
                        className="w-full min-w-[14rem] px-2 py-1.5 text-sm text-neutral-900 bg-transparent rounded hover:bg-neutral-100 focus:bg-white resize-none overflow-hidden block"
                        placeholder="상세 주소"
                      />
                    </td>

                    <td className="p-1.5 border-r border-neutral-200">
                      <input
                        type="text"
                        value={item.notes}
                        onChange={(e) => onUpdateItem(item.id, { notes: e.target.value })}
                        className="w-full px-2 py-1.5 text-sm text-neutral-700 bg-transparent rounded hover:bg-neutral-100 focus:bg-white"
                        placeholder="배송 메모"
                        title={item.notes}
                      />
                    </td>
                    <td className="px-2 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => onDeleteItem(item.id)}
                        className="p-1.5 text-neutral-400 hover:text-red-600 rounded"
                        title="삭제"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Giant Bottom Next Action Button (Easy for Thumb / Mobile / 50+) */}
      {items.length > 0 && (
        <div className="pt-4">
          <button
            type="button"
            onClick={onProceedToDispatch}
            className="w-full py-5 rounded-2xl text-xl sm:text-2xl font-extrabold text-white bg-neutral-900 hover:bg-neutral-800 active:scale-99 transition-all shadow-xl flex items-center justify-center gap-3 cursor-pointer"
          >
            <span>3단계 가기 (총 {items.length}건)</span>
            <ArrowRight className="w-6 h-6" />
          </button>
        </div>
      )}

      {/* Evidence Cross-Check Side-by-Side Modal */}
      <EvidenceCompareModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        items={filteredItems.length > 0 ? filteredItems : items}
        currentItemId={selectedCompareItemId}
        onSelectItemId={(id) => setSelectedCompareItemId(id)}
        onUpdateItem={onUpdateItem}
      />

      {/* Batch Sender Input Modal */}
      <BatchSenderModal
        isOpen={isBatchSenderModalOpen}
        onClose={() => setIsBatchSenderModalOpen(false)}
        onApply={(name, phone) => onBatchApplySender(name, phone)}
        initialSenderName={commonSenderName}
        initialSenderPhone={commonSenderPhone}
        defaultStoreName={defaultStoreName}
        totalCount={items.length}
      />
    </div>
  );
};
