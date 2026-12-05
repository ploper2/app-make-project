import { createClient, type RealtimeChannel } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://jqmqlnxdzhshzbehiwrb.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_GI5_-e1Hl0z-wLNFqDTIWw_LbpMGnaK';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

export const LISTING_COLUMNS =
  'id, title, price_krw, category, seller_name, campus_zone, urgency_badge, image_url, created_at' as const;

export interface Listing {
  id: string;
  title: string;
  price_krw: number;
  category: string;
  seller_name: string;
  campus_zone: string;
  urgency_badge: string | null;
  image_url: string | null;
  created_at: string;
}

export interface NewListingInput {
  title: string;
  price_krw: number;
  category: string;
  seller_name: string;
  campus_zone: string;
  urgency_badge: string | null;
  image_url: string | null;
}

export const PRESET_PRODUCT_IMAGES = [
  {
    label: '태블릿 & 키보드',
    url: '/src/assets/images/campus_tablet_setup_1796468867274.jpg',
  },
  {
    label: '전공 교재 묶음',
    url: '/src/assets/images/campus_textbook_bundle_1796468868947.jpg',
  },
  {
    label: 'LED 스탠드',
    url: '/src/assets/images/campus_desk_lamp_1796468867969.jpg',
  },
  {
    label: '무선 헤드폰',
    url: '/src/assets/images/campus_wireless_headphones_1796468868022.jpg',
  },
] as const;

export const FALLBACK_LISTINGS: Listing[] = [
  {
    id: 'fallback-1',
    title: '[필기 풀세트] 아이패드 에어 M2 + 매직키보드 + 펜슬 일괄 급처',
    price_krw: 690000,
    category: '전자기기',
    seller_name: '민준_컴공22',
    campus_zone: '공학관 1층 로비',
    urgency_badge: '오늘만 특가',
    image_url: '/src/assets/images/campus_tablet_setup_1796468867274.jpg',
    created_at: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
  },
  {
    id: 'fallback-2',
    title: '심리학·사회학 원서 5권 + 컬러 인덱스 노트 일괄 (필기 X)',
    price_krw: 38000,
    category: '교재/노트',
    seller_name: '서연_미디어',
    campus_zone: '중앙도서관 앞',
    urgency_badge: 'A+ 족보 포함',
    image_url: '/src/assets/images/campus_textbook_bundle_1796468868947.jpg',
    created_at: new Date(Date.now() - 1000 * 60 * 54).toISOString(),
  },
  {
    id: 'fallback-3',
    title: '눈부심 없는 미니스탠드 (밝기 3단 조절·자취방 밤샘 필수)',
    price_krw: 22000,
    category: '자취/생활',
    seller_name: '도현_건축',
    campus_zone: '기숙사 A동 정문',
    urgency_badge: '거의 새것',
    image_url: '/src/assets/images/campus_desk_lamp_1796468867969.jpg',
    created_at: new Date(Date.now() - 1000 * 60 * 135).toISOString(),
  },
  {
    id: 'fallback-4',
    title: '노이즈캔슬링 무선 헤드폰 (배터리 98% · 도서관 카공용)',
    price_krw: 145000,
    category: '전자기기',
    seller_name: '지우_경영',
    campus_zone: '정문 스타벅스 앞',
    urgency_badge: '급처',
    image_url: '/src/assets/images/campus_wireless_headphones_1796468868022.jpg',
    created_at: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
  },
];

export interface FetchListingsResult {
  listings: Listing[];
  mode: 'live' | 'fallback';
  errorMessage: string | null;
}

export async function fetchListings(): Promise<FetchListingsResult> {
  try {
    const { data, error } = await supabase
      .from('listings')
      .select(LISTING_COLUMNS)
      .order('created_at', { ascending: false })
      .limit(60);

    if (error) {
      return {
        listings: FALLBACK_LISTINGS,
        mode: 'fallback',
        errorMessage: `Supabase 조회 오류: ${error.message}`,
      };
    }

    return {
      listings: (data ?? []) as Listing[],
      mode: 'live',
      errorMessage: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : '알 수 없는 네트워크 오류';
    return {
      listings: FALLBACK_LISTINGS,
      mode: 'fallback',
      errorMessage: `Supabase 연결 실패: ${message}`,
    };
  }
}

export interface InsertListingResult {
  listing: Listing | null;
  errorMessage: string | null;
  mode: 'live' | 'fallback';
}

export async function insertListing(input: NewListingInput): Promise<InsertListingResult> {
  const payload = {
    title: input.title.trim(),
    price_krw: Math.max(0, Math.round(Number(input.price_krw) || 0)),
    category: input.category.trim(),
    seller_name: input.seller_name.trim(),
    campus_zone: input.campus_zone.trim(),
    urgency_badge: input.urgency_badge?.trim() ? input.urgency_badge.trim() : null,
    image_url: input.image_url?.trim() ? input.image_url.trim() : null,
  };

  try {
    const { data, error } = await supabase
      .from('listings')
      .insert([payload])
      .select(LISTING_COLUMNS)
      .single();

    if (error) {
      return {
        listing: null,
        errorMessage: `Supabase 등록 실패: ${error.message}`,
        mode: 'fallback',
      };
    }

    return {
      listing: data as Listing,
      errorMessage: null,
      mode: 'live',
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : '네트워크 요청 중 오류가 발생했습니다.';
    return {
      listing: null,
      errorMessage: `Supabase 등록 중 예외 발생: ${message}`,
      mode: 'fallback',
    };
  }
}

export function subscribeToListings(
  onListingInserted: (listing: Listing) => void,
  onAnyChange: () => void,
  onStatusChange?: (status: string) => void
): () => void {
  const channel: RealtimeChannel = supabase
    .channel('public:listings:realtime')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'listings',
      },
      (payload) => {
        if (payload.new && typeof payload.new === 'object') {
          onListingInserted(payload.new as Listing);
        }
        onAnyChange();
      }
    )
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'listings',
      },
      () => {
        onAnyChange();
      }
    )
    .on(
      'postgres_changes',
      {
        event: 'DELETE',
        schema: 'public',
        table: 'listings',
      },
      () => {
        onAnyChange();
      }
    )
    .subscribe((status) => {
      onStatusChange?.(status);
    });

  return () => {
    void supabase.removeChannel(channel);
  };
}

export function formatKrw(price: number): string {
  return `₩${new Intl.NumberFormat('ko-KR').format(price)}`;
}

export function formatRelativeTime(isoDate: string): string {
  const timestamp = new Date(isoDate).getTime();
  if (Number.isNaN(timestamp)) return '방금 전';
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return '방금 전';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}시간 전`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay}일 전`;
}
