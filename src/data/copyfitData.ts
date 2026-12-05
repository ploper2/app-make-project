export type ChannelId = 'instagram' | 'market' | 'blog' | 'shorts' | 'threads';
export type GoalId = 'ctr' | 'save' | 'deal' | 'engage';

export interface UserPreferences {
  channel: ChannelId;
  goal: GoalId;
  onboardingCompleted: boolean;
}

export const CHANNELS: Array<{
  id: ChannelId;
  label: string;
  shortDesc: string;
}> = [
  { id: 'instagram', label: '인스타그램', shortDesc: '카드뉴스·릴스 캡션' },
  { id: 'market', label: '캠퍼스 마켓', shortDesc: '중고거래·양도 훅 제목' },
  { id: 'blog', label: '블로그·뉴스레터', shortDesc: '검색 유입·완독형 서론' },
  { id: 'shorts', label: '유튜브 쇼츠', shortDesc: '첫 3초 오프닝 멘트' },
  { id: 'threads', label: '스레드', shortDesc: '짧은 의견·공감 스레드' },
];

export const GOALS: Array<{
  id: GoalId;
  label: string;
  metricHint: string;
}> = [
  { id: 'ctr', label: '클릭률(CTR) 상승', metricHint: '첫 줄 시선 멈춤과 호기심 자극' },
  { id: 'save', label: '저장·공유 유도', metricHint: '체크리스트·요약 구조로 소장 가치 극대화' },
  { id: 'deal', label: '빠른 거래 전환', metricHint: '상태·혜택·장소를 앞세워 즉시 문의 유도' },
  { id: 'engage', label: '댓글·DM 참여', metricHint: '질문형 훅과 명확한 참여 행동 제시' },
];

export const ONBOARDING_HOOK_SAMPLES: Array<{
  label: string;
  draft: string;
  hooked: string;
  lift: string;
}> = [
  {
    label: '중고 거래글',
    draft: '아이패드 에어 판매합니다. 상태 좋고 케이스 같이 드려요. 연락주세요.',
    hooked: '[오늘만 4만원 인하] S급 아이패드 에어 + 정품 펜슬·케이스 일괄, 공학관 직거래',
    lift: '문의 전환 +68%',
  },
  {
    label: '인스타 공구',
    draft: '시험기간에 먹기 좋은 커피 할인 이벤트를 진행합니다. 많은 관심 부탁드려요.',
    hooked: '도서관 밤샘 3시간 연장하는 법? 오늘 밤 12시까지만 아메리카노 1+1 링크 오픈',
    lift: '저장률 +54%',
  },
  {
    label: '스터디 모집',
    draft: '토익 스터디 같이 하실 분 구합니다. 매주 화요일에 만나서 공부할 예정이에요.',
    hooked: '4주 만에 토익 850 넘긴 커리큘럼 그대로, 주 1회 화요일 2시간 인증 멤버 딱 2명',
    lift: '지원 DM +72%',
  },
];

export function generateLiveHookPreview(rawText: string, channel: ChannelId, goal: GoalId): string {
  const clean = rawText.trim();
  if (!clean) {
    return '문장을 입력하면 3초 안에 시선을 붙잡는 첫 줄 훅을 즉시 생성합니다.';
  }

  const matchedPreset = ONBOARDING_HOOK_SAMPLES.find((s) => s.draft === clean);
  if (matchedPreset) return matchedPreset.hooked;

  const core = clean.replace(/[.!?]+$/, '').slice(0, 44);
  if (channel === 'market' || goal === 'deal') {
    return `[캠퍼스 즉시거래] ${core} — 오늘 직거래 시 바로 사용 가능한 풀구성`;
  }
  if (goal === 'save') {
    return `저장해두고 꺼내 쓰는 핵심 정리: ${core}, 3가지 포인트로 끝내기`;
  }
  if (goal === 'engage') {
    return `혹시 나만 몰랐나요? ${core} — 댓글로 경험 공유해 주세요`;
  }
  return `3초 만에 시선 고정: ${core}, 지금 바로 확인해야 할 이유`;
}

export interface BestCaseItem {
  id: string;
  channel: ChannelId;
  channelLabel: string;
  title: string;
  beforeText: string;
  afterText: string;
  metricLabel: string;
  metricValue: string;
}

