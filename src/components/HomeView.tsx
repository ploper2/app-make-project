import { useState } from 'react';
import { ArrowRight, BookOpen, ChevronRight, Plus, Store, Wand2 } from 'lucide-react';
import {
  CHANNELS,
  CHANNEL_BEST_CASES,
  DAILY_CHALLENGE,
  GOALS,
  SCANNABLE_TIP,
  type ChannelId,
  type UserPreferences,
} from '../data/copyfitData';
import { formatKrw, formatRelativeTime, type Listing } from '../lib/supabase';
import { ListingImage } from './ListingImage';

interface HomeViewProps {
  prefs: UserPreferences;
  listings: Listing[];
  listingsMode: 'live' | 'fallback';
  onStartDailyChallenge: (draft: string, channel: ChannelId) => void;
  onGoToMarket: () => void;
  onOpenPostModal: () => void;
  onSelectListing: (listing: Listing) => void;
  onOpenOnboarding: () => void;
}

export function HomeView({
  prefs,
  listings,
  listingsMode,
  onStartDailyChallenge,
  onGoToMarket,
  onOpenPostModal,
  onSelectListing,
  onOpenOnboarding,
}: HomeViewProps) {
  const [selectedCaseChannel, setSelectedCaseChannel] = useState<'all' | ChannelId>('all');
  const [showGoodTip, setShowGoodTip] = useState(true);

  const activeChannelLabel =
    CHANNELS.find((c) => c.id === prefs.channel)?.label ?? '캠퍼스 마켓';
  const activeGoalLabel = GOALS.find((g) => g.id === prefs.goal)?.label ?? '클릭률 상승';

  const filteredCases =
    selectedCaseChannel === 'all'
      ? CHANNEL_BEST_CASES
      : CHANNEL_BEST_CASES.filter((c) => c.channel === selectedCaseChannel);

  const recentListings = listings.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Greeting & Active Setup Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {activeChannelLabel} · {activeGoalLabel} 모드
          </p>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 mt-0.5 text-balance">
            오늘의 카피 훈련과 캠퍼스 마켓 피드
          </h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap"
          >
            채널 목표 변경
          </button>
          <button
            type="button"
            onClick={onOpenPostModal}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>물품 등록</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Responsive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left / Primary Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. 오늘의 1분 리라이팅 카드 */}
          <section className="bg-slate-900 text-white rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-3">
              <span className="text-xs font-semibold text-indigo-300">{DAILY_CHALLENGE.badge}</span>
              <span className="text-xs font-mono tabular-nums text-slate-300">예상 60초</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold leading-snug text-balance">
              {DAILY_CHALLENGE.title}
            </h2>
            <div className="mt-4 rounded-xl bg-white/10 p-3.5 border border-white/10">
              <div className="text-xs text-slate-300 mb-1">원본 초안</div>
              <p className="text-sm text-slate-100 leading-relaxed line-clamp-2">
                {DAILY_CHALLENGE.rawDraft}
              </p>
            </div>
            <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="text-xs text-slate-300 leading-relaxed">{DAILY_CHALLENGE.goalTip}</p>
              <button
                type="button"
                onClick={() =>
                  onStartDailyChallenge(DAILY_CHALLENGE.rawDraft, DAILY_CHALLENGE.channel)
                }
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <Wand2 className="w-4 h-4" />
                <span>에디터로 다듬기</span>
              </button>
            </div>
          </section>

          {/* 2. 실시간 캠퍼스 마켓 피드 미리보기 (Synced with Supabase) */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-slate-900">방금 올라온 마켓 물품</h2>
                  <span className="text-xs font-medium text-indigo-600">
                    {listingsMode === 'live' ? '실시간 연동' : '샘플 미리보기'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  마켓에서 등록하면 홈 피드에도 즉시 반영됩니다
                </p>
              </div>
              <button
                type="button"
                onClick={onGoToMarket}
                className="min-h-[44px] px-2.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <span>전체 보기</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {recentListings.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center">
                <Store className="w-6 h-6 text-slate-400 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-700">아직 등록된 물품이 없습니다</p>
                <button
                  type="button"
                  onClick={onOpenPostModal}
                  className="mt-3 min-h-[44px] px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
                >
                  첫 물품 등록하기
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {recentListings.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectListing(item)}
                    className="text-left rounded-xl border border-slate-200/80 overflow-hidden bg-white hover:border-indigo-300 transition-colors flex flex-col"
                  >
                    <ListingImage
                      src={item.image_url}
                      alt={item.title}
                      category={item.category}
                      className="w-full h-32"
                    />
                    <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                      <div>
                        <div className="text-xs text-slate-500 flex items-center gap-1.5 truncate">
                          <span>{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{item.campus_zone}</span>
                          {item.urgency_badge && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-amber-700 font-semibold shrink-0">
                                {item.urgency_badge}
                              </span>
                            </>
                          )}
                        </div>
                        <h3 className="text-sm font-semibold text-slate-900 mt-1 line-clamp-2 leading-snug">
                          {item.title}
                        </h3>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="text-sm font-bold text-slate-900 tabular-nums">
                          {formatKrw(item.price_krw)}
                        </span>
                        <span className="text-xs text-slate-400 tabular-nums whitespace-nowrap">
                          {formatRelativeTime(item.created_at)}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right / Secondary Column */}
        <div className="lg:col-span-5 space-y-6">
          {/* 3. 채널별 베스트 사례 */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-base font-bold text-slate-900">채널별 베스트 사례</h2>
              <span className="text-xs text-slate-500">전환 검증 카피</span>
            </div>

            {/* Channel filter tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-3">
              <button
                type="button"
                onClick={() => setSelectedCaseChannel('all')}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  selectedCaseChannel === 'all'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                전체
              </button>
              {CHANNELS.slice(0, 4).map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedCaseChannel(ch.id)}
                  className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selectedCaseChannel === ch.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {ch.label}
                </button>
              ))}
            </div>

            <div className="divide-y divide-slate-100">
              {filteredCases.map((c) => (
                <div key={c.id} className="py-3.5 first:pt-1 last:pb-1">
                  <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                    <span className="font-medium text-slate-500">
                      {c.channelLabel} · {c.title}
                    </span>
                    <span className="font-semibold text-emerald-700 tabular-nums whitespace-nowrap">
                      {c.metricLabel} {c.metricValue}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 line-through mb-1">{c.beforeText}</p>
                  <p className="text-sm font-medium text-slate-900 leading-relaxed">{c.afterText}</p>
                  <button
                    type="button"
                    onClick={() => onStartDailyChallenge(c.beforeText, c.channel)}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 min-h-[32px]"
                  >
                    <span>이 사례 에디터에서 연습하기</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* 4. 오늘의 스캐너블 팁 */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-600 shrink-0" />
                <h2 className="text-base font-bold text-slate-900">오늘의 스캐너블 팁</h2>
              </div>
              <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg">
                <button
                  type="button"
                  onClick={() => setShowGoodTip(false)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                    !showGoodTip ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  교정 전
                </button>
                <button
                  type="button"
                  onClick={() => setShowGoodTip(true)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                    showGoodTip ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  교정 후
                </button>
              </div>
            </div>
            <h3 className="text-sm font-semibold text-slate-900">{SCANNABLE_TIP.title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed mt-1.5">{SCANNABLE_TIP.summary}</p>
            <div
              className={`mt-3.5 rounded-xl p-3.5 border text-sm leading-relaxed ${
                showGoodTip
                  ? 'bg-emerald-50/60 border-emerald-200 text-slate-900 font-medium'
                  : 'bg-slate-50 border-slate-200 text-slate-500'
              }`}
            >
              {showGoodTip ? SCANNABLE_TIP.goodExample : SCANNABLE_TIP.badExample}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
