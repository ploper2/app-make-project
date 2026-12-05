import { useState, type FormEvent } from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import {
  PRESET_PRODUCT_IMAGES,
  type InsertListingResult,
  type NewListingInput,
} from '../lib/supabase';

const POST_CATEGORIES = ['전자기기', '교재/노트', '자취/생활', '티켓/양도', '기타'] as const;
const URGENCY_OPTIONS = ['', '오늘만 특가', '급처', '미개봉', 'A+ 필기 포함', '에눌 가능'] as const;

interface PostItemModalProps {
  initialTitle?: string;
  onClose: () => void;
  onSubmitListing: (input: NewListingInput) => Promise<InsertListingResult>;
}

export function PostItemModal({
  initialTitle = '',
  onClose,
  onSubmitListing,
}: PostItemModalProps) {
  const [title, setTitle] = useState(initialTitle);
  const [priceText, setPriceText] = useState('');
  const [category, setCategory] = useState<string>('전자기기');
  const [sellerName, setSellerName] = useState('');
  const [campusZone, setCampusZone] = useState('');
  const [urgencyBadge, setUrgencyBadge] = useState<string>('오늘만 특가');
  const [imageUrl, setImageUrl] = useState<string>(PRESET_PRODUCT_IMAGES[0].url);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handlePolishTitle = () => {
    const clean = title.trim();
    if (!clean) {
      setTitle('[오늘만 특가] 상태 최상 캠퍼스 필수템 — 정문 앞 즉시 직거래');
      return;
    }
    if (clean.startsWith('[')) return;
    const prefix = urgencyBadge ? `[${urgencyBadge}] ` : '[캠퍼스 직거래] ';
    const suffix = campusZone.trim() ? ` · ${campusZone.trim()} 바로 전달` : '';
    setTitle(`${prefix}${clean}${suffix}`);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const parsedPrice = Number(priceText.replace(/[^0-9]/g, ''));
    if (!title.trim()) {
      setSubmitError('물품명(제목)을 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setSubmitError('올바른 가격(원)을 입력해 주세요.');
      return;
    }
    if (!sellerName.trim()) {
      setSubmitError('판매자 닉네임을 입력해 주세요.');
      return;
    }
    if (!campusZone.trim()) {
      setSubmitError('거래 희망 캠퍼스 구역을 입력해 주세요.');
      return;
    }

    setIsSubmitting(true);
    const result = await onSubmitListing({
      title: title.trim(),
      price_krw: parsedPrice,
      category,
      seller_name: sellerName.trim(),
      campus_zone: campusZone.trim(),
      urgency_badge: urgencyBadge.trim() || null,
      image_url: imageUrl.trim() || null,
    });
    setIsSubmitting(false);

    if (result.errorMessage) {
      setSubmitError(result.errorMessage);
      return;
    }

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-xl bg-white rounded-t-3xl sm:rounded-2xl shadow-xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle for mobile */}
        <div className="sm:hidden w-10 h-1.5 bg-slate-300 rounded-full mx-auto mt-3" />

        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">+ 물품 등록 (Post Item)</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              등록 즉시 Supabase에 저장되어 홈·마켓 피드에 실시간 반영됩니다
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="등록 모달 닫기"
            className="w-10 h-10 rounded-full hover:bg-slate-100 text-slate-500 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          {submitError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
              {submitError}
            </div>
          )}

          {/* title */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="post-title" className="text-xs font-semibold text-slate-700">
                물품명 / 3초 훅 제목 *
              </label>
              <button
                type="button"
                onClick={handlePolishTitle}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>3초 훅 자동 다듬기</span>
              </button>
            </div>
            <input
              id="post-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: [필기 풀세트] 아이패드 에어 M2 + 펜슬 일괄 급처"
              className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-[#F8F9FB] px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            />
          </div>

          {/* price_krw + category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="post-price" className="block text-xs font-semibold text-slate-700 mb-1.5">
                판매 가격 (원) *
              </label>
              <input
                id="post-price"
                type="number"
                min={100}
                step={100}
                required
                value={priceText}
                onChange={(e) => setPriceText(e.target.value)}
                placeholder="예: 35000"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-[#F8F9FB] px-3.5 text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>
            <div>
              <label htmlFor="post-category" className="block text-xs font-semibold text-slate-700 mb-1.5">
                카테고리 *
              </label>
              <select
                id="post-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-[#F8F9FB] px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              >
                {POST_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* seller_name + campus_zone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="post-seller" className="block text-xs font-semibold text-slate-700 mb-1.5">
                판매자 닉네임 *
              </label>
              <input
                id="post-seller"
                type="text"
                required
                value={sellerName}
                onChange={(e) => setSellerName(e.target.value)}
                placeholder="예: 민준_컴공22"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-[#F8F9FB] px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>
            <div>
              <label htmlFor="post-zone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                캠퍼스 거래 구역 *
              </label>
              <input
                id="post-zone"
                type="text"
                required
                value={campusZone}
                onChange={(e) => setCampusZone(e.target.value)}
                placeholder="예: 중앙도서관 앞"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-[#F8F9FB] px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>
          </div>

          {/* urgency_badge */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">
              강조 배지 (선택)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {URGENCY_OPTIONS.map((opt) => {
                const active = urgencyBadge === opt;
                return (
                  <button
                    key={opt || 'none'}
                    type="button"
                    onClick={() => setUrgencyBadge(opt)}
                    className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {opt || '선택 안 함'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* image_url + presets */}
          <div>
            <label htmlFor="post-image-url" className="block text-xs font-semibold text-slate-700 mb-1.5">
              상품 이미지 URL (또는 샘플 선택)
            </label>
            <div className="grid grid-cols-4 gap-2 mb-2.5">
              {PRESET_PRODUCT_IMAGES.map((preset) => {
                const selected = imageUrl === preset.url;
                return (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setImageUrl(preset.url)}
                    className={`relative rounded-xl overflow-hidden border-2 text-left transition-all ${
                      selected ? 'border-indigo-600 ring-2 ring-indigo-500/20' : 'border-slate-200'
                    }`}
                  >
                    <img
                      src={preset.url}
                      alt={preset.label}
                      className="w-full h-14 object-cover"
                    />
                    {selected && (
                      <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                    <div className="px-1.5 py-1 text-[10px] font-medium text-slate-700 truncate bg-white">
                      {preset.label}
                    </div>
                  </button>
                );
              })}
            </div>
            <input
              id="post-image-url"
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="이미지 URL을 직접 입력하거나 위 샘플을 선택하세요"
              className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-[#F8F9FB] px-3.5 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            />
          </div>

          {/* Submit */}
          <div className="pt-2 flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] px-4 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 min-h-[48px] rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              {isSubmitting ? 'Supabase에 등록 중...' : '등록 완료하고 피드에 올리기'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