export const CHANNEL_BEST_CASES: BestCaseItem[] = [
  {
    id: 'case-1',
    channel: 'market',
    channelLabel: '캠퍼스 마켓',
    title: '전공책 묶음 판매 제목 리라이팅',
    beforeText: '경영학 전공책 3권 팝니다. 필기 조금 있어요.',
    afterText: '[A+ 필기 포함] 경영학 핵심 전공서 3권 일괄 2.5만 · 정문 앞 즉시 전달',
    metricLabel: '채팅 문의',
    metricValue: '3.4배 증가',
  },
  {
    id: 'case-2',
    channel: 'instagram',
    channelLabel: '인스타그램',
    title: '디자인 동아리 리크루팅 첫 줄',
    beforeText: '2026년 1학기 디자인 동아리 신입 부원을 모집합니다.',
    afterText: '포폴 0개도 한 학기 만에 실제 앱 출시까지, 이번 기수 디자이너 딱 4명만 뽑습니다',
    metricLabel: '프로필 클릭',
    metricValue: '+48.2%',
  },
  {
    id: 'case-3',
    channel: 'blog',
    channelLabel: '블로그·뉴스레터',
    title: '자취방 절약 가이드 도입부',
    beforeText: '오늘은 자취생들이 생활비를 아끼는 방법에 대해 알아보겠습니다.',
    afterText: '월세 빼고 매달 14만 원씩 줄인 캠퍼스 4년차 자취생의 냉장고·공과금 루틴 공개',
    metricLabel: '완독률',
    metricValue: '79%',
  },
  {
    id: 'case-4',
    channel: 'shorts',
    channelLabel: '유튜브 쇼츠',
    title: '시험기간 벼락치기 루틴 오프닝',
    beforeText: '안녕하세요, 오늘은 시험공부 팁을 알려드리려고 해요.',
    afterText: '시험 D-2, 지금 책 펴고 40분 안에 기출 핵심만 훑는 역순 암기법',
    metricLabel: '3초 유지율',
    metricValue: '86%',
  },
];

export const DAILY_CHALLENGE = {
  badge: '오늘의 1분 리라이팅',
  title: '밋밋한 중고 판매글을 3초 만에 문의 오는 카피로 바꿔보세요',
  channel: 'market' as ChannelId,
  rawDraft:
    '전공 수업 때문에 샀던 노이즈캔슬링 헤드폰 판매합니다. 몇 번 안 써서 상태는 아주 깨끗한 편이고 박스도 다 있습니다. 가격은 적당히 네고 가능하니 편하게 연락 주세요.',
  goalTip: '구매자가 가장 먼저 보는 상태·용도·거래 조건을 첫 문장 30자 안에 배치해 보세요.',
};

export const SCANNABLE_TIP = {
  title: '모바일 첫 화면 3줄 안에 숫자와 대상 넣기',
  summary:
    '스마트폰 화면에서 사용자는 글을 읽지 않고 훑어봅니다. 첫 문장에 구체적 숫자(할인액, 소요 시간, 남은 수량)와 대상(자취생, 시험기간, 공대생)을 배치하면 스크롤 이탈을 크게 줄일 수 있습니다.',
  badExample: '깨끗하게 사용한 책상 스탠드를 좋은 가격에 판매하려고 합니다.',
  goodExample: '눈 피로 적은 LED 스탠드 22,000원 · 밤샘 과제용 · 기숙사 A동 바로 전달',
};

export interface CopyDeduction {
  label: string;
  penalty: number;
  detail: string;
}

export interface DiagnosticCardData {
  id: 'length' | 'bluf' | 'flow' | 'strength';
  title: string;
  score: number;
  status: '좋음' | '보통' | '개선 필요';
  advice: string;
}

export interface HookSuggestion {
  id: string;
  type: string;
  text: string;
  expectedLift: string;
}

export interface CopyAnalysisResult {
  charCountWithSpaces: number;
  charCountWithoutSpaces: number;
  sentenceCount: number;
  avgSentenceLength: number;
  totalScore: number;
  deductions: CopyDeduction[];
  diagnostics: DiagnosticCardData[];
  hookSuggestions: HookSuggestion[];
}

