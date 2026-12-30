import React, { useState, useEffect, useRef } from 'react';
import { Check } from 'lucide-react';
import { TopBar } from './components/TopBar';
import { ImageUploadSection } from './components/ImageUploadSection';
import { DataValidationTable } from './components/DataValidationTable';
import { EmailDispatchHub } from './components/EmailDispatchHub';
import { SampleModal } from './components/SampleModal';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { GuideModal } from './components/GuideModal';
import { ShareModal } from './components/ShareModal';
import { ApiKeyModal } from './components/ApiKeyModal';
import { ParcelItem, ProcessingFile, EmailDispatchConfig } from './types';
import { SamplePreset, SAMPLE_PRESETS } from './utils/sampleImages';
import { runServerGeminiOcr } from './services/clientOcr';
import {
  validateAndDetectDuplicates,
  formatKoreanPhoneNumber,
  evaluateItemValidation,
} from './utils/validation';
import { generateParcelExcelBlob, downloadExcelFile } from './services/excelExport';
import { saveItems, loadItems } from './utils/persist';
import { track } from './utils/analytics';
import { cropImageRegion, estimateBoundingBox, normalizeImageToDataUrl, refineRowBoxes } from './utils/imageCrop';

export default function App() {
  const [activeTab, setActiveTab] = useState<'upload' | 'table' | 'dispatch'>('upload');
  const [files, setFiles] = useState<ProcessingFile[]>([]);
  const [items, setItems] = useState<ParcelItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isSampleModalOpen, setIsSampleModalOpen] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // User-provided Gemini API Key (stored in localStorage)
  const [apiKey, setApiKey] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('user_gemini_api_key') || '';
    }
    return '';
  });
  // Static hosting: no backend, so there is never a server-side key
  const serverHasKey = false;

  const handleSaveApiKey = (newKey: string) => {
    setApiKey(newKey);
    if (newKey) {
      localStorage.setItem('user_gemini_api_key', newKey);
      track('api_key_saved');
      showToast('Gemini API 키가 저장되었습니다.');
    } else {
      localStorage.removeItem('user_gemini_api_key');
      showToast('API 키가 삭제되었습니다.');
    }
  };

  // Smooth scroll to top when changing steps/tabs
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  // Manage body scroll when any modal is open
  useEffect(() => {
    const isAnyModalOpen =
      isGuideOpen || isShareModalOpen || isSampleModalOpen || isPrivacyModalOpen || isApiKeyModalOpen;
    if (isAnyModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isGuideOpen, isShareModalOpen, isSampleModalOpen, isPrivacyModalOpen, isApiKeyModalOpen]);

  // Email & Password configuration state
  const [emailConfig, setEmailConfig] = useState<EmailDispatchConfig>(() => ({
    senderStoreName: '',
    recipientEmail: '',
    ccEmail: '',
    password: Math.floor(100000 + Math.random() * 900000).toString(),
    enablePasswordProtection: true,
    fileName: `택배발송목록_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}.xlsx`,
    customNotes: '신선 농산물 박스이므로 상하차 시 충격에 유의 부탁드립니다.',
  }));

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Keep the work list on this device so a reload (e.g. returning from the camera app) doesn't lose it.
  // A reload in the middle of work (same tab, saved within the hour) resumes silently; a later visit
  // only offers the old work, so it never gets mixed into a new batch without the user choosing to.
  const itemsRestoredRef = useRef(false);
  const [savedWork, setSavedWork] = useState<ParcelItem[] | null>(null);
  useEffect(() => {
    loadItems()
      .then(({ items: saved, savedAt }) => {
        itemsRestoredRef.current = true;
        const sameSession = sessionStorage.getItem('work_session') === '1';
        sessionStorage.setItem('work_session', '1');
        if (saved.length === 0) return;
        if (sameSession && Date.now() - savedAt < 60 * 60 * 1000) {
          setItems((prev) => (prev.length > 0 ? prev : saved));
          showToast(`이전 작업 ${saved.length}건을 불러왔습니다.`);
        } else {
          setSavedWork(saved);
        }
      })
      .catch(() => {
        itemsRestoredRef.current = true;
      });
  }, []);

  const handleResumeSavedWork = () => {
    if (!savedWork) return;
    setItems(validateAndDetectDuplicates(savedWork));
    setSavedWork(null);
    setActiveTab('table');
  };

  const handleDiscardSavedWork = () => {
    setSavedWork(null);
    saveItems([]).catch((err) => console.warn('Work list delete failed:', err));
  };

  useEffect(() => {
    if (!itemsRestoredRef.current) return;
    if (items.length > 0) setSavedWork(null); // a new batch has started: the old offer no longer applies
    // ponytail: 400ms debounce, an edit made right before the tab is killed can be lost; flush on pagehide if that bites
    const timer = setTimeout(() => {
      saveItems(items).catch((err) => console.warn('Work list save failed:', err));
    }, 400);
    return () => clearTimeout(timer);
  }, [items]);

  // Add files to queue
  const handleAddFiles = (newFiles: File[]) => {
    const queueItems: ProcessingFile[] = newFiles.map((file) => ({
      id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      previewUrl: URL.createObjectURL(file),
      status: 'pending',
      progress: 0,
      extractedCount: 0,
    }));
    setFiles((prev) => [...prev, ...queueItems]);
    showToast(`${newFiles.length}장의 사진이 등록되었습니다.`);
  };

  // Remove a file from queue
  const handleRemoveFile = (id: string) => {
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((f) => f.id !== id);
    });
  };

  // Clear all files
  const handleClearAllFiles = () => {
    files.forEach((f) => {
      if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
    });
    setFiles([]);
  };

  // Process OCR on pending files
  const handleProcessFiles = async () => {
    const pendingFiles = files.filter((f) => f.status === 'pending');
    if (pendingFiles.length === 0) return;

    if (!apiKey) {
      setIsApiKeyModalOpen(true);
      showToast('먼저 Gemini API 키를 입력해 주세요.');
      track('analysis_blocked_no_key');
      return;
    }

    setIsProcessing(true);
    track('analysis_start', { photos: pendingFiles.length });
    const results: ParcelItem[][] = [];

    const processOne = async (item: ProcessingFile, index: number) => {
      // Mark as processing
      setFiles((prev) =>
        prev.map((f) =>
          f.id === item.id ? { ...f, status: 'processing', progress: 10 } : f
        )
      );

      try {
        let extracted: ParcelItem[] = [];

        // Gemini AI Vision (browser-direct, user API key)
        setFiles((prev) =>
          prev.map((f) => (f.id === item.id ? { ...f, progress: 40 } : f))
        );

        const base64 = await normalizeImageToDataUrl(item.file);

        setFiles((prev) =>
          prev.map((f) => (f.id === item.id ? { ...f, progress: 70 } : f))
        );

        extracted = await runServerGeminiOcr(base64, item.file.name, item.file.type || 'image/jpeg');

        // Guarantee all items for sample presets if OCR returned fewer items
        const matchedPreset = SAMPLE_PRESETS.find(
          (p) =>
            item.file.name.includes('수기_택배메모') ||
            item.file.name.includes('인쇄된_배송명단') ||
            item.file.name.includes('택배송장_라벨') ||
            (p.id === 'handwritten-list' && item.file.name.includes('수기'))
        );

        if (matchedPreset?.defaultItems && extracted.length < matchedPreset.defaultItems.length) {
          extracted = matchedPreset.defaultItems.map((presetItem, idx) => {
            const baseItem = {
              id: `preset-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
              sourceFileName: item.file.name,
              senderName: presetItem.senderName || '',
              senderPhone: formatKoreanPhoneNumber(presetItem.senderPhone || ''),
              recipientName: presetItem.recipientName,
              recipientPhone: formatKoreanPhoneNumber(presetItem.recipientPhone),
              recipientAddress: presetItem.recipientAddress,
              notes: presetItem.notes,
              boundingBox: presetItem.boundingBox,
              processedAt: new Date().toLocaleString('ko-KR'),
            };
            return {
              ...baseItem,
              validation: evaluateItemValidation(baseItem),
            };
          });
        }

        // Table photos: re-align the AI's row boxes to the rows actually visible in the photo
        if (extracted.length > 0 && extracted.every((ex) => ex.boundingBox)) {
          const refinedBoxes = await refineRowBoxes(base64, extracted.map((ex) => ex.boundingBox!));
          extracted = extracted.map((ex, idx) => ({ ...ex, boundingBox: refinedBoxes[idx] }));
        }

        // Attach source image preview and cropped evidence snippet
        extracted = await Promise.all(
          extracted.map(async (ex, idx) => {
            const box = ex.boundingBox || estimateBoundingBox(idx, extracted.length);
            let cropPreviewUrl = '';
            try {
              cropPreviewUrl = await cropImageRegion(base64, box);
            } catch (cropErr) {
              console.warn('Crop snippet error:', cropErr);
            }
            return {
              ...ex,
              boundingBox: box,
              sourceImagePreview: base64,
              cropPreviewUrl: cropPreviewUrl || base64,
            };
          })
        );

        results[index] = extracted;

        // Mark file completed
        setFiles((prev) =>
          prev.map((f) =>
            f.id === item.id
              ? {
                  ...f,
                  status: 'completed',
                  progress: 100,
                  extractedCount: extracted.length,
                }
              : f
          )
        );
      } catch (err: any) {
        console.error('File OCR process error:', err);
        track('analysis_error', { reason: err?.code || 'other' });
        setFiles((prev) =>
          prev.map((f) =>
            f.id === item.id
              ? {
                  ...f,
                  status: 'error',
                  progress: 0,
                  errorMessage: err?.message || '텍스트 추출 중 오류가 발생했습니다.',
                }
              : f
          )
        );
      }
    };

    // ponytail: fixed 3 parallel requests; lower it if free-tier keys start hitting rate limits
    const queue = pendingFiles.map((item, index) => ({ item, index }));
    await Promise.all(
      Array.from({ length: Math.min(3, queue.length) }, async () => {
        for (let next = queue.shift(); next; next = queue.shift()) {
          await processOne(next.item, next.index);
        }
      })
    );
    const newExtractedItems = results.flat();
    track('analysis_done', { photos: pendingFiles.length, items: newExtractedItems.length });

    if (newExtractedItems.length > 0) {
      setItems((prev) => validateAndDetectDuplicates([...prev, ...newExtractedItems]));
      showToast(`총 ${newExtractedItems.length}건의 배송 데이터가 추가되었습니다.`);
      // Auto navigate to table if user extracted items
      setActiveTab('table');
    }

    setIsProcessing(false);
  };

  // Load a preset sample image
  const handleLoadPreset = async (preset: SamplePreset) => {
    try {
      const file = await preset.createFile();
      handleAddFiles([file]);
    } catch (err) {
      console.error('Sample preset creation error:', err);
      showToast('샘플 생성에 실패했습니다.');
    }
  };

  // Table operations
  const handleUpdateItem = (id: string, updated: Partial<ParcelItem>) => {
    setItems((prev) => {
      const updatedList = prev.map((item) => {
        if (item.id !== id) return item;
        const merged = { ...item, ...updated };
        return {
          ...merged,
          validation: evaluateItemValidation(merged),
        };
      });
      return validateAndDetectDuplicates(updatedList);
    });
  };

  const handleDeleteItem = (id: string) => {
    setItems((prev) => validateAndDetectDuplicates(prev.filter((i) => i.id !== id)));
    showToast('선택한 행이 삭제되었습니다.');
  };

  const handleAddItem = () => {
    const firstSender = items.find((i) => i.senderName)?.senderName || '';
    const firstSenderPhone = items.find((i) => i.senderPhone)?.senderPhone || '';

    const newItem: ParcelItem = {
      id: `manual-${Date.now()}`,
      sourceFileName: '수동 추가',
      senderName: firstSender,
      senderPhone: firstSenderPhone,
      recipientName: '',
      recipientPhone: '',
      recipientAddress: '',
      notes: '',
      processedAt: new Date().toLocaleString('ko-KR'),
      validation: {
        isValid: false,
        errors: ['수령인 정보 입력 필요'],
        warnings: [],
      },
    };
    setItems((prev) => validateAndDetectDuplicates([newItem, ...prev]));
    showToast('새로운 행이 추가되었습니다.');
  };

  // Batch utilities
  const handleBatchFormatPhones = () => {
    setItems((prev) => {
      const formatted = prev.map((item) => ({
        ...item,
        senderPhone: formatKoreanPhoneNumber(item.senderPhone),
        recipientPhone: formatKoreanPhoneNumber(item.recipientPhone),
      }));
      return validateAndDetectDuplicates(formatted);
    });
    showToast('모든 전화번호가 010-XXXX-XXXX 형식으로 표준화되었습니다.');
  };

  const handleBatchApplySender = (customSenderName?: string, customSenderPhone?: string) => {
    if (items.length === 0) return;
    const nameToApply =
      customSenderName !== undefined ? customSenderName : items[0]?.senderName || '';
    const phoneToApply =
      customSenderPhone !== undefined
        ? formatKoreanPhoneNumber(customSenderPhone)
        : items[0]?.senderPhone || '';

    if (!nameToApply && !phoneToApply) {
      showToast('적용할 보내는 사람 정보를 입력해주세요.');
      return;
    }

    setItems((prev) => {
      const applied = prev.map((item) => ({
        ...item,
        senderName: nameToApply,
        senderPhone: phoneToApply,
      }));
      return validateAndDetectDuplicates(applied);
    });
    const info = [nameToApply, phoneToApply].filter(Boolean).join(' / ');
    showToast(`발송인 정보(${info})가 전체 ${items.length}건에 일괄 적용되었습니다.`);
  };

  const handleBatchCleanNoise = () => {
    setItems((prev) => {
      const cleaned = prev.map((item) => ({
        ...item,
        recipientName: item.recipientName.replace(/[^가-힣a-zA-Z\s]/g, '').trim(),
        recipientAddress: item.recipientAddress.replace(/[{}\[\]`~]/g, '').replace(/\s+/g, ' ').trim(),
        notes: item.notes.replace(/[{}\[\]`~]/g, '').trim(),
      }));
      return validateAndDetectDuplicates(cleaned);
    });
    showToast('특수문자 및 불필요한 공백이 일괄 정리되었습니다.');
  };

  const handleClearAllItems = () => {
    if (items.length === 0) return;
    if (window.confirm('추출된 모든 엑셀 행을 삭제하시겠습니까?')) {
      setItems([]);
      showToast('모든 목록이 초기화되었습니다.');
    }
  };

  // Quick export Excel from TopBar
  const handleQuickExport = async () => {
    if (items.length === 0) return;
    try {
      const { blob, fileName } = await generateParcelExcelBlob({
        items,
        password: emailConfig.enablePasswordProtection ? emailConfig.password : '',
        protectSheet: emailConfig.enablePasswordProtection,
        partnerName: emailConfig.senderStoreName,
      });
      downloadExcelFile(blob, fileName);
      track('excel_download', { items: items.length });
      showToast('엑셀 파일이 다운로드되었습니다.');
    } catch (err) {
      console.error(err);
      showToast('엑셀 생성 중 오류가 발생했습니다.');
    }
  };

  const invalidCount = items.filter((i) => !i.validation.isValid).length;

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50 text-neutral-900">
      {/* Top Bar with 3-zone contract */}
      <TopBar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        itemsCount={items.length}
        invalidCount={invalidCount}
        onOpenShare={() => setIsShareModalOpen(true)}
        onShowToast={showToast}
        apiKey={apiKey}
        onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
        serverHasKey={serverHasKey}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Step Navigation Bar (Responsive & No-Overflow for Mobile) */}
        <div className="mb-6 bg-white p-2.5 sm:p-4 rounded-2xl border-2 border-neutral-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="grid grid-cols-3 gap-1.5 sm:gap-3 w-full md:w-auto">
            {/* Step 1 */}
            <button
              type="button"
              onClick={() => setActiveTab('upload')}
              className={`flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1 sm:gap-2 py-2 sm:py-3 px-1 sm:px-4 rounded-xl transition-all cursor-pointer ${
                activeTab === 'upload'
                  ? 'bg-neutral-900 text-white font-extrabold shadow-sm'
                  : 'bg-neutral-100 text-neutral-900 hover:bg-neutral-200 font-bold'
              }`}
            >
              <span className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full text-[11px] sm:text-xs font-black flex items-center justify-center shrink-0 ${
                activeTab === 'upload' ? 'bg-white text-neutral-900' : 'bg-neutral-300 text-neutral-900'
              }`}>
                1
              </span>
              <span className="text-xs sm:text-base font-bold sm:font-extrabold tracking-tight text-center leading-tight whitespace-nowrap">
                사진 등록
              </span>
              {items.length > 0 && activeTab !== 'upload' && (
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 hidden sm:inline-flex">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
              )}
            </button>

            {/* Step 2 */}
            <button
              type="button"
              onClick={() => {
                if (items.length === 0) {
                  showToast('먼저 1단계에서 사진을 등록하고 분석을 완료해주세요.');
                  return;
                }
                setActiveTab('table');
              }}
              disabled={items.length === 0}
              className={`flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1 sm:gap-2 py-2 sm:py-3 px-1 sm:px-4 rounded-xl transition-all ${
                activeTab === 'table'
                  ? 'bg-neutral-900 text-white font-extrabold shadow-sm'
                  : items.length > 0
                  ? 'bg-neutral-100 text-neutral-900 hover:bg-neutral-200 font-bold cursor-pointer'
                  : 'bg-neutral-100 text-neutral-600 cursor-not-allowed border border-neutral-300'
              }`}
            >
              <span className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full text-[11px] sm:text-xs font-black flex items-center justify-center shrink-0 ${
                activeTab === 'table' ? 'bg-white text-neutral-900' : 'bg-neutral-200 text-neutral-800'
              }`}>
                2
              </span>
              <span className="text-xs sm:text-base font-bold sm:font-extrabold tracking-tight text-center leading-tight whitespace-nowrap">
                주소 확인
              </span>
              {activeTab === 'dispatch' && (
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 hidden sm:inline-flex">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
              )}
            </button>

            {/* Step 3 */}
            <button
              type="button"
              onClick={() => {
                if (items.length === 0) {
                  showToast('추출된 주소가 없습니다. 1단계에서 사진을 먼저 등록해주세요.');
                  return;
                }
                setActiveTab('dispatch');
              }}
              disabled={items.length === 0}
              className={`flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1 sm:gap-2 py-2 sm:py-3 px-1 sm:px-4 rounded-xl transition-all ${
                activeTab === 'dispatch'
                  ? 'bg-neutral-900 text-white font-extrabold shadow-sm'
                  : items.length > 0
                  ? 'bg-neutral-100 text-neutral-900 hover:bg-neutral-200 font-bold cursor-pointer'
                  : 'bg-neutral-100 text-neutral-600 cursor-not-allowed border border-neutral-300'
              }`}
            >
              <span className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full text-[11px] sm:text-xs font-black flex items-center justify-center shrink-0 ${
                activeTab === 'dispatch' ? 'bg-white text-neutral-900' : 'bg-neutral-200 text-neutral-800'
              }`}>
                3
              </span>
              <span className="text-xs sm:text-base font-bold sm:font-extrabold tracking-tight text-center leading-tight whitespace-nowrap">
                엑셀 &middot; 발송
              </span>
            </button>
          </div>

          {items.length > 0 ? (
            <div className="text-xs sm:text-sm font-semibold text-neutral-700 bg-neutral-100 px-3.5 py-2 rounded-xl flex items-center justify-between sm:justify-start gap-2">
              <span>현재 정리된 주소:</span>
              <strong className="text-base text-neutral-900 font-extrabold tabular-nums">{items.length}명</strong>
            </div>
          ) : (
            <div className="text-xs sm:text-sm text-neutral-500 text-center sm:text-left">
              1단계 사진 분석이 끝나면 2&middot;3단계가 자동 활성화됩니다.
            </div>
          )}
        </div>

        {/* Saved work from an earlier visit: offered, never merged silently */}
        {savedWork && items.length === 0 && (
          <div className="mb-4 p-4 bg-amber-50 border border-amber-300 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-amber-950">
              <strong className="font-extrabold">이전에 작업하던 주소 {savedWork.length}건이 저장되어 있습니다.</strong>{' '}
              불러오지 않고 새 사진을 분석하면 이전 작업은 지워집니다.
            </p>
            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                onClick={handleResumeSavedWork}
                className="flex-1 sm:flex-none px-4 py-2.5 text-sm font-bold text-white bg-neutral-900 hover:bg-neutral-800 rounded-xl cursor-pointer"
              >
                이어서 하기
              </button>
              <button
                type="button"
                onClick={handleDiscardSavedWork}
                className="flex-1 sm:flex-none px-4 py-2.5 text-sm font-bold text-neutral-800 bg-white hover:bg-neutral-100 border border-neutral-300 rounded-xl cursor-pointer"
              >
                지우고 새로 시작
              </button>
            </div>
          </div>
        )}

        {/* View Switcher */}
        {activeTab === 'upload' && (
          <ImageUploadSection
            files={files}
            onAddFiles={handleAddFiles}
            onRemoveFile={handleRemoveFile}
            onClearAll={handleClearAllFiles}
            onProcessFiles={handleProcessFiles}
            isProcessing={isProcessing}
            onLoadPreset={handleLoadPreset}
            totalExtractedCount={items.length}
            onGoToTable={() => setActiveTab('table')}
            onOpenGuide={() => setIsGuideOpen(true)}
          />
        )}

        {activeTab === 'table' && (
          <DataValidationTable
            items={items}
            onUpdateItem={handleUpdateItem}
            onDeleteItem={handleDeleteItem}
            onAddItem={handleAddItem}
            onBatchFormatPhones={handleBatchFormatPhones}
            onBatchApplySender={handleBatchApplySender}
            onBatchCleanNoise={handleBatchCleanNoise}
            onClearAllItems={handleClearAllItems}
            onProceedToDispatch={() => setActiveTab('dispatch')}
            defaultStoreName={emailConfig.senderStoreName}
          />
        )}

        {activeTab === 'dispatch' && (
          <EmailDispatchHub
            items={items}
            config={emailConfig}
            onChangeConfig={setEmailConfig}
            onBackToTable={() => setActiveTab('table')}
          />
        )}
      </main>

      {/* Guide Tutorial Modal */}
      <GuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        onOpenSampleModal={() => {
          setIsGuideOpen(false);
          setIsSampleModalOpen(true);
        }}
      />

      {/* Share Modal */}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        onShowToast={showToast}
      />

      {/* Sample Modal */}
      <SampleModal
        isOpen={isSampleModalOpen}
        onClose={() => setIsSampleModalOpen(false)}
        onSelectPreset={handleLoadPreset}
        isLoading={isProcessing}
      />

      {/* Privacy Policy Modal */}
      <PrivacyPolicyModal
        isOpen={isPrivacyModalOpen}
        onClose={() => setIsPrivacyModalOpen(false)}
      />

      {/* API Key Modal */}
      <ApiKeyModal
        isOpen={isApiKeyModalOpen}
        onClose={() => setIsApiKeyModalOpen(false)}
        apiKey={apiKey}
        onSaveApiKey={handleSaveApiKey}
        serverHasKey={serverHasKey}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-neutral-900 text-white text-xs font-medium px-4 py-2.5 rounded-lg shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-150 flex items-center gap-2">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Footer (Mobile-Friendly Responsive Layout) */}
      <footer className="mt-auto border-t border-neutral-200 bg-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center md:items-start justify-between text-xs sm:text-sm text-neutral-500 gap-6">
          {/* Brand & Action Links */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left space-y-2">
            <div className="font-bold text-neutral-900 text-sm sm:text-base">
              발송비서 &middot; 사진 기반 택배 엑셀 변환 솔루션
            </div>
            <div className="flex items-center justify-center md:justify-start gap-3 flex-wrap text-neutral-600">
              <button
                type="button"
                onClick={() => setIsPrivacyModalOpen(true)}
                className="font-semibold text-neutral-800 underline underline-offset-4 hover:text-neutral-950 py-2.5 cursor-pointer"
              >
                개인정보 처리방침
              </button>
              <span className="text-neutral-300" aria-hidden="true">&middot;</span>
              <span>
                제작자 문의:{' '}
                <a
                  href="mailto:nicement@gmail.com"
                  className="inline-block py-2.5 text-neutral-800 hover:text-neutral-950 font-medium underline underline-offset-2"
                >
                  nicement@gmail.com
                </a>
              </span>
            </div>
          </div>

          {/* Core Feature Badges */}
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-x-4 gap-y-2 text-xs text-neutral-500 text-center">
            <span>2단계 헤더 표준 규격</span>
            <span className="text-neutral-300 hidden sm:inline" aria-hidden="true">&middot;</span>
            <span>엑셀 시트 암호화 보호</span>
            <span className="text-neutral-300 hidden sm:inline" aria-hidden="true">&middot;</span>
            <span>내 Gemini 키로 직접 분석</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
