import { useMemo, useState } from 'react';
import {
  AlertCircle,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Tag,
  User,
  Wand2,
  X,
} from 'lucide-react';
import { formatKrw, formatRelativeTime, type Listing } from '../lib/supabase';
import { ListingImage } from './ListingImage';

const MARKET_CATEGORIES = ['전체', '전자기기', '교재/노트', '자취/생활', '티켓/양도', '기타'] as const;

interface MarketViewProps {
  listings: Listing[];
  isLoading: boolean;
  mode: 'live' | 'fallback';
  errorMessage: string | null;
  onRefresh: () => void;
  onOpenPostModal: () => void;
  onCoachListing: (listing: Listing) => void;
}

export function MarketView({
  listings,
  isLoading,
  mode,
  errorMessage,
  onRefresh,
  onOpenPostModal,
  onCoachListing,
}: MarketViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('전체');
  const [onlyUrgent, setOnlyUrgent] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeListing, setActiveListing] = useState<Listing | null>(null);

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return listings.filter((item) => {
      const catMatch = selectedCategory === '전체' || item.category === selectedCategory;
      const urgentMatch = !onlyUrgent || Boolean(item.urgency_badge?.trim());
      const queryMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.campus_zone.toLowerCase().includes(q) ||
        item.seller_name.toLowerCase().includes(q);
      return catMatch && urgentMatch && queryMatch;
    });
  }, [listings, selectedCategory, onlyUrgent, searchQuery]);

  return (
    <div className="space-y-5">
      {/* Header + Primary Post CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-indigo-600">캠퍼스 실시간 마켓</p>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 mt-0.5">
            검증된 훅 카피로 빠르게 직거래하세요
          </h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>새로고침</span>
          </button>
          <button
            type="button"
            onClick={onOpenPostModal}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold text-white flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>+ 물품 등록</span>
          </button>
        </div>
      </div>

      {/* Supabase Connection Status Notice (when fallback or error) */}
      {(mode === 'fallback' || errorMessage) && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
            <div className="text-xs text-amber-900 leading-relaxed">
              <p className="font-semibold">
                {mode === 'fallback'
                  ? '현재 샘플 데이터 폴백 모드로 표시 중입니다.'
                  : '데이터 동기화 안내'}
              </p>
              {errorMessage && <p className="text-amber-800 mt-0.5">{errorMessage}</p>}
            </div>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-amber-900 text-white text-xs font-medium whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            다시 연결
          </button>
        </div>
      )}

      {/* 특가 배너 */}
      <section className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-indigo-300 font-semibold mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>이번 주 캠퍼스 특가 · 급처 직거래</span>
          </div>
          <h2 className="text-base sm:text-lg font-bold leading-snug">
            오늘만 특가·급처 배지가 붙은 인기 물품을 한 번에 확인하세요
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            총 {listings.length}건의 캠퍼스 매물 · 등록 즉시 홈과 마켓 피드에 반영됩니다
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOnlyUrgent((prev) => !prev)}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
            onlyUrgent
              ? 'bg-white text-slate-900'
              : 'bg-indigo-500 hover:bg-indigo-400 text-white'
          }`}
        >
          {onlyUrgent ? '전체 매물 보기' : '특가·급처만 보기'}
        </button>
      </section>

      {/* Search + Category Filter Chips */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="물품명, 캠퍼스 구역(예: 공학관), 판매자 검색"
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {MARKET_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors border ${
                  active
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Item Cards Grid */}
      {isLoading && listings.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="rounded-2xl border border-slate-200 bg-white overflow-hidden animate-pulse"
            >
              <div className="h-44 bg-slate-100" />
              <div className="p-4 space-y-2.5">
                <div className="h-3 w-24 bg-slate-100 rounded" />
                <div className="h-4 w-3/4 bg-slate-100 rounded" />
                <div className="h-4 w-1/3 bg-slate-100 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredListings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <Tag className="w-7 h-7 text-slate-400 mx-auto mb-2.5" />
          <h3 className="text-base font-semibold text-slate-900">조건에 맞는 물품이 없습니다</h3>
          <p className="text-xs text-slate-500 mt-1">
            필터를 초기화하거나 첫 물품을 직접 등록해 보세요.
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('전체');
                setOnlyUrgent(false);
                setSearchQuery('');
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
            >
              필터 초기화
            </button>
            <button
              type="button"
              onClick={onOpenPostModal}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
            >
              + 물품 등록하기
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredListings.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden hover:border-indigo-300 transition-colors flex flex-col"
            >
              <button
                type="button"
                onClick={() => setActiveListing(item)}
                className="text-left flex-1 flex flex-col focus:outline-none"
              >
                <div className="relative w-full">
                  <ListingImage
                    src={item.image_url}
                    alt={item.title}
                    category={item.category}
                    className="w-full h-44"
                  />
                  {item.urgency_badge && (
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-900/85 backdrop-blur-sm text-white text-[11px] font-semibold">
                      {item.urgency_badge}
                    </span>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3 w-full">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 truncate">
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{item.campus_zone}</span>
                    </div>
                    <h3 className="text-sm sm:text-base font-semibold text-slate-900 mt-1 line-clamp-2 leading-snug">
                      {item.title}
                    </h3>
                  </div>

                  <div className="flex items-end justify-between gap-2 pt-2 border-t border-slate-100">
                    <div>
                      <div className="text-base sm:text-lg font-bold text-slate-900 tabular-nums">
                        {formatKrw(item.price_krw)}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{item.seller_name}</div>
                    </div>
                    <span className="text-xs text-slate-400 tabular-nums whitespace-nowrap">
                      {formatRelativeTime(item.created_at)}
                    </span>
                  </div>
                </div>
              </button>
            </article>
          ))}
        </div>
      )}

      {/* Listing Detail Modal */}
      {activeListing && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setActiveListing(null)}
        >
          <div
            className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-xl max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <ListingImage
                src={activeListing.image_url}
                alt={activeListing.title}
                category={activeListing.category}
                className="w-full h-56"
              />
              <button
                type="button"
                onClick={() => setActiveListing(null)}
                aria-label="상세 창 닫기"
                className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow-sm"
              >
                <X className="w-5 h-5" />
              </button>
              {activeListing.urgency_badge && (
                <span className="absolute bottom-3 left-3 px-3 py-1 rounded-lg bg-slate-900/85 text-white text-xs font-semibold">
                  {activeListing.urgency_badge}
                </span>
              )}
            </div>

            <div className="p-5 space-y-4 overflow-y-auto">
              <div>
                <div className="text-xs text-slate-500 flex items-center gap-1.5">
                  <span>{activeListing.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatRelativeTime(activeListing.created_at)}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-1 leading-snug">
                  {activeListing.title}
                </h3>
                <div className="text-2xl font-bold text-indigo-600 tabular-nums mt-2">
                  {formatKrw(activeListing.price_krw)}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#F8F9FB] border border-slate-200/80 p-3.5 text-xs">
                <div className="flex items-center gap-2 text-slate-700">
                  <User className="w-4 h-4 text-slate-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-slate-400">판매자</div>
                    <div className="font-semibold truncate">{activeListing.seller_name}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-slate-400">거래 희망 구역</div>
                    <div className="font-semibold truncate">{activeListing.campus_zone}</div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onCoachListing(activeListing);
                    setActiveListing(null);
                  }}
                  className="flex-1 min-h-[46px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <Wand2 className="w-4 h-4" />
                  <span>이 제목 AI 에디터로 분석</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveListing(null)}
                  className="min-h-[46px] px-4 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700"
                >
                  닫기
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