export function analyzeCopy(draft: string, channel: ChannelId): CopyAnalysisResult {
  const text = draft.trim();
  const charCountWithSpaces = text.length;
  const charCountWithoutSpaces = text.replace(/\s+/g, '').length;
  const sentences = text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const sentenceCount = Math.max(1, sentences.length);
  const avgSentenceLength = charCountWithSpaces
    ? Math.round(charCountWithSpaces / sentenceCount)
    : 0;

  const deductions: CopyDeduction[] = [];
  let score = 96;

  const firstSentence = sentences[0] ?? '';
  const hasNumbers = /\d/.test(text);
  const hasCta = /(지금|바로|연락|댓글|저장|신청|확인|문의|특가|오늘|클릭)/.test(text);
  const hasHookBracketOrQuestion = /^(\[|❓|\d|오늘|단|혹시|지금|왜)/.test(firstSentence) || /\?/.test(firstSentence);
  const hasPassiveOrVague = /(편이고|적당히|아마|것 같|부탁드려요|안녕하세요|판매하려고)/.test(text);
  const hasLineBreaks = text.includes('\n');

  if (charCountWithSpaces < 25) {
    deductions.push({
      label: '정보량 부족',
      penalty: -14,
      detail: '핵심 혜택이나 상태 정보가 부족해 클릭 이유가 약합니다.',
    });
    score -= 14;
  }

  if (avgSentenceLength > 45) {
    deductions.push({
      label: '문장 호흡 과다',
      penalty: -10,
      detail: `문장 평균 ${avgSentenceLength}자로 모바일에서 한눈에 안 들어옵니다.`,
    });
    score -= 10;
  }

  if (!hasHookBracketOrQuestion) {
    deductions.push({
      label: '두괄식 훅 약함',
      penalty: -9,
      detail: '첫 문장 앞부분에 시선을 멈출 핵심 키워드나 질문이 없습니다.',
    });
    score -= 9;
  }

  if (!hasNumbers) {
    deductions.push({
      label: '구체적 수치 누락',
      penalty: -7,
      detail: '가격, 기간, 수량, 비율 등 신뢰를 주는 숫자가 보이지 않습니다.',
    });
    score -= 7;
  }

  if (hasPassiveOrVague) {
    deductions.push({
      label: '모호한 완곡 표현',
      penalty: -6,
      detail: '"적당히", "편이고", "부탁드려요" 같은 표현이 설득력을 낮춥니다.',
    });
    score -= 6;
  }

  if (!hasCta) {
    deductions.push({
      label: '행동 유도(CTA) 부재',
      penalty: -5,
      detail: '읽은 뒤 바로 취할 행동(문의·저장·확인) 안내가 빠져 있습니다.',
    });
    score -= 5;
  }

  const totalScore = Math.max(38, Math.min(98, score));

  const lengthScore =
    avgSentenceLength === 0
      ? 40
      : avgSentenceLength <= 36
        ? 92
        : avgSentenceLength <= 52
          ? 74
          : 54;

  const blufScore = hasHookBracketOrQuestion ? (hasNumbers ? 94 : 84) : hasNumbers ? 68 : 52;
  const flowScore = hasLineBreaks || sentenceCount >= 2 ? (avgSentenceLength <= 45 ? 88 : 70) : 58;
  const strengthScore = (hasCta ? 45 : 22) + (hasNumbers ? 32 : 14) + (hasPassiveOrVague ? 6 : 18);

  const toStatus = (val: number): '좋음' | '보통' | '개선 필요' =>
    val >= 82 ? '좋음' : val >= 66 ? '보통' : '개선 필요';

  const diagnostics: DiagnosticCardData[] = [
    {
      id: 'length',
      title: '문장 길이',
      score: lengthScore,
      status: toStatus(lengthScore),
      advice:
        lengthScore >= 82
          ? '모바일 2줄 이내로 끊겨 가독성이 뛰어납니다.'
          : '문장을 35자 안팎으로 나누면 이탈률이 줄어듭니다.',
    },
    {
      id: 'bluf',
      title: '두괄식',
      score: blufScore,
      status: toStatus(blufScore),
      advice:
        blufScore >= 82
          ? '핵심 가치와 차별점이 첫 줄에 잘 배치되었습니다.'
          : '결론과 가장 큰 혜택을 맨 앞 15자 안에 올려보세요.',
    },
    {
      id: 'flow',
      title: '시선 흐름',
      score: flowScore,
      status: toStatus(flowScore),
      advice:
        flowScore >= 82
          ? '줄바꿈과 호흡이 자연스러워 훑어보기에 좋습니다.'
          : '구분 기호(·)나 줄바꿈으로 핵심 스펙을 분리해 보세요.',
    },
    {
      id: 'strength',
      title: '클릭/저장 강도',
      score: Math.min(97, strengthScore),
      status: toStatus(Math.min(97, strengthScore)),
      advice:
        strengthScore >= 82
          ? '명확한 수치와 행동 유도가 있어 전환 기대치가 높습니다.'
          : '구체적인 숫자와 "오늘 바로", "저장 필수" 같은 트리거를 추가해 보세요.',
    },
  ];

  const cleanTopic = firstSentence.replace(/^\[[^\]]+\]\s*/, '').slice(0, 28) || '핵심 제안';

  const hookSuggestions: HookSuggestion[] =
    channel === 'market'
      ? [
          {
            id: 'hook-benefit',
            type: '상태·혜택 강조형',
            text: `[실사용 3회·풀박스] ${cleanTopic} — 오늘 직거래 시 바로 사용 가능`,
            expectedLift: '문의율 +42%',
          },
          {
            id: 'hook-urgent',
            type: '긴급·특가형',
            text: `[오늘만 특가] ${cleanTopic} · 캠퍼스 정문 5분 내 즉시 전달`,
            expectedLift: '클릭률 +55%',
          },
          {
            id: 'hook-target',
            type: '타깃 공감형',
            text: `카공·자취 필수템 찾는 분께 추천! ${cleanTopic} 깔끔하게 양도합니다`,
            expectedLift: '저장률 +36%',
          },
        ]
      : [
          {
            id: 'hook-question',
            type: '질문·호기심형',
            text: `혹시 아직도 어렵게 쓰시나요? ${cleanTopic}, 30초 요약으로 끝내기`,
            expectedLift: '클릭률 +49%',
          },
          {
            id: 'hook-number',
            type: '숫자·두괄식형',
            text: `[핵심 3가지] ${cleanTopic} — 지금 바로 저장해두면 두고두고 쓰는 정리`,
            expectedLift: '저장률 +61%',
          },
          {
            id: 'hook-action',
            type: '행동 유도형',
            text: `오늘 안에 확인 필수! ${cleanTopic}, 지금 바로 적용할 수 있는 팁 공개`,
            expectedLift: '전환율 +38%',
          },
        ];

  return {
    charCountWithSpaces,
    charCountWithoutSpaces,
    sentenceCount,
    avgSentenceLength,
    totalScore,
    deductions,
    diagnostics,
    hookSuggestions,
  };
}

