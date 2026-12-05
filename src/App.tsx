import { useCallback, useEffect, useState } from 'react';
import { BarChart3, CheckCircle2, Home, MessageSquare, PenLine, Plus, Store } from 'lucide-react';
import { EditorView } from './components/EditorView';
import { HomeView } from './components/HomeView';
import { LoungeView } from './components/LoungeView';
import { MarketView } from './components/MarketView';
import { OnboardingView } from './components/OnboardingView';
import { PostItemModal } from './components/PostItemModal';
import { ReportView } from './components/ReportView';
import {
  DAILY_CHALLENGE,
  INITIAL_ARCHIVE,
  type ChannelId,
  type SavedCopyArchive,
  type UserPreferences,
} from './data/copyfitData';
import {
  FALLBACK_LISTINGS,
  fetchListings,
  insertListing,
  subscribeToListings,
  type InsertListingResult,
  type Listing,
  type NewListingInput,
} from './lib/supabase';

type TabId = 'home' | 'editor' | 'market' | 'lounge' | 'report';

const PREFS_STORAGE_KEY = 'copyfit_user_prefs_v1';

const DEFAULT_PREFS: UserPreferences = {
  channel: 'market',
  goal: 'deal',
  onboardingCompleted: false,
};

function loadSavedPrefs(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      channel: parsed.channel ?? 'market',
      goal: parsed.goal ?? 'deal',
      onboardingCompleted: Boolean(parsed.onboardingCompleted),
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

const NAV_TABS: Array<{ id: TabId; label: string; icon: typeof Home }> = [
  { id: 'home', label: '홈', icon: Home },
  { id: 'editor', label: '에디터', icon: PenLine },
  { id: 'market', label: '마켓', icon: Store },
  { id: 'lounge', label: '라운지', icon: MessageSquare },
  { id: 'report', label: '리포트', icon: BarChart3 },
];

export default function App() {
  const [prefs, setPrefs] = useState<UserPreferences>(loadSavedPrefs);
  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => !loadSavedPrefs().onboardingCompleted);
  const [activeTab, setActiveTab] = useState<TabId>('home');

  // Editor shared state
  const [editorDraft, setEditorDraft] = useState<string>(DAILY_CHALLENGE.rawDraft);
  const [editorChannel, setEditorChannel] = useState<ChannelId>(prefs.channel);
  const [archive, setArchive] = useState<SavedCopyArchive[]>(INITIAL_ARCHIVE);

  // Market & Supabase Realtime state
  const [listings, setListings] = useState<Listing[]>(FALLBACK_LISTINGS);
  const [isLoadingListings, setIsLoadingListings] = useState<boolean>(true);
  const [listingsMode, setListingsMode] = useState<'live' | 'fallback'>('live');
  const [listingsError, setListingsError] = useState<string | null>(null);
  const [postedCount, setPostedCount] = useState<number>(0);

  // Modals & Toast
  const [isPostModalOpen, setIsPostModalOpen] = useState<boolean>(false);
  const [postModalInitialTitle, setPostModalInitialTitle] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  const refreshListings = useCallback(async () => {
    setIsLoadingListings(true);
    const result = await fetchListings();
    setListings(result.listings);
    setListingsMode(result.mode);
    setListingsError(result.errorMessage);
    setIsLoadingListings(false);
  }, []);

  useEffect(() => {
    void refreshListings();

    const unsubscribe = subscribeToListings(
      (insertedRow) => {
        setListings((prev) => {
          const withoutDup = prev.filter((item) => item.id !== insertedRow.id);
          return [insertedRow, ...withoutDup];
        });
        setListingsMode('live');
        setListingsError(null);
      },
      () => {
        void refreshListings();
      }
    );

    return () => {
      unsubscribe();
    };
  }, [refreshListings]);

  const handleCompleteOnboarding = (nextPrefs: UserPreferences) => {
    setPrefs(nextPrefs);
    setEditorChannel(nextPrefs.channel);
    setShowOnboarding(false);
    setActiveTab('home');
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(nextPrefs));
    } catch {
      // Ignore storage quota errors
    }
    showToast('맞춤 채널 및 목표가 저장되었습니다.');
  };

  const handleSkipOnboarding = () => {
    setShowOnboarding(false);
    setActiveTab('home');
  };

  const handleCreateListing = async (input: NewListingInput): Promise<InsertListingResult> => {
    const result = await insertListing(input);
    if (result.listing) {
      const created = result.listing;
      setListings((prev) => {
        const withoutDup = prev.filter((item) => item.id !== created.id);
        return [created, ...withoutDup];
      });
      setListingsMode('live');
      setListingsError(null);
      setPostedCount((c) => c + 1);
      // Re-fetch to guarantee exact server ordering and sync across views
      void refreshListings();
      showToast('물품이 등록되어 홈과 마켓 피드에 즉시 반영되었습니다.');
    }
    return result;
  };

  const handleOpenPostModal = (presetTitle = '') => {
    setPostModalInitialTitle(presetTitle);
    setIsPostModalOpen(true);
  };

  const handleOpenInEditor = (draftText: string, channel: ChannelId) => {
    setEditorDraft(draftText);
    setEditorChannel(channel);
    setActiveTab('editor');
  };

  const handleSaveToArchive = (item: Omit<SavedCopyArchive, 'id' | 'savedAt'>) => {
    const newEntry: SavedCopyArchive = {
      ...item,
      id: `arch-${Date.now()}`,
      savedAt: '방금 전',
    };
    setArchive((prev) => [newEntry, ...prev]);
    showToast('교정된 카피가 리포트 베스트 아카이브에 저장되었습니다.');
  };

  if (showOnboarding) {
    return (
      <OnboardingView
        initialPrefs={prefs}
        onComplete={handleCompleteOnboarding}
        onSkip={handleSkipOnboarding}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-slate-900 flex flex-col">
      {/* Top Navigation Bar (Compact 52px on mobile; 3-Zone Top Bar Contract on Desktop) */}
      <header className="sticky top-0 z-30 h-[52px] lg:h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            카피핏
          </button>

          {/* Zone 2: 5 Single-line Nav Links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="주 메뉴">
            {NAV_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-1 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    active
                      ? 'border-indigo-600 text-slate-900 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => handleOpenPostModal('')}
              className="min-h-[38px] lg:min-h-[40px] px-3.5 lg:px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>물품 등록</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-24 lg:pb-12">
        {activeTab === 'home' && (
          <HomeView
            prefs={prefs}
            listings={listings}
            listingsMode={listingsMode}
            onStartDailyChallenge={handleOpenInEditor}
            onGoToMarket={() => setActiveTab('market')}
            onOpenPostModal={() => handleOpenPostModal('')}
            onSelectListing={() => setActiveTab('market')}
            onOpenOnboarding={() => setShowOnboarding(true)}
          />
        )}

        {activeTab === 'editor' && (
          <EditorView
            draft={editorDraft}
            channel={editorChannel}
            onDraftChange={setEditorDraft}
            onChannelChange={setEditorChannel}
            onSaveToArchive={handleSaveToArchive}
            onSendToMarketPost={(title) => handleOpenPostModal(title)}
          />
        )}

        {activeTab === 'market' && (
          <MarketView
            listings={listings}
            isLoading={isLoadingListings}
            mode={listingsMode}
            errorMessage={listingsError}
            onRefresh={() => void refreshListings()}
            onOpenPostModal={() => handleOpenPostModal('')}
            onCoachListing={(listing) => handleOpenInEditor(listing.title, 'market')}
          />
        )}

        {activeTab === 'lounge' && <LoungeView />}

        {activeTab === 'report' && (
          <ReportView
            prefs={prefs}
            archive={archive}
            postedListingCount={postedCount}
            onReopenOnboarding={() => setShowOnboarding(true)}
            onLoadArchiveToEditor={handleOpenInEditor}
          />
        )}
      </main>

      {/* Mobile Fixed 5-Tab Bottom Navigation Bar (홈, 에디터, 마켓, 라운지, 리포트) */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 pb-safe"
        aria-label="하단 탭 내비게이션"
      >
        <div className="grid grid-cols-5 h-[60px] items-center max-w-xl mx-auto">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] h-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-[20px] h-[20px]" strokeWidth={active ? 2.4 : 1.9} />
                <span className={`text-[10px] tracking-tight ${active ? 'font-bold' : 'font-medium'}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* + 물품 등록 Modal */}
      {isPostModalOpen && (
        <PostItemModal
          initialTitle={postModalInitialTitle}
          onClose={() => setIsPostModalOpen(false)}
          onSubmitListing={handleCreateListing}
        />
      )}

      {/* Subtle Action Feedback Toast */}
      {toastMessage && (
        <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-medium shadow-lg flex items-center gap-2 whitespace-nowrap max-w-[90vw]">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