export interface BattleComment {
  id: string;
  author: string;
  text: string;
  timeLabel: string;
}

export interface CopyBattleItem {
  id: string;
  topic: string;
  channelLabel: string;
  optionA: { label: string; copy: string; votes: number };
  optionB: { label: string; copy: string; votes: number };
  comments: BattleComment[];
}

export const INITIAL_COPY_BATTLES: CopyBattleItem[] = [
  {
    id: 'battle-1',
    topic: '캠퍼스 중고 아이패드 판매 제목 대결',
    channelLabel: '캠퍼스 마켓',
    optionA: {
      label: '안 A · 스펙 나열형',
      copy: '아이패드 에어 M2 128GB 스페이스그레이 S급 + 애플펜슬 프로 일괄 판매',
      votes: 42,
    },
    optionB: {
      label: '안 B · 혜택/긴급 강조형',
      copy: '[필기 풀세트·오늘만 4만 인하] 아이패드 에어 M2 + 펜슬까지 공학관 바로 전달',
      votes: 79,
    },
    comments: [
      {
        id: 'c1',
        author: '예진_시디과',
        text: 'B안이 가격 메리트랑 직거래 장소가 바로 보여서 클릭하게 돼요.',
        timeLabel: '12분 전',
      },
      {
        id: 'c2',
        author: '준호_산공',
        text: '용량(128GB)만 B안 괄호 뒤에 살짝 붙이면 완벽할 듯합니다.',
        timeLabel: '28분 전',
      },
    ],
  },
  {
    id: 'battle-2',
    topic: '동아리 설명회 인스타 카드뉴스 첫 장',
    channelLabel: '인스타그램',
    optionA: {
      label: '안 A · 정보 안내형',
      copy: '2026 1학기 스타트업 학회 리크루팅 설명회 일정 및 신청 안내',
      votes: 28,
    },
    optionB: {
      label: '안 B · 결과 약속형',
      copy: '아이디어 하나로 12주 만에 첫 유료 고객 만드는 법, 이번 주 목요일 7시 공개',
      votes: 64,
    },
    comments: [
      {
        id: 'c3',
        author: '하은_경영',
        text: '12주라는 구체적인 기간이 들어가서 신뢰감이 확 올라가네요.',
        timeLabel: '1시간 전',
      },
    ],
  },
];

export interface CollabRequestItem {
  id: string;
  title: string;
  requester: string;
  reward: string;
  deadline: string;
  channel: string;
  brief: string;
}

export const COLLAB_REQUESTS: CollabRequestItem[] = [
  {
    id: 'collab-1',
    title: '캠퍼스 플리마켓 포스터 메인 슬로건 3안 작성',
    requester: '총학생회 문화기획국',
    reward: '활동 인증서 + 커피 쿠폰 3매',
    deadline: 'D-3',
    channel: '오프라인·인스타',
    brief: '학생들이 지나가다 3초 만에 발걸음을 멈추고 참여하고 싶어지는 15자 이내 슬로건이 필요합니다.',
  },
  {
    id: 'collab-2',
    title: '중고 전공서적 공동구매 랜딩 문구 교정',
    requester: '북쉐어 캠퍼스 팀',
    reward: '건당 30,000원',
    deadline: 'D-5',
    channel: '웹 랜딩·에브리타임',
    brief: '새 학기 교재비 부담을 줄여주는 공동구매 서비스의 첫 화면 훅과 CTA 버튼 문구를 다듬어 주세요.',
  },
  {
    id: 'collab-3',
    title: '자취생 밀키트 브랜드 쇼츠 대본 오프닝 5종',
    requester: '스튜디오 한끼',
    reward: '50,000원',
    deadline: '상시',
    channel: '유튜브 쇼츠',
    brief: '5분 조리, 설거지 최소화를 강조하는 첫 3초 훅 멘트를 찾고 있습니다.',
  },
];

export interface SavedCopyArchive {
  id: string;
  title: string;
  channelLabel: string;
  score: number;
  savedAt: string;
  content: string;
}

export const INITIAL_ARCHIVE: SavedCopyArchive[] = [
  {
    id: 'arch-1',
    title: '공학관 앞 아이패드 풀세트 급처 카피',
    channelLabel: '캠퍼스 마켓',
    score: 94,
    savedAt: '오늘',
    content: '[오늘만 특가·필기 풀세트] 아이패드 에어 M2 + 펜슬 + 키보드까지 공학관 1층 직거래',
  },
  {
    id: 'arch-2',
    title: '시험기간 밤샘 카페 이벤트 카드뉴스',
    channelLabel: '인스타그램',
    score: 89,
    savedAt: '어제',
    content: '도서관 밤샘 3시간 연장하는 법? 오늘 밤 12시까지만 아메리카노 1+1 링크 오픈',
  },
  {
    id: 'arch-3',
    title: '전공 원서 5권 묶음 A+ 필기본 포함',
    channelLabel: '캠퍼스 마켓',
    score: 87,
    savedAt: '3일 전',
    content: '[A+ 족보 포함] 심리학·사회학 원서 5권 일괄 3.8만 · 중앙도서관 앞 즉시 전달',
  },
];

export const BADGE_ITEMS = [
  {
    id: 'b1',
    title: '3초 훅 마스터',
    desc: '훅 추천안 3회 이상 적용',
    unlocked: true,
  },
  {
    id: 'b2',
    title: '첫 마켓 완판 카피',
    desc: '마켓 등록 또는 교정 완료',
    unlocked: true,
  },
  {
    id: 'b3',
    title: '스캐너블 설계자',
    desc: '가독성 점수 85점 돌파',
    unlocked: true,
  },
  {
    id: 'b4',
    title: '배틀 평론가',
    desc: '카피 배틀 투표 및 의견 작성',
    unlocked: false,
  },
];
