(() => {
  "use strict";

  const STORAGE_KEYS = {
    JOBS: "gongchwi_jobs_v1",
    LINKS: "gongchwi_links_v1",
    THEME: "gongchwi_theme_v1",
    ALIO_CUSTOM: "gongchwi_alio_custom_v1",
    ALIO_FAVS: "gongchwi_alio_favs_v1",
    ADMIN_AUTH: "gongchwi_admin_auth_v1",
  };

  const ADMIN_CREDENTIALS = {
    ID: "admin",
    PWD: "admin123",
  };

  const ALIO_TYPES = [
    "전체",
    "시장형 공기업",
    "준시장형 공기업",
    "기금관리형 준정부",
    "위탁집행형 준정부",
    "기타공공기관",
  ];

  const ALIO_TYPE_ORDER = {
    "시장형 공기업": 1,
    "준시장형 공기업": 2,
    "기금관리형 준정부": 3,
    "위탁집행형 준정부": 4,
    "기타공공기관": 5,
  };

  const CATEGORIES = [
    "전체",
    "에너지·발전",
    "SOC·교통·건설",
    "금융·기금",
    "보건·복지·연금",
    "행정·산업·연구",
    "IT·방송·통신",
  ];

  const STATUS_LIST = [
    "관심",
    "서류준비",
    "지원완료",
    "필기/면접",
    "최종합격",
    "보류",
  ];

  const ACTIVE_APPLY_STATUSES = new Set(["서류준비", "지원완료", "필기/면접", "최종합격"]);

  const PUBLIC_CORP_DIRECTORY = [
    { name: "한국전력공사", category: "에너지·발전", location: "전남 나주 / 전국", url: "https://recruit.kepco.co.kr" },
    { name: "한국수력원자력", category: "에너지·발전", location: "경북 경주 / 전국", url: "https://www.khnp.co.kr/recruit" },
    { name: "한국가스공사", category: "에너지·발전", location: "대구 동구 / 전국", url: "https://www.kogas.or.kr" },
    { name: "한국지역난방공사", category: "에너지·발전", location: "경기 성남 / 전국", url: "https://www.kdhc.co.kr" },
    { name: "한국철도공사(코레일)", category: "SOC·교통·건설", location: "대전 동구 / 전국", url: "https://info.korail.com" },
    { name: "인천국제공항공사", category: "SOC·교통·건설", location: "인천 중구", url: "https://www.airport.kr" },
    { name: "한국토지주택공사(LH)", category: "SOC·교통·건설", location: "경남 진주 / 전국", url: "https://www.lh.or.kr" },
    { name: "한국도로공사", category: "SOC·교통·건설", location: "경북 김천 / 전국", url: "https://www.ex.co.kr" },
    { name: "한국수자원공사(K-water)", category: "SOC·교통·건설", location: "대전 대덕 / 전국", url: "https://www.kwater.or.kr" },
    { name: "신용보증기금", category: "금융·기금", location: "대구 동구 / 전국", url: "https://www.kodit.co.kr" },
    { name: "한국자산관리공사(캠코)", category: "금융·기금", location: "부산 남구 / 전국", url: "https://www.kamco.or.kr" },
    { name: "예금보험공사", category: "금융·기금", location: "서울 중구", url: "https://www.kdic.or.kr" },
    { name: "국민건강보험공단", category: "보건·복지·연금", location: "강원 원주 / 전국", url: "https://www.nhis.or.kr" },
    { name: "국민연금공단", category: "보건·복지·연금", location: "전북 전주 / 전국", url: "https://www.nps.or.kr" },
    { name: "근로복지공단", category: "보건·복지·연금", location: "울산 중구 / 전국", url: "https://www.comwel.or.kr" },
    { name: "대한무역투자진흥공사(KOTRA)", category: "행정·산업·연구", location: "서울 서초 / 해외", url: "https://www.kotra.or.kr" },
    { name: "한국관광공사", category: "행정·산업·연구", location: "강원 원주", url: "https://kto.visitkorea.or.kr" },
    { name: "한국인터넷진흥원(KISA)", category: "IT·방송·통신", location: "전남 나주 / 서울", url: "https://www.kisa.or.kr" },
    { name: "한국지능정보사회진흥원(NIA)", category: "IT·방송·통신", location: "대구 동구 / 제주", url: "https://www.nia.or.kr" },
  ];

  // =========================================================================
  // Date Utilities (Local timezone safe)
  // =========================================================================
  function getTodayLocal() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function toISODate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function offsetDateStr(daysOffset) {
    const d = getTodayLocal();
    d.setDate(d.getDate() + daysOffset);
    return toISODate(d);
  }

  function parseISODate(dateStr) {
    if (!dateStr || typeof dateStr !== "string") return null;
    const parts = dateStr.split("-").map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function diffFromToday(dateStr) {
    const target = parseISODate(dateStr);
    if (!target) return null;
    const today = getTodayLocal();
    return Math.round((target.getTime() - today.getTime()) / 86400000);
  }

  function formatKoreanDate(dateStr, includeWeekday = true) {
    const d = parseISODate(dateStr);
    if (!d) return "미정";
    const days = ["일", "월", "화", "수", "목", "금", "토"];
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return includeWeekday ? `${y}.${m}.${day} (${days[d.getDay()]})` : `${y}.${m}.${day}`;
  }

  function formatShortMD(dateStr) {
    const d = parseISODate(dateStr);
    if (!d) return "-";
    return `${d.getMonth() + 1}/${d.getDate()}`;
  }

  function getDDayMeta(dateStr) {
    const diff = diffFromToday(dateStr);
    if (diff === null) return { label: "일정미정", cls: "dday-closed", diff: 9999 };
    if (diff < 0) return { label: "마감", cls: "dday-closed", diff };
    if (diff === 0) return { label: "D-Day", cls: "dday-today", diff: 0 };
    if (diff <= 3) return { label: `D-${diff}`, cls: "dday-urgent", diff };
    if (diff <= 7) return { label: `D-${diff}`, cls: "dday-soon", diff };
    return { label: `D-${diff}`, cls: "dday-normal", diff };
  }

  function extractSalaryNumber(salaryStr) {
    if (!salaryStr) return 0;
    const match = String(salaryStr).replace(/,/g, "").match(/\d+/);
    return match ? Number(match[0]) : 0;
  }

  function escapeHTML(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(url) {
    if (!url) return "";
    const trimmed = url.trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  }

  function generateId(prefix = "job") {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  // =========================================================================
  // Seed Data (Relative to Today so D-Day & Calendar are always live)
  // =========================================================================
  function createSeedJobs() {
    const year = getTodayLocal().getFullYear();
    return [
      {
        id: "seed_kepco",
        organization: "한국전력공사",
        title: `${year}년 상반기 대졸수준 신입사원 공개채용`,
        category: "에너지·발전",
        employmentType: "신입(정규직)",
        positions: "사무, 전기, ICT, 토목, 건축",
        headcount: "180명",
        location: "전남 나주 / 전국 사업소",
        startDate: offsetDateStr(-10),
        deadline: offsetDateStr(0),
        examDate: offsetDateStr(18),
        salary: "4,400만원대",
        ncsSubjects: "NCS(의사소통·수리·문제해결) + 전공",
        applyUrl: "https://recruit.kepco.co.kr",
        status: "서류준비",
        bookmarked: true,
        notes: "어학(토익 700점 이상) 필수. 한능검 1급·컴활 1급·기사 자격증 가산점 확인 및 자소서 최종 검토!",
        createdAt: Date.now() - 1000 * 60 * 60 * 24 * 10,
      },
      {
        id: "seed_nhis",
        organization: "국민건강보험공단",
        title: `${year}년 상반기 신규직원 채용 (행정·건강·요양·전산)`,
        category: "보건·복지·연금",
        employmentType: "신입(정규직)",
        positions: "행정직, 건강직, 요양직, 전산직",
        headcount: "320명",
        location: "강원 원주 / 전국 지사",
        startDate: offsetDateStr(-8),
        deadline: offsetDateStr(2),
        examDate: offsetDateStr(21),
        salary: "4,100만원대",
        ncsSubjects: "NCS(의사·수리·문해) + 국민건강보험법",
        applyUrl: "https://www.nhis.or.kr",
        status: "지원완료",
        bookmarked: true,
        notes: "국민건강보험법 핵심 조문 암기 필수. 서류 배수 높으므로 직무교육사항 5개 꼼꼼히 입력 완료.",
        createdAt: Date.now() - 1000 * 60 * 60 * 24 * 9,
      },
      {
        id: "seed_iiac",
        organization: "인천국제공항공사",
        title: `${year}년 신입직원(채용형 인턴) 공개채용`,
        category: "SOC·교통·건설",
        employmentType: "채용형 인턴",
        positions: "사무(경영·행정), 기계, 전기, 전산",
        headcount: "55명",
        location: "인천 중구",
        startDate: offsetDateStr(-5),
        deadline: offsetDateStr(5),
        examDate: offsetDateStr(26),
        salary: "4,900만원대",
        ncsSubjects: "NCS + 전공(경영/경제/행정 선택) + 논술",
        applyUrl: "https://www.airport.kr",
        status: "서류준비",
        bookmarked: true,
        notes: "토익 800점 이상 지원 자격. 인턴 기간 3개월 후 평가 거쳐 정규직 전환.",
        createdAt: Date.now() - 1000 * 60 * 60 * 24 * 8,
      },
      {
        id: "seed_korail",
        organization: "한국철도공사(코레일)",
        title: `${year}년 상반기 신입사원 공개채용 (전국권/지역권)`,
        category: "SOC·교통·건설",
        employmentType: "신입(정규직)",
        positions: "사무영업, 운전, 차량, 토목, 전기통신",
        headcount: "650명",
        location: "대전 본사 / 전국 권역별",
        startDate: offsetDateStr(-4),
        deadline: offsetDateStr(6),
        examDate: offsetDateStr(28),
        salary: "3,900만원대",
        ncsSubjects: "NCS 25문항 + 전공 25문항 (모듈+피셋형)",
        applyUrl: "https://info.korail.com",
        status: "관심",
        bookmarked: false,
        notes: "서류 적부 전형! 전국권 vs 수도권 경쟁률 비교 후 지원권역 결정하기.",
        createdAt: Date.now() - 1000 * 60 * 60 * 24 * 7,
      },
      {
        id: "seed_kodit",
        organization: "신용보증기금",
        title: `${year}년 상반기 신입직원 채용 (금융사무·ICT)`,
        category: "금융·기금",
        employmentType: "신입(정규직)",
        positions: "금융사무, ICT·데이터",
        headcount: "75명",
        location: "대구 본사 / 전국 영업점",
        startDate: offsetDateStr(-2),
        deadline: offsetDateStr(9),
        examDate: offsetDateStr(32),
        salary: "5,100만원대",
        ncsSubjects: "NCS + 전공(경영·경제·법 중 택1) + 논술",
        applyUrl: "https://www.kodit.co.kr",
        status: "관심",
        bookmarked: true,
        notes: "A매치 금융공기업. 최근 중소기업 보증 정책 및 ESG 금융 이슈 정리 필요.",
        createdAt: Date.now() - 1000 * 60 * 60 * 24 * 6,
      },
      {
        id: "seed_kisa",
        organization: "한국인터넷진흥원(KISA)",
        title: `${year}년 제1차 정규직(정보보호·디지털·행정) 공개채용`,
        category: "IT·방송·통신",
        employmentType: "신입(정규직)",
        positions: "정보보호, IT개발, 일반행정",
        headcount: "42명",
        location: "전남 나주 / 서울 가락",
        startDate: offsetDateStr(-1),
        deadline: offsetDateStr(12),
        examDate: offsetDateStr(35),
        salary: "4,300만원대",
        ncsSubjects: "NCS + 직무전공(정보보안/SW/경영)",
        applyUrl: "https://www.kisa.or.kr",
        status: "관심",
        bookmarked: false,
        notes: "정보처리기사·정보보안기사 보유 시 우대. AI 보안 및 제로트러스트 트렌드 체크.",
        createdAt: Date.now() - 1000 * 60 * 60 * 24 * 5,
      },
      {
        id: "seed_khnp",
        organization: "한국수력원자력",
        title: `${year}년 체험형 청년인턴 모집`,
        category: "에너지·발전",
        employmentType: "체험형 인턴",
        positions: "사무행정, 발전기술(기계·전기)",
        headcount: "200명",
        location: "경북 경주 / 전국 발전본부",
        startDate: offsetDateStr(0),
        deadline: offsetDateStr(14),
        examDate: "",
        salary: "월 220만원대",
        ncsSubjects: "서류전형 + AI/온라인 면접",
        applyUrl: "https://www.khnp.co.kr/recruit",
        status: "관심",
        bookmarked: false,
        notes: "우수 인턴 수료 시 향후 대졸 신입 공채 서류 가산점 부여.",
        createdAt: Date.now() - 1000 * 60 * 60 * 24 * 4,
      },
      {
        id: "seed_lh",
        organization: "한국토지주택공사(LH)",
        title: `${year}년 5급·6급 신입사원(채용형 인턴) 모집`,
        category: "SOC·교통·건설",
        employmentType: "채용형 인턴",
        positions: "행정, 토목, 도시계획, 건축, 전기",
        headcount: "260명",
        location: "경남 진주 / 전국 지역본부",
        startDate: offsetDateStr(1),
        deadline: offsetDateStr(17),
        examDate: offsetDateStr(40),
        salary: "4,200만원대",
        ncsSubjects: "NCS + 전공(행정/경영/법/기술)",
        applyUrl: "https://www.lh.or.kr",
        status: "관심",
        bookmarked: false,
        notes: "주거복지·신도시 개발 사업 이해도 정리. 기사/어학 가산점 비중 높음.",
        createdAt: Date.now() - 1000 * 60 * 60 * 24 * 3,
      },
      {
        id: "seed_kotra",
        organization: "대한무역투자진흥공사(KOTRA)",
        title: `${year}년 신입사원(통상직·어문직) 정기공채`,
        category: "행정·산업·연구",
        employmentType: "신입(정규직)",
        positions: "통상직, 어문직(영어·일어·스페인어 등)",
        headcount: "45명",
        location: "서울 서초 / 해외무역관 순환",
        startDate: offsetDateStr(2),
        deadline: offsetDateStr(21),
        examDate: offsetDateStr(44),
        salary: "4,600만원대",
        ncsSubjects: "경제논술 + 직무역량평가 + 영어면접",
        applyUrl: "https://www.kotra.or.kr",
        status: "관심",
        bookmarked: false,
        notes: "국제통상/경제논술 기출 5개년 분석 필요. 해외근무 희망 시 매력도 최상.",
        createdAt: Date.now() - 1000 * 60 * 60 * 24 * 2,
      },
      {
        id: "seed_nps",
        organization: "국민연금공단",
        title: `${year}년 상반기 신규직원 공개채용`,
        category: "보건·복지·연금",
        employmentType: "신입(정규직)",
        positions: "사무직, 심사직, 전산직",
        headcount: "140명",
        location: "전북 전주 / 전국 지사",
        startDate: offsetDateStr(-15),
        deadline: offsetDateStr(-2),
        examDate: offsetDateStr(10),
        salary: "4,000만원대",
        ncsSubjects: "NCS + 국민연금법 + 전공",
        applyUrl: "https://www.nps.or.kr",
        status: "필기/면접",
        bookmarked: true,
        notes: "서류 합격! 필기시험 전 국민연금법 및 통합전공 모의고사 3회분 마무리하기.",
        createdAt: Date.now() - 1000 * 60 * 60 * 24 * 15,
      },
    ];
  }

  function createSeedLinks() {
    return [
      {
        id: "link_alio_plan",
        name: "잡알리오 연간 채용계획",
        url: "https://job.alio.go.kr/recruit.do",
        tag: "채용정보",
        desc: "공공기관별 연간 채용 일정 및 규모 사전 확인",
      },
      {
        id: "link_ncs",
        name: "NCS 국가직무능력표준 포털",
        url: "https://www.ncs.go.kr",
        tag: "필기·NCS",
        desc: "직무기술서 및 NCS 학습모듈 무료 열람",
      },
      {
        id: "link_history",
        name: "한국사능력검정시험 (국사편찬위원회)",
        url: "https://www.historyexam.go.kr",
        tag: "가산점 자격",
        desc: "공기업 필수 가산점 한능검 시험일정 및 접수",
      },
    ];
  }

  // =========================================================================
  // State
  // =========================================================================
  const MOBILE_BREAKPOINT = 780;
  const isMobileViewport = () => window.innerWidth <= MOBILE_BREAKPOINT;

  const today = getTodayLocal();
  const state = {
    jobs: [],
    links: [],
    alioCustom: [],
    alioFavs: new Set(),
    activeView: "board", // board | calendar | alio | portals
    layout: "grid", // grid | table
    userPickedAlioLayout: false,
    userPickedBoardLayout: false,
    filters: {
      category: "전체",
      search: "",
      type: "all",
      status: "all",
      sort: "deadline-asc",
      bookmarkOnly: false,
      hideClosed: true,
      urgentOnly: false,
      activeApplyOnly: false,
    },
    alio: {
      type: "전체", // 전체 | 공기업 | 준정부기관 | 시장형 공기업 | 준시장형 공기업 | 기금관리형 준정부 | 위탁집행형 준정부 | 기타공공기관
      search: "",
      ministry: "all",
      city: "all",
      category: "all",
      affiliate: "all", // all | main | affiliate
      sort: "no-asc",
      favOnly: false,
      layout: isMobileViewport() ? "grid" : "table", // mobile: card view auto, desktop: table view
      page: 1,
      pageSize: isMobileViewport() ? 30 : 50,
      activeOrgId: null,
      activeDetailTab: "overview",
    },
    calendar: {
      year: today.getFullYear(),
      month: today.getMonth(), // 0-indexed
      selectedDate: toISODate(today),
      bookmarkOnly: false,
      showExam: true,
    },
    directoryCategory: "전체",
    activeDetailId: null,
  };

  // =========================================================================
  // Persistence
  // =========================================================================
  function loadState() {
    try {
      const rawJobs = localStorage.getItem(STORAGE_KEYS.JOBS);
      state.jobs = rawJobs ? JSON.parse(rawJobs) : createSeedJobs();
      if (!Array.isArray(state.jobs)) state.jobs = createSeedJobs();
    } catch {
      state.jobs = createSeedJobs();
    }

    try {
      const rawLinks = localStorage.getItem(STORAGE_KEYS.LINKS);
      state.links = rawLinks ? JSON.parse(rawLinks) : createSeedLinks();
      if (!Array.isArray(state.links)) state.links = createSeedLinks();
    } catch {
      state.links = createSeedLinks();
    }

    try {
      const rawCustom = localStorage.getItem(STORAGE_KEYS.ALIO_CUSTOM);
      state.alioCustom = rawCustom ? JSON.parse(rawCustom) : [];
      if (!Array.isArray(state.alioCustom)) state.alioCustom = [];
    } catch {
      state.alioCustom = [];
    }

    try {
      const rawFavs = localStorage.getItem(STORAGE_KEYS.ALIO_FAVS);
      const parsedFavs = rawFavs ? JSON.parse(rawFavs) : [];
      state.alioFavs = new Set(Array.isArray(parsedFavs) ? parsedFavs : []);
    } catch {
      state.alioFavs = new Set();
    }

    // Persist seeds on first visit so reloads stay consistent
    saveJobs();
    saveLinks();

    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
    if (savedTheme === "dark" || savedTheme === "light") {
      document.documentElement.setAttribute("data-theme", savedTheme);
    }
  }

  function saveAlioCustom() {
    try {
      localStorage.setItem(STORAGE_KEYS.ALIO_CUSTOM, JSON.stringify(state.alioCustom));
    } catch {
      // ignore
    }
  }

  function saveAlioFavs() {
    try {
      localStorage.setItem(STORAGE_KEYS.ALIO_FAVS, JSON.stringify(Array.from(state.alioFavs)));
    } catch {
      // ignore
    }
  }

  function getAllAlioInstitutions() {
    const base = Array.isArray(window.ALIO_INSTITUTIONS) ? window.ALIO_INSTITUTIONS : [];
    const map = new Map();
    for (const item of base) {
      map.set(item.name.trim(), item);
    }
    for (const item of state.alioCustom) {
      if (item && item.name) {
        map.set(item.name.trim(), item);
      }
    }
    return Array.from(map.values());
  }

  function saveJobs() {
    try {
      localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(state.jobs));
    } catch {
      showToast("브라우저 저장 공간이 부족합니다. JSON 백업을 권장합니다.");
    }
  }

  function saveLinks() {
    try {
      localStorage.setItem(STORAGE_KEYS.LINKS, JSON.stringify(state.links));
    } catch {
      // ignore
    }
  }

  // =========================================================================
  // Filtering & Sorting
  // =========================================================================
  function getFilteredJobs() {
    const f = state.filters;
    const q = f.search.trim().toLowerCase();

    const list = state.jobs.filter((job) => {
      const diff = diffFromToday(job.deadline);
      const isClosed = diff !== null && diff < 0;

      if (f.category !== "전체" && job.category !== f.category) return false;
      if (f.type !== "all" && job.employmentType !== f.type) return false;
      if (f.status !== "all" && job.status !== f.status) return false;
      if (f.bookmarkOnly && !job.bookmarked) return false;
      if (f.hideClosed && isClosed) return false;
      if (f.urgentOnly && (diff === null || diff < 0 || diff > 7)) return false;
      if (f.activeApplyOnly && !ACTIVE_APPLY_STATUSES.has(job.status)) return false;

      if (q) {
        const hay = [
          job.organization,
          job.title,
          job.category,
          job.employmentType,
          job.positions,
          job.location,
          job.ncsSubjects,
          job.notes,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      switch (f.sort) {
        case "deadline-asc": {
          const da = diffFromToday(a.deadline);
          const db = diffFromToday(b.deadline);
          const aClosed = da !== null && da < 0;
          const bClosed = db !== null && db < 0;
          if (aClosed !== bClosed) return aClosed ? 1 : -1;
          const va = da === null ? 9999 : da;
          const vb = db === null ? 9999 : db;
          if (va !== vb) return va - vb;
          return (b.bookmarked ? 1 : 0) - (a.bookmarked ? 1 : 0);
        }
        case "recent-desc":
          return (b.createdAt || 0) - (a.createdAt || 0);
        case "org-asc":
          return a.organization.localeCompare(b.organization, "ko");
        case "salary-desc":
          return extractSalaryNumber(b.salary) - extractSalaryNumber(a.salary);
        default:
          return 0;
      }
    });

    return list;
  }

  function hasActiveNonDefaultFilters() {
    const f = state.filters;
    return (
      f.category !== "전체" ||
      f.search.trim() !== "" ||
      f.type !== "all" ||
      f.status !== "all" ||
      f.bookmarkOnly ||
      !f.hideClosed ||
      f.urgentOnly ||
      f.activeApplyOnly
    );
  }

  // =========================================================================
  // Rendering: Hero, KPI, Urgent Strip
  // =========================================================================
  function renderHeaderDate() {
    const el = document.getElementById("today-date-label");
    if (!el) return;
    const d = getTodayLocal();
    const days = ["일", "월", "화", "수", "목", "금", "토"];
    el.textContent = `오늘 ${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${days[d.getDay()]})`;
  }

  function renderKPIs() {
    let openCount = 0;
    let urgentCount = 0;
    let bookmarkedCount = 0;
    let appliedCount = 0;

    for (const job of state.jobs) {
      const diff = diffFromToday(job.deadline);
      if (diff !== null && diff >= 0) {
        openCount++;
        if (diff <= 7) urgentCount++;
      }
      if (job.bookmarked) bookmarkedCount++;
      if (ACTIVE_APPLY_STATUSES.has(job.status)) appliedCount++;
    }

    document.getElementById("kpi-open").textContent = openCount;
    document.getElementById("kpi-urgent").textContent = urgentCount;
    document.getElementById("kpi-bookmarked").textContent = bookmarkedCount;
    document.getElementById("kpi-applied").textContent = appliedCount;

    // Highlight active KPI shortcut
    document.querySelectorAll(".kpi-card").forEach((card) => {
      const type = card.dataset.kpiFilter;
      let active = false;
      if (type === "urgent") active = state.filters.urgentOnly;
      if (type === "bookmarked") active = state.filters.bookmarkOnly && !state.filters.urgentOnly && !state.filters.activeApplyOnly;
      if (type === "active-apply") active = state.filters.activeApplyOnly;
      card.classList.toggle("is-active-kpi", active);
    });
  }

  function renderUrgentStrip() {
    const container = document.getElementById("urgent-cards");
    const strip = document.getElementById("urgent-strip");
    if (!container || !strip) return;

    const upcoming = state.jobs
      .map((job) => ({ job, diff: diffFromToday(job.deadline) }))
      .filter((item) => item.diff !== null && item.diff >= 0)
      .sort((a, b) => a.diff - b.diff || (b.job.bookmarked ? 1 : 0) - (a.job.bookmarked ? 1 : 0))
      .slice(0, 4);

    if (upcoming.length === 0) {
      container.innerHTML = `<div class="agenda-empty" style="grid-column: 1 / -1;">진행 중인 마감 일정이 없습니다. 상단 <strong>공고 등록</strong> 버튼으로 관심 공고를 추가해 보세요.</div>`;
      return;
    }

    container.innerHTML = upcoming
      .map(({ job }) => {
        const dday = getDDayMeta(job.deadline);
        const starMark = job.bookmarked ? "★ " : "";
        return `
          <button type="button" class="urgent-mini-card" data-open-detail="${escapeHTML(job.id)}">
            <div class="urgent-mini-top">
              <span class="urgent-mini-org">${starMark}${escapeHTML(job.organization)}</span>
              <span class="dday-badge ${dday.cls}">${dday.label}</span>
            </div>
            <div class="urgent-mini-title">${escapeHTML(job.title)}</div>
            <div class="urgent-mini-date">마감 ${formatKoreanDate(job.deadline)}</div>
          </button>
        `;
      })
      .join("");
  }

  // =========================================================================
  // Rendering: Board (Category Tabs, Cards, Table)
  // =========================================================================
  function renderCategoryTabs() {
    const wrap = document.getElementById("category-tabs");
    if (!wrap) return;

    const counts = {};
    for (const cat of CATEGORIES) counts[cat] = 0;

    for (const job of state.jobs) {
      const diff = diffFromToday(job.deadline);
      if (state.filters.hideClosed && diff !== null && diff < 0) continue;
      counts["전체"]++;
      if (counts[job.category] !== undefined) counts[job.category]++;
    }

    wrap.innerHTML = CATEGORIES.map((cat) => {
      const isActive = state.filters.category === cat;
      return `
        <button
          type="button"
          class="category-pill ${isActive ? "is-active" : ""}"
          role="tab"
          aria-selected="${isActive}"
          data-category="${escapeHTML(cat)}"
        >
          <span>${escapeHTML(cat)}</span>
          <span class="category-count">${counts[cat]}</span>
        </button>
      `;
    }).join("");
  }

  function renderBoard() {
    renderCategoryTabs();

    const filtered = getFilteredJobs();
    const countEl = document.getElementById("results-count");
    const resetBtn = document.getElementById("btn-reset-filters");
    const gridEl = document.getElementById("job-grid");
    const tableWrap = document.getElementById("job-table-wrap");
    const tableBody = document.getElementById("job-table-body");
    const emptyEl = document.getElementById("board-empty");

    let activeFilterLabel = "";
    if (state.filters.urgentOnly) activeFilterLabel = " · 마감 임박(D-7) 필터 적용 중";
    else if (state.filters.activeApplyOnly) activeFilterLabel = " · 서류준비/지원완료 필터 적용 중";

    countEl.innerHTML = `총 <strong>${filtered.length}</strong>건의 공고${activeFilterLabel}`;
    resetBtn.hidden = !hasActiveNonDefaultFilters();

    if (filtered.length === 0) {
      gridEl.hidden = true;
      tableWrap.hidden = true;
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;

    if (state.layout === "grid") {
      gridEl.hidden = false;
      tableWrap.hidden = true;
      gridEl.innerHTML = filtered.map(renderJobCardHTML).join("");
    } else {
      gridEl.hidden = true;
      tableWrap.hidden = false;
      tableBody.innerHTML = filtered.map(renderJobRowHTML).join("");
    }
  }

  function renderJobCardHTML(job) {
    const dday = getDDayMeta(job.deadline);
    const isClosed = dday.diff < 0;
    const statusCls = `status-${job.status}`;
    const examInfo = job.examDate ? formatKoreanDate(job.examDate, false) : "미정 / 추후공지";
    const jobUrl = job.applyUrl ? safeUrl(job.applyUrl) : `https://job.alio.go.kr`;

    return `
      <article class="job-card ${isClosed ? "is-closed" : ""} ${job.bookmarked ? "is-bookmarked" : ""}">
        <div class="job-card-top">
          <div class="job-card-badges">
            <span class="dday-badge ${dday.cls}">${dday.label}</span>
            <span class="pill pill-category">${escapeHTML(job.category)}</span>
            <span class="pill pill-type">${escapeHTML(job.employmentType)}</span>
          </div>
          <button
            type="button"
            class="star-btn ${job.bookmarked ? "is-active" : ""}"
            data-toggle-star="${escapeHTML(job.id)}"
            aria-label="${job.bookmarked ? "북마크 해제" : "북마크 추가"}"
            title="북마크"
          >${job.bookmarked ? "★" : "☆"}</button>
        </div>

        <div class="job-card-body" data-open-detail="${escapeHTML(job.id)}" tabindex="0" role="button">
          <div class="job-org">${escapeHTML(job.organization)}</div>
          <h3 class="job-title">${escapeHTML(job.title)}</h3>
        </div>

        <div class="job-specs">
          <div class="job-spec-row">
            <span class="job-spec-label">서류 마감</span>
            <span class="job-spec-val">${formatKoreanDate(job.deadline)}</span>
          </div>
          <div class="job-spec-row">
            <span class="job-spec-label">필기 예정</span>
            <span class="job-spec-val">${escapeHTML(examInfo)}</span>
          </div>
          <div class="job-spec-row">
            <span class="job-spec-label">모집 직렬</span>
            <span class="job-spec-val">${escapeHTML(job.positions || "채용공고 참조")}</span>
          </div>
          <div class="job-spec-row">
            <span class="job-spec-label">인원 · 초봉</span>
            <span class="job-spec-val">${escapeHTML(job.headcount || "00명")}${job.salary ? ` · ${escapeHTML(job.salary)}` : ""}</span>
          </div>
        </div>

        ${job.notes ? `<div class="job-note-preview" title="${escapeHTML(job.notes)}">📝 ${escapeHTML(job.notes)}</div>` : ""}

        <div class="job-card-footer">
          <span class="status-badge ${escapeHTML(statusCls)}">${escapeHTML(job.status)}</span>
          <div class="job-card-actions">
            <a class="btn btn-ghost btn-sm" href="${escapeHTML(jobUrl)}" target="_blank" rel="noopener noreferrer" title="공고 원문 이동">원문 ↗</a>
            <button type="button" class="btn btn-secondary btn-sm" data-open-detail="${escapeHTML(job.id)}">상세 · 메모</button>
          </div>
        </div>
      </article>
    `;
  }

  function renderJobRowHTML(job) {
    const dday = getDDayMeta(job.deadline);
    const statusCls = `status-${job.status}`;
    const jobUrl = job.applyUrl ? safeUrl(job.applyUrl) : `https://job.alio.go.kr`;

    return `
      <tr>
        <td class="col-star">
          <button
            type="button"
            class="star-btn ${job.bookmarked ? "is-active" : ""}"
            data-toggle-star="${escapeHTML(job.id)}"
            aria-label="북마크 토글"
          >${job.bookmarked ? "★" : "☆"}</button>
        </td>
        <td><span class="dday-badge ${dday.cls}">${dday.label}</span></td>
        <td>
          <button type="button" class="table-title-btn" data-open-detail="${escapeHTML(job.id)}">
            <span>${escapeHTML(job.organization)}</span>
            <strong>${escapeHTML(job.title)}</strong>
          </button>
        </td>
        <td>
          <div style="display:flex;flex-direction:column;gap:4px;align-items:flex-start;">
            <span class="pill pill-category">${escapeHTML(job.category)}</span>
            <span class="pill pill-type">${escapeHTML(job.employmentType)}</span>
          </div>
        </td>
        <td>${escapeHTML(job.positions || "-")}</td>
        <td class="table-dates">
          마감 ${formatKoreanDate(job.deadline, false)}
          ${job.examDate ? `<small>필기 ${formatKoreanDate(job.examDate, false)}</small>` : ""}
        </td>
        <td><span class="status-badge ${escapeHTML(statusCls)}">${escapeHTML(job.status)}</span></td>
        <td class="col-actions">
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-secondary btn-sm" data-open-detail="${escapeHTML(job.id)}">상세</button>
            <a class="btn btn-ghost btn-sm" href="${escapeHTML(jobUrl)}" target="_blank" rel="noopener noreferrer">↗</a>
          </div>
        </td>
      </tr>
    `;
  }

  // =========================================================================
  // Rendering: Monthly D-Day Calendar
  // =========================================================================
  function collectCalendarEvents() {
    const map = new Map(); // YYYY-MM-DD -> Array<{ kind: 'deadline'|'exam', job }>
    const pushEvent = (dateStr, ev) => {
      if (!dateStr) return;
      if (!map.has(dateStr)) map.set(dateStr, []);
      map.get(dateStr).push(ev);
    };

    for (const job of state.jobs) {
      if (state.calendar.bookmarkOnly && !job.bookmarked) continue;
      if (job.deadline) pushEvent(job.deadline, { kind: "deadline", job });
      if (state.calendar.showExam && job.examDate) {
        pushEvent(job.examDate, { kind: "exam", job });
      }
    }

    return map;
  }

  function renderCalendar() {
    const { year, month, selectedDate } = state.calendar;
    const titleEl = document.getElementById("cal-month-title");
    const gridEl = document.getElementById("calendar-grid");
    if (!titleEl || !gridEl) return;

    titleEl.textContent = `${year}년 ${month + 1}월`;

    const eventsMap = collectCalendarEvents();
    const todayStr = toISODate(getTodayLocal());

    const firstDay = new Date(year, month, 1);
    const startWeekday = firstDay.getDay(); // 0=Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const totalCells = Math.ceil((startWeekday + daysInMonth) / 7) * 7;

    const cellsHTML = [];
    for (let i = 0; i < totalCells; i++) {
      const cellDate = new Date(year, month, 1 - startWeekday + i);
      const iso = toISODate(cellDate);
      const isOutside = cellDate.getMonth() !== month;
      const isToday = iso === todayStr;
      const isSelected = iso === selectedDate;
      const dow = cellDate.getDay();
      const dayEvents = eventsMap.get(iso) || [];

      const maxChips = 3;
      const visibleEvents = dayEvents.slice(0, maxChips);
      const moreCount = dayEvents.length - visibleEvents.length;

      const chipsHTML = visibleEvents
        .map(({ kind, job }) => {
          const diff = diffFromToday(iso);
          let typeCls = kind === "exam" ? "type-exam" : "type-deadline";
          if (kind === "deadline" && diff !== null && diff >= 0 && diff <= 3) {
            typeCls = "type-urgent";
          }
          const prefix = kind === "exam" ? "[필기] " : job.bookmarked ? "★ " : "";
          return `<div class="cal-chip ${typeCls} ${job.bookmarked ? "is-starred" : ""}" title="${escapeHTML(job.organization)} - ${escapeHTML(job.title)}">${prefix}${escapeHTML(job.organization)}</div>`;
        })
        .join("");

      cellsHTML.push(`
        <button
          type="button"
          class="cal-cell ${isOutside ? "is-outside" : ""} ${isToday ? "is-today" : ""} ${isSelected ? "is-selected" : ""}"
          data-cal-date="${iso}"
        >
          <div class="cal-day-head">
            <span class="cal-day-num ${dow === 0 ? "is-sun" : dow === 6 ? "is-sat" : ""}">${cellDate.getDate()}</span>
            ${isToday ? `<span class="cal-today-tag">오늘</span>` : ""}
          </div>
          <div class="cal-events">
            ${chipsHTML}
            ${moreCount > 0 ? `<div class="cal-more">+${moreCount}건 더보기</div>` : ""}
          </div>
        </button>
      `);
    }

    gridEl.innerHTML = cellsHTML.join("");
    renderCalendarSidebar(eventsMap);
  }

  function renderCalendarSidebar(eventsMap) {
    const selectedDate = state.calendar.selectedDate;
    const titleEl = document.getElementById("selected-date-title");
    const agendaEl = document.getElementById("day-agenda-list");
    const timelineEl = document.getElementById("month-timeline");
    const countEl = document.getElementById("month-event-count");

    titleEl.textContent = formatKoreanDate(selectedDate);

    const dayEvents = eventsMap.get(selectedDate) || [];
    if (dayEvents.length === 0) {
      agendaEl.innerHTML = `<div class="agenda-empty">선택한 날짜에 등록된 마감·필기 일정이 없습니다.<br/>상단 버튼으로 바로 공고를 등록할 수 있어요.</div>`;
    } else {
      agendaEl.innerHTML = dayEvents
        .map(({ kind, job }) => {
          const dday = getDDayMeta(kind === "exam" ? job.examDate : job.deadline);
          return `
            <button type="button" class="agenda-item" data-open-detail="${escapeHTML(job.id)}">
              <div class="agenda-item-top">
                <span class="agenda-kind ${kind === "exam" ? "is-exam" : "is-deadline"}">${kind === "exam" ? "필기시험일" : "서류마감일"}</span>
                <span class="dday-badge ${dday.cls}">${dday.label}</span>
              </div>
              <div class="agenda-org">${job.bookmarked ? "★ " : ""}${escapeHTML(job.organization)}</div>
              <div class="agenda-title">${escapeHTML(job.title)}</div>
            </button>
          `;
        })
        .join("");
    }

    // Current month timeline
    const monthPrefix = `${state.calendar.year}-${String(state.calendar.month + 1).padStart(2, "0")}-`;
    const monthEvents = [];
    for (const [dateStr, evList] of eventsMap.entries()) {
      if (dateStr.startsWith(monthPrefix)) {
        for (const ev of evList) {
          monthEvents.push({ dateStr, ...ev });
        }
      }
    }
    monthEvents.sort((a, b) => a.dateStr.localeCompare(b.dateStr));
    countEl.textContent = `${monthEvents.length}건`;

    if (monthEvents.length === 0) {
      timelineEl.innerHTML = `<div class="agenda-empty">이번 달에 예정된 일정이 없습니다.</div>`;
    } else {
      timelineEl.innerHTML = monthEvents
        .map(({ dateStr, kind, job }) => {
          const dday = getDDayMeta(dateStr);
          return `
            <button type="button" class="timeline-row" data-open-detail="${escapeHTML(job.id)}">
              <span class="timeline-date">${formatShortMD(dateStr)}</span>
              <span class="timeline-info">
                <strong>${kind === "exam" ? "[필기] " : ""}${escapeHTML(job.organization)}</strong>
                <span>${escapeHTML(job.title)}</span>
              </span>
              <span class="dday-badge ${dday.cls}">${dday.label}</span>
            </button>
          `;
        })
        .join("");
    }
  }

  // =========================================================================
  // Rendering: ALIO 공공기관 리스트 현황
  // =========================================================================
  function getAlioTypeClass(type) {
    switch (type) {
      case "시장형 공기업":
        return "otype-market";
      case "준시장형 공기업":
        return "otype-quasi-market";
      case "기금관리형 준정부":
        return "otype-fund";
      case "위탁집행형 준정부":
        return "otype-commissioned";
      default:
        return "otype-other";
    }
  }

  function inferRegionFromLocation(loc) {
    const s = String(loc || "");
    if (/서울|경기|인천/.test(s)) return "수도권";
    if (/강원/.test(s)) return "강원";
    if (/대전|세종|충북|충남|충청/.test(s)) return "충청";
    if (/부산|대구|울산|경북|경남|영남/.test(s)) return "영남";
    if (/광주|전북|전남|호남/.test(s)) return "호남";
    if (/제주/.test(s)) return "제주";
    return "수도권";
  }

  function normalizeAlioType(raw) {
    const s = String(raw || "").trim();
    if (s.includes("시장형") && !s.includes("준시장")) return "시장형 공기업";
    if (s.includes("준시장")) return "준시장형 공기업";
    if (s.includes("기금")) return "기금관리형 준정부";
    if (s.includes("위탁")) return "위탁집행형 준정부";
    if (s.includes("공기업")) return "준시장형 공기업";
    if (s.includes("준정부")) return "위탁집행형 준정부";
    return "기타공공기관";
  }

  function formatCompactDate(str) {
    const clean = String(str || "").replace(/\D/g, "");
    if (clean.length === 8) {
      return `${clean.slice(0, 4)}.${clean.slice(4, 6)}.${clean.slice(6, 8)}`;
    }
    const trimmed = String(str || "").trim();
    return trimmed && trimmed !== "-" ? trimmed : "-";
  }

  function formatCeoTerm(str) {
    const raw = String(str || "").trim();
    if (!raw || raw === "-") return "-";
    const parts = raw.split("-").map((p) => p.trim()).filter(Boolean);
    if (parts.length === 2) {
      return `${formatCompactDate(parts[0])} ~ ${formatCompactDate(parts[1])}`;
    }
    return formatCompactDate(raw);
  }

  function formatAlioMultiline(str) {
    const raw = String(str || "")
      .replace(/&cr;/gi, "\n")
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    return raw && raw !== "-" ? raw : "";
  }

  function getAlioCity(org) {
    return org.city || org.location || org.region || "-";
  }

  function populateAlioMinistryOptions(allOrgs) {
    const sel = document.getElementById("alio-filter-ministry");
    if (!sel) return;
    const prev = state.alio.ministry;
    const counts = new Map();
    for (const o of allOrgs) {
      if (!o.ministry || o.ministry === "-") continue;
      counts.set(o.ministry, (counts.get(o.ministry) || 0) + 1);
    }
    const ministries = Array.from(counts.keys()).sort((a, b) => a.localeCompare(b, "ko"));

    sel.innerHTML =
      `<option value="all">주무부처 전체 (${ministries.length})</option>` +
      ministries
        .map((m) => `<option value="${escapeHTML(m)}">${escapeHTML(m)} (${counts.get(m)})</option>`)
        .join("");
    sel.value = ministries.includes(prev) ? prev : "all";
  }

  function populateAlioCityOptions(allOrgs) {
    const sel = document.getElementById("alio-filter-city");
    if (!sel) return;
    const prev = state.alio.city;
    const counts = new Map();
    for (const o of allOrgs) {
      const city = getAlioCity(o);
      if (!city || city === "-") continue;
      counts.set(city, (counts.get(city) || 0) + 1);
    }
    const cities = Array.from(counts.keys()).sort((a, b) => a.localeCompare(b, "ko"));

    sel.innerHTML =
      `<option value="all">소재지(시/도) 전체 (${cities.length})</option>` +
      cities
        .map((c) => `<option value="${escapeHTML(c)}">${escapeHTML(c)} (${counts.get(c)})</option>`)
        .join("");
    sel.value = cities.includes(prev) ? prev : "all";
  }

  function getFilteredAlioInstitutions(allOrgs) {
    const af = state.alio;
    const q = af.search.trim().toLowerCase();

    const filtered = allOrgs.filter((org) => {
      if (af.type === "공기업") {
        if (org.type !== "시장형 공기업" && org.type !== "준시장형 공기업") return false;
      } else if (af.type === "준정부기관") {
        if (org.type !== "기금관리형 준정부" && org.type !== "위탁집행형 준정부") return false;
      } else if (af.type !== "전체" && org.type !== af.type) {
        return false;
      }

      if (af.affiliate === "main" && org.isAffiliate) return false;
      if (af.affiliate === "affiliate" && !org.isAffiliate) return false;
      if (af.ministry !== "all" && org.ministry !== af.ministry) return false;
      if (af.city !== "all" && getAlioCity(org) !== af.city) return false;
      if (af.category !== "all" && org.category !== af.category) return false;
      if (af.favOnly && !state.alioFavs.has(org.id)) return false;

      if (q) {
        const hay = [
          org.name,
          org.alias,
          org.type,
          org.rawType,
          org.ministry,
          org.category,
          org.city,
          org.location,
          org.region,
          org.address,
          org.ceo,
          org.parent,
          org.purpose,
          org.functions,
          org.strategy,
          org.basis,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      switch (af.sort) {
        case "no-asc": {
          const na = typeof a.no === "number" ? a.no : 9999;
          const nb = typeof b.no === "number" ? b.no : 9999;
          if (na !== nb) return na - nb;
          return a.name.localeCompare(b.name, "ko");
        }
        case "type-asc": {
          const ta = ALIO_TYPE_ORDER[a.type] || 99;
          const tb = ALIO_TYPE_ORDER[b.type] || 99;
          if (ta !== tb) return ta - tb;
          return a.name.localeCompare(b.name, "ko");
        }
        case "name-asc":
          return a.name.localeCompare(b.name, "ko");
        case "ministry-asc":
          return (a.ministry || "").localeCompare(b.ministry || "", "ko") || a.name.localeCompare(b.name, "ko");
        case "city-asc":
          return getAlioCity(a).localeCompare(getAlioCity(b), "ko") || a.name.localeCompare(b.name, "ko");
        case "est-desc": {
          const ea = String(a.established || "").replace(/\D/g, "") || "00000000";
          const eb = String(b.established || "").replace(/\D/g, "") || "00000000";
          if (ea !== eb) return eb.localeCompare(ea);
          return a.name.localeCompare(b.name, "ko");
        }
        case "est-asc": {
          const ea = String(a.established || "").replace(/\D/g, "") || "99999999";
          const eb = String(b.established || "").replace(/\D/g, "") || "99999999";
          if (ea !== eb) return ea.localeCompare(eb);
          return a.name.localeCompare(b.name, "ko");
        }
        default:
          return 0;
      }
    });

    return filtered;
  }

  function hasActiveAlioFilters() {
    const af = state.alio;
    return (
      af.type !== "전체" ||
      af.search.trim() !== "" ||
      af.ministry !== "all" ||
      af.city !== "all" ||
      af.category !== "all" ||
      af.affiliate !== "all" ||
      af.favOnly
    );
  }

  function renderAlioPagination(totalItems, totalPages, currentPage) {
    const nav = document.getElementById("alio-pagination");
    if (!nav) return;
    if (totalItems === 0 || totalPages <= 1) {
      nav.hidden = true;
      nav.innerHTML = "";
      return;
    }

    const pages = [];
    const addPage = (p) => {
      if (!pages.includes(p)) pages.push(p);
    };

    addPage(1);
    for (let p = Math.max(2, currentPage - 2); p <= Math.min(totalPages - 1, currentPage + 2); p++) {
      addPage(p);
    }
    if (totalPages > 1) addPage(totalPages);
    pages.sort((a, b) => a - b);

    const html = [];
    html.push(
      `<button type="button" class="page-btn" data-alio-page="${currentPage - 1}" ${currentPage <= 1 ? "disabled" : ""}>이전</button>`
    );

    let prev = 0;
    for (const p of pages) {
      if (prev && p - prev > 1) {
        html.push(`<span class="page-ellipsis">…</span>`);
      }
      html.push(
        `<button type="button" class="page-btn ${p === currentPage ? "is-active" : ""}" data-alio-page="${p}" aria-current="${p === currentPage ? "page" : "false"}">${p}</button>`
      );
      prev = p;
    }

    html.push(
      `<button type="button" class="page-btn" data-alio-page="${currentPage + 1}" ${currentPage >= totalPages ? "disabled" : ""}>다음</button>`
    );

    nav.innerHTML = html.join("");
    nav.hidden = false;
  }

  function renderAlioView() {
    const allOrgs = getAllAlioInstitutions();
    const official = window.ALIO_OFFICIAL_STATS || {
      baseYear: "2026년도 공시 기준",
      total: 356,
      mainCount: 343,
      affiliateCount: 13,
      publicCorp: 30,
      marketCorp: 14,
      quasiMarketCorp: 16,
      quasiGov: 61,
      fundGov: 12,
      commissionedGov: 49,
      otherPublic: 265,
    };

    // Loaded counts per type & affiliate status
    const loadedCounts = {
      전체: allOrgs.length,
      "시장형 공기업": 0,
      "준시장형 공기업": 0,
      "기금관리형 준정부": 0,
      "위탁집행형 준정부": 0,
      기타공공기관: 0,
    };
    let mainCount = 0;
    let affiliateCount = 0;
    for (const org of allOrgs) {
      if (loadedCounts[org.type] !== undefined) loadedCounts[org.type]++;
      if (org.isAffiliate) affiliateCount++;
      else mainCount++;
    }

    const publicCorpCount = loadedCounts["시장형 공기업"] + loadedCounts["준시장형 공기업"];
    const quasiGovCount = loadedCounts["기금관리형 준정부"] + loadedCounts["위탁집행형 준정부"];

    const yearEl = document.getElementById("alio-base-year");
    const covEl = document.getElementById("alio-coverage-note");
    if (yearEl) yearEl.textContent = `ALIO ${official.baseYear}`;
    if (covEl) {
      covEl.textContent = `총 ${allOrgs.length}개 전수 수록 · 본기관 ${mainCount}개 + 부설기관 ${affiliateCount}개`;
    }

    // Summary KPI cards (6 cards)
    const statGrid = document.getElementById("alio-stat-grid");
    if (statGrid) {
      const af = state.alio;
      statGrid.innerHTML = `
        <button type="button" class="alio-stat-card ${af.type === "전체" && af.affiliate === "all" && !af.favOnly ? "is-active" : ""}" data-alio-stat="전체">
          <span class="alio-stat-label">ALIO 전체</span>
          <span class="alio-stat-num">${allOrgs.length}<small>개</small></span>
          <span class="alio-stat-sub">본기관 ${mainCount} · 부설 ${affiliateCount}</span>
        </button>
        <button type="button" class="alio-stat-card ${af.type === "공기업" ? "is-active" : ""}" data-alio-stat="공기업">
          <span class="alio-stat-label">공기업</span>
          <span class="alio-stat-num">${publicCorpCount}<small>개</small></span>
          <span class="alio-stat-sub">시장형 ${loadedCounts["시장형 공기업"]} · 준시장형 ${loadedCounts["준시장형 공기업"]}</span>
        </button>
        <button type="button" class="alio-stat-card ${af.type === "준정부기관" ? "is-active" : ""}" data-alio-stat="준정부기관">
          <span class="alio-stat-label">준정부기관</span>
          <span class="alio-stat-num">${quasiGovCount}<small>개</small></span>
          <span class="alio-stat-sub">기금 ${loadedCounts["기금관리형 준정부"]} · 위탁 ${loadedCounts["위탁집행형 준정부"]}</span>
        </button>
        <button type="button" class="alio-stat-card ${af.type === "기타공공기관" ? "is-active" : ""}" data-alio-stat="기타공공기관">
          <span class="alio-stat-label">기타공공기관</span>
          <span class="alio-stat-num">${loadedCounts["기타공공기관"]}<small>개</small></span>
          <span class="alio-stat-sub">연구·금융·병원·진흥원 등</span>
        </button>
        <button type="button" class="alio-stat-card ${af.affiliate === "affiliate" ? "is-active" : ""}" data-alio-stat="affiliate">
          <span class="alio-stat-label">부설기관</span>
          <span class="alio-stat-num">${affiliateCount}<small>개</small></span>
          <span class="alio-stat-sub">상위기관 소속 부설 연구기관</span>
        </button>
        <button type="button" class="alio-stat-card ${af.favOnly ? "is-active" : ""}" data-alio-stat="fav">
          <span class="alio-stat-label">★ 내 관심 기관</span>
          <span class="alio-stat-num">${state.alioFavs.size}<small>개</small></span>
          <span class="alio-stat-sub">별표로 찜한 목표 공공기관</span>
        </button>
      `;
    }

    // Proportional distribution bar
    const distBar = document.getElementById("alio-dist-bar");
    const distLegend = document.getElementById("alio-dist-legend");
    if (distBar && distLegend) {
      const denom = allOrgs.length || official.total || 1;
      const pct = (n) => ((n / denom) * 100).toFixed(1);
      distBar.innerHTML = `
        <div class="alio-dist-seg seg-market" style="width:${pct(loadedCounts["시장형 공기업"])}%" title="시장형 공기업 ${loadedCounts["시장형 공기업"]}개"></div>
        <div class="alio-dist-seg seg-quasi-market" style="width:${pct(loadedCounts["준시장형 공기업"])}%" title="준시장형 공기업 ${loadedCounts["준시장형 공기업"]}개"></div>
        <div class="alio-dist-seg seg-fund" style="width:${pct(loadedCounts["기금관리형 준정부"])}%" title="기금관리형 준정부 ${loadedCounts["기금관리형 준정부"]}개"></div>
        <div class="alio-dist-seg seg-commissioned" style="width:${pct(loadedCounts["위탁집행형 준정부"])}%" title="위탁집행형 준정부 ${loadedCounts["위탁집행형 준정부"]}개"></div>
        <div class="alio-dist-seg seg-other" style="width:${pct(loadedCounts["기타공공기관"])}%" title="기타공공기관 ${loadedCounts["기타공공기관"]}개"></div>
      `;
      distLegend.innerHTML = `
        <span><i class="legend-dot seg-market"></i> 시장형 공기업 ${loadedCounts["시장형 공기업"]}개 (${pct(loadedCounts["시장형 공기업"])}%)</span>
        <span><i class="legend-dot seg-quasi-market"></i> 준시장형 공기업 ${loadedCounts["준시장형 공기업"]}개 (${pct(loadedCounts["준시장형 공기업"])}%)</span>
        <span><i class="legend-dot seg-fund"></i> 기금관리형 ${loadedCounts["기금관리형 준정부"]}개 (${pct(loadedCounts["기금관리형 준정부"])}%)</span>
        <span><i class="legend-dot seg-commissioned"></i> 위탁집행형 ${loadedCounts["위탁집행형 준정부"]}개 (${pct(loadedCounts["위탁집행형 준정부"])}%)</span>
        <span><i class="legend-dot seg-other"></i> 기타공공기관 ${loadedCounts["기타공공기관"]}개 (${pct(loadedCounts["기타공공기관"])}%)</span>
      `;
    }

    // Type filter pills
    const typeTabs = document.getElementById("alio-type-tabs");
    if (typeTabs) {
      typeTabs.innerHTML = ALIO_TYPES.map((t) => {
        const active = state.alio.type === t;
        return `
          <button type="button" class="category-pill ${active ? "is-active" : ""}" role="tab" aria-selected="${active}" data-alio-type="${escapeHTML(t)}">
            <span>${escapeHTML(t)}</span>
            <span class="category-count">${loadedCounts[t]}</span>
          </button>
        `;
      }).join("");
    }

    populateAlioMinistryOptions(allOrgs);
    populateAlioCityOptions(allOrgs);

    const filtered = getFilteredAlioInstitutions(allOrgs);
    const pageSize = Number(state.alio.pageSize) || 50;
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (state.alio.page > totalPages) state.alio.page = totalPages;
    if (state.alio.page < 1) state.alio.page = 1;

    const startIdx = (state.alio.page - 1) * pageSize;
    const pageItems = filtered.slice(startIdx, startIdx + pageSize);

    const countEl = document.getElementById("alio-results-count");
    const resetBtn = document.getElementById("btn-alio-reset");
    const tableWrap = document.getElementById("alio-table-wrap");
    const tableBody = document.getElementById("alio-table-body");
    const cardGrid = document.getElementById("alio-card-grid");
    const emptyEl = document.getElementById("alio-empty");

    const suffixes = [];
    if (state.alio.type === "공기업") suffixes.push("공기업 전체");
    else if (state.alio.type === "준정부기관") suffixes.push("준정부기관 전체");
    if (state.alio.affiliate === "affiliate") suffixes.push("부설기관만");
    else if (state.alio.affiliate === "main") suffixes.push("본기관만");
    if (filtered.length > pageSize) {
      suffixes.push(`${startIdx + 1}~${startIdx + pageItems.length} 표시`);
    }

    const suffixStr = suffixes.length ? ` · ${suffixes.join(" · ")}` : "";
    countEl.innerHTML = `검색 결과 <strong>${filtered.length}</strong>개 기관${suffixStr}`;
    resetBtn.hidden = !hasActiveAlioFilters();

    if (filtered.length === 0) {
      tableWrap.hidden = true;
      cardGrid.hidden = true;
      emptyEl.hidden = false;
      renderAlioPagination(0, 0, 1);
      return;
    }

    emptyEl.hidden = true;

    if (state.alio.layout === "table") {
      tableWrap.hidden = false;
      cardGrid.hidden = true;
      tableBody.innerHTML = pageItems.map(renderAlioRowHTML).join("");
    } else {
      tableWrap.hidden = true;
      cardGrid.hidden = false;
      cardGrid.innerHTML = pageItems.map(renderAlioCardHTML).join("");
    }

    renderAlioPagination(filtered.length, totalPages, state.alio.page);
  }

  function buildAlioLinks(org) {
    const cleanName = org.name.replace(/\(.*?\)/g, "").trim();
    return {
      alioUrl: `https://www.alio.go.kr/item/itemOrganList.do?searchWord=${encodeURIComponent(cleanName)}`,
      jobAlioUrl: `https://job.alio.go.kr/recruit.do?keyword=${encodeURIComponent(cleanName)}`,
      homeUrl: org.url ? safeUrl(org.url) : "",
    };
  }

  function renderAlioRowHTML(org) {
    const isFav = state.alioFavs.has(org.id);
    const typeCls = getAlioTypeClass(org.type);
    const { alioUrl, jobAlioUrl, homeUrl } = buildAlioLinks(org);
    const estDate = formatCompactDate(org.established);
    const ceoLabel = org.ceo && org.ceo !== "-" ? org.ceo : "공석";
    const subMeta = [];
    if (estDate !== "-") subMeta.push(`설립 ${estDate}`);
    if (org.isAffiliate && org.parent) subMeta.push(`상위: ${org.parent}`);
    else if (org.category) subMeta.push(org.category);

    return `
      <tr>
        <td class="col-star">
          <button type="button" class="star-btn ${isFav ? "is-active" : ""}" data-alio-fav="${escapeHTML(org.id)}" aria-label="관심기관 즐겨찾기">
            ${isFav ? "★" : "☆"}
          </button>
        </td>
        <td>
          <button type="button" class="alio-org-btn" data-alio-detail="${escapeHTML(org.id)}" title="클릭해 기업분석 상세 보기">
            <span class="alio-org-name">
              ${escapeHTML(org.name)}
              ${org.isAffiliate ? `<span class="pill-affiliate">부설</span>` : ""}
            </span>
            <span class="alio-org-alias">${escapeHTML(subMeta.join(" · ") || org.alias || "-")}</span>
          </button>
        </td>
        <td><span class="org-type-badge ${typeCls}">${escapeHTML(org.type)}</span></td>
        <td>${escapeHTML(org.ministry || "-")}</td>
        <td>${escapeHTML(getAlioCity(org))}</td>
        <td>${escapeHTML(ceoLabel)}</td>
        <td class="col-alio-actions">
          <div class="alio-row-actions">
            <button type="button" class="alio-mini-link" data-alio-detail="${escapeHTML(org.id)}" title="설립목적·주요기능·경영전략·연혁 보기">기업분석</button>
            <a class="alio-mini-link" href="${escapeHTML(alioUrl)}" target="_blank" rel="noopener noreferrer" title="ALIO 경영공시·연봉 조회">ALIO ↗</a>
            <a class="alio-mini-link" href="${escapeHTML(jobAlioUrl)}" target="_blank" rel="noopener noreferrer" title="잡알리오 채용공고 검색">잡알리오 ↗</a>
            ${homeUrl ? `<a class="alio-mini-link" href="${escapeHTML(homeUrl)}" target="_blank" rel="noopener noreferrer" title="공식 홈페이지">홈피 ↗</a>` : ""}
            <button type="button" class="alio-mini-link is-add" data-alio-register-job="${escapeHTML(org.id)}" title="이 기관으로 새 채용공고 등록">+ 공고등록</button>
          </div>
        </td>
      </tr>
    `;
  }

  function renderAlioCardHTML(org) {
    const isFav = state.alioFavs.has(org.id);
    const typeCls = getAlioTypeClass(org.type);
    const { alioUrl, jobAlioUrl, homeUrl } = buildAlioLinks(org);
    const estDate = formatCompactDate(org.established);
    const ceoLabel = org.ceo && org.ceo !== "-" ? org.ceo : "공석";
    const purposeText = formatAlioMultiline(org.purpose);

    return `
      <article class="alio-card ${isFav ? "is-fav" : ""}">
        <div class="alio-card-top">
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            <span class="org-type-badge ${typeCls}">${escapeHTML(org.type)}</span>
            <span class="pill pill-category">${escapeHTML(org.category || "-")}</span>
            ${org.isAffiliate ? `<span class="pill-affiliate">부설</span>` : ""}
          </div>
          <button type="button" class="star-btn ${isFav ? "is-active" : ""}" data-alio-fav="${escapeHTML(org.id)}" aria-label="관심기관 즐겨찾기">
            ${isFav ? "★" : "☆"}
          </button>
        </div>

        <button type="button" class="alio-org-btn" data-alio-detail="${escapeHTML(org.id)}">
          <span class="alio-org-name" style="font-size:15.5px;">${escapeHTML(org.name)}</span>
          <span class="alio-org-alias">${estDate !== "-" ? `설립 ${estDate}` : ""}${org.isAffiliate && org.parent ? ` · 상위: ${org.parent}` : ""}</span>
        </button>

        <div class="alio-card-meta">
          <span><strong>주무부처:</strong> ${escapeHTML(org.ministry || "-")}</span>
          <span><strong>소재지:</strong> ${escapeHTML(getAlioCity(org))}</span>
          <span><strong>기관장:</strong> ${escapeHTML(ceoLabel)}</span>
        </div>

        ${purposeText ? `<p class="alio-card-purpose">${escapeHTML(purposeText)}</p>` : ""}

        <div class="alio-row-actions" style="margin-top:auto;">
          <button type="button" class="alio-mini-link" data-alio-detail="${escapeHTML(org.id)}">기업분석</button>
          <a class="alio-mini-link" href="${escapeHTML(alioUrl)}" target="_blank" rel="noopener noreferrer">ALIO ↗</a>
          <a class="alio-mini-link" href="${escapeHTML(jobAlioUrl)}" target="_blank" rel="noopener noreferrer">잡알리오 ↗</a>
          ${homeUrl ? `<a class="alio-mini-link" href="${escapeHTML(homeUrl)}" target="_blank" rel="noopener noreferrer">홈피 ↗</a>` : ""}
          <button type="button" class="alio-mini-link is-add" data-alio-register-job="${escapeHTML(org.id)}">+ 공고등록</button>
        </div>
      </article>
    `;
  }

  function renderAlioDetailPanel(org, tab) {
    const panel = document.getElementById("alio-detail-panel");
    if (!panel || !org) return;

    const block = (title, content, emptyMsg = "ALIO 공시 자료에 기재된 내용이 없습니다.") => {
      const text = formatAlioMultiline(content);
      return `
        <div class="alio-text-block">
          <h4>${escapeHTML(title)}</h4>
          <div class="alio-text-content">${escapeHTML(text || emptyMsg)}</div>
        </div>
      `;
    };

    if (tab === "overview") {
      panel.innerHTML =
        block("설립목적", org.purpose) +
        block("주요기능 및 역할", org.functions);
    } else if (tab === "strategy") {
      panel.innerHTML = block("경영목표 및 전략", org.strategy);
    } else if (tab === "history") {
      panel.innerHTML = block("기관연혁", org.history);
    } else if (tab === "ceo") {
      const ceoName = org.ceo && org.ceo !== "-" ? org.ceo : "공석";
      const term = formatCeoTerm(org.ceoTerm);
      const ceoTitle = `기관장 주요경력 (${ceoName}${term !== "-" ? ` · 임기 ${term}` : ""})`;
      panel.innerHTML =
        block(ceoTitle, org.ceoCareer) +
        block("설립근거", org.basis);
    }
  }

  function openAlioDetailModal(orgId) {
    const org = getAllAlioInstitutions().find((o) => o.id === orgId);
    if (!org) return;

    state.alio.activeOrgId = org.id;
    state.alio.activeDetailTab = "overview";

    const typeCls = getAlioTypeClass(org.type);
    const isFav = state.alioFavs.has(org.id);

    document.getElementById("alio-detail-badges").innerHTML = `
      <span class="org-type-badge ${typeCls}">${escapeHTML(org.rawType || org.type)}</span>
      <span class="pill pill-category">${escapeHTML(org.category || "-")}</span>
      ${org.isAffiliate ? `<span class="pill-affiliate">부설기관</span>` : `<span class="pill pill-type">본기관</span>`}
      ${typeof org.no === "number" && org.no < 999 ? `<span class="pill pill-type">ALIO No.${org.no}</span>` : ""}
    `;

    document.getElementById("alio-detail-name").textContent = org.name;

    const subParts = [];
    if (org.isAffiliate && org.parent) subParts.push(`상위기관: ${org.parent}`);
    if (org.bizNo && org.bizNo !== "-") subParts.push(`사업자번호: ${org.bizNo}`);
    if (org.alias) subParts.push(`약칭: ${org.alias}`);
    document.getElementById("alio-detail-sub").textContent = subParts.join(" · ");

    const favBtn = document.getElementById("alio-detail-fav-btn");
    favBtn.classList.toggle("is-active", isFav);
    favBtn.textContent = isFav ? "★" : "☆";

    const ceoName = org.ceo && org.ceo !== "-" ? org.ceo : "공석";
    document.getElementById("alio-detail-meta").innerHTML = `
      <div class="detail-meta-item"><dt>주무부처</dt><dd>${escapeHTML(org.ministry || "-")}</dd></div>
      <div class="detail-meta-item"><dt>설립일</dt><dd>${escapeHTML(formatCompactDate(org.established))}</dd></div>
      <div class="detail-meta-item"><dt>소재지 (시/도)</dt><dd>${escapeHTML(getAlioCity(org))}</dd></div>
      <div class="detail-meta-item"><dt>기관장</dt><dd>${escapeHTML(ceoName)}</dd></div>
      <div class="detail-meta-item"><dt>기관장 임기</dt><dd>${escapeHTML(formatCeoTerm(org.ceoTerm))}</dd></div>
      <div class="detail-meta-item"><dt>기관 구분</dt><dd>${escapeHTML(org.isAffiliate ? `부설 (${org.parent || "-"})` : "본기관")}</dd></div>
      <div class="detail-meta-item" style="grid-column: 1 / -1;"><dt>본사 주소</dt><dd>${escapeHTML(org.address || org.location || "-")}</dd></div>
    `;

    document.querySelectorAll("#alio-detail-tabs .alio-dtab").forEach((btn) => {
      const active = btn.dataset.dtab === "overview";
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    renderAlioDetailPanel(org, "overview");

    const { alioUrl, jobAlioUrl, homeUrl } = buildAlioLinks(org);
    document.getElementById("alio-detail-ext").innerHTML = `
      <a class="btn btn-secondary btn-sm" href="${escapeHTML(alioUrl)}" target="_blank" rel="noopener noreferrer">ALIO 경영공시 ↗</a>
      <a class="btn btn-secondary btn-sm" href="${escapeHTML(jobAlioUrl)}" target="_blank" rel="noopener noreferrer">잡알리오 채용검색 ↗</a>
      ${homeUrl ? `<a class="btn btn-secondary btn-sm" href="${escapeHTML(homeUrl)}" target="_blank" rel="noopener noreferrer">공식 홈페이지 ↗</a>` : ""}
    `;

    openModal("alio-detail-modal");
  }

  function resetAlioFilters() {
    state.alio = {
      ...state.alio,
      type: "전체",
      search: "",
      ministry: "all",
      city: "all",
      category: "all",
      affiliate: "all",
      sort: "no-asc",
      favOnly: false,
      page: 1,
    };
    document.getElementById("alio-search").value = "";
    document.getElementById("alio-filter-ministry").value = "all";
    document.getElementById("alio-filter-city").value = "all";
    document.getElementById("alio-filter-category").value = "all";
    document.getElementById("alio-filter-affiliate").value = "all";
    document.getElementById("alio-sort").value = "no-asc";
    document.getElementById("alio-fav-only").checked = false;
    renderAlioView();
  }

  function parseCSVLine(line, delimiter = ",") {
    const out = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        out.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  }

  function importAlioCSVText(text) {
    const lines = text
      .replace(/^\uFEFF/, "")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length < 2) return 0;
    const delimiter = lines[0].includes("\t") ? "\t" : ",";
    const headers = parseCSVLine(lines[0], delimiter).map((h) => h.replace(/\s+/g, ""));

    const findCol = (patterns) =>
      headers.findIndex((h) => patterns.some((p) => h.includes(p)));

    const idxName = findCol(["기관명", "기관", "명칭", "name"]);
    const idxType = findCol(["유형", "분류", "구분", "type"]);
    const idxMinistry = findCol(["주무부처", "소관부처", "부처", "ministry"]);
    const idxLoc = findCol(["소재지", "지역", "주소", "location"]);
    const idxCat = findCol(["분야", "업종", "category"]);
    const idxUrl = findCol(["홈페이지", "URL", "url", "사이트"]);
    const idxAlias = findCol(["약칭", "영문", "alias"]);

    if (idxName === -1) return -1;

    let added = 0;
    for (let i = 1; i < lines.length; i++) {
      const cols = parseCSVLine(lines[i], delimiter);
      const name = (cols[idxName] || "").trim();
      if (!name) continue;
      const loc = idxLoc !== -1 ? cols[idxLoc] || "" : "";
      const item = {
        id: generateId("alio_csv"),
        no: 999,
        name,
        alias: idxAlias !== -1 ? cols[idxAlias] || "" : "",
        rawType: idxType !== -1 ? cols[idxType] || "" : "",
        type: normalizeAlioType(idxType !== -1 ? cols[idxType] : ""),
        ministry: idxMinistry !== -1 ? cols[idxMinistry] || "-" : "-",
        category: idxCat !== -1 && cols[idxCat] ? cols[idxCat] : "행정·산업·연구",
        city: loc || inferRegionFromLocation(loc),
        region: inferRegionFromLocation(loc),
        location: loc || "-",
        address: loc || "-",
        url: idxUrl !== -1 ? cols[idxUrl] || "" : "",
        isAffiliate: false,
      };
      const existingIdx = state.alioCustom.findIndex((c) => c.name === name);
      if (existingIdx !== -1) {
        state.alioCustom[existingIdx] = item;
      } else {
        state.alioCustom.push(item);
      }
      added++;
    }
    if (added > 0) saveAlioCustom();
    return added;
  }

  // =========================================================================
  // Rendering: Portals & Directory
  // =========================================================================
  function renderCustomLinks() {
    const grid = document.getElementById("custom-links-grid");
    if (!grid) return;

    if (state.links.length === 0) {
      grid.innerHTML = `<div class="agenda-empty" style="grid-column: 1 / -1;">저장된 즐겨찾기 링크가 없습니다. 우측 상단 <strong>+ 나만의 즐겨찾기 추가</strong>로 자주 쓰는 사이트를 모아두세요.</div>`;
      return;
    }

    grid.innerHTML = state.links
      .map(
        (item) => `
          <div class="custom-link-card">
            <a class="custom-link-main" href="${escapeHTML(safeUrl(item.url))}" target="_blank" rel="noopener noreferrer">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <strong>${escapeHTML(item.name)} ↗</strong>
                ${item.tag ? `<span class="pill pill-category">${escapeHTML(item.tag)}</span>` : ""}
              </div>
              <span>${escapeHTML(item.desc || item.url)}</span>
            </a>
            <button type="button" class="btn btn-icon" data-delete-link="${escapeHTML(item.id)}" aria-label="링크 삭제" title="삭제">✕</button>
          </div>
        `
      )
      .join("");
  }

  function renderDirectory() {
    const pillsEl = document.getElementById("directory-filter-pills");
    const gridEl = document.getElementById("directory-grid");
    if (!pillsEl || !gridEl) return;

    pillsEl.innerHTML = CATEGORIES.map(
      (cat) => `
        <button
          type="button"
          class="dir-pill ${state.directoryCategory === cat ? "is-active" : ""}"
          data-dir-cat="${escapeHTML(cat)}"
        >${escapeHTML(cat)}</button>
      `
    ).join("");

    const filtered = PUBLIC_CORP_DIRECTORY.filter(
      (corp) => state.directoryCategory === "전체" || corp.category === state.directoryCategory
    );

    gridEl.innerHTML = filtered
      .map((corp) => {
        const jobAlioQuery = `https://job.alio.go.kr/recruit.do?keyword=${encodeURIComponent(corp.name.replace(/\(.*?\)/g, ""))}`;
        return `
          <div class="dir-card">
            <div class="dir-card-head">
              <span class="pill pill-category">${escapeHTML(corp.category)}</span>
            </div>
            <div class="dir-org">${escapeHTML(corp.name)}</div>
            <div class="dir-loc">${escapeHTML(corp.location)}</div>
            <div class="dir-links">
              <a class="dir-link-btn" href="${escapeHTML(corp.url)}" target="_blank" rel="noopener noreferrer">공식 사이트 ↗</a>
              <a class="dir-link-btn" href="${escapeHTML(jobAlioQuery)}" target="_blank" rel="noopener noreferrer">잡알리오 ↗</a>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function populateOrgPresets() {
    const sel = document.getElementById("job-preset");
    if (!sel) return;
    sel.innerHTML =
      `<option value="">직접 입력 (선택 시 분야·근무지·URL 자동 채움)</option>` +
      PUBLIC_CORP_DIRECTORY.map(
        (corp, idx) => `<option value="${idx}">${escapeHTML(corp.name)} (${escapeHTML(corp.category)})</option>`
      ).join("");
  }

  // =========================================================================
  // Modals: Open / Close / Detail / Add-Edit / Backup
  // =========================================================================
  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = true;
    const anyOpen = document.querySelector(".modal-backdrop:not([hidden])");
    if (!anyOpen) document.body.style.overflow = "";
  }

  function closeAllModals() {
    document.querySelectorAll(".modal-backdrop").forEach((m) => (m.hidden = true));
    document.body.style.overflow = "";
  }

  function openAddJobModal(prefillDeadline = "", prefillOrg = null) {
    const form = document.getElementById("job-form");
    form.reset();
    document.getElementById("job-id").value = "";
    document.getElementById("job-modal-eyebrow").textContent = "NEW POSTING";
    document.getElementById("job-modal-title").textContent = "새 채용공고 등록";
    document.getElementById("job-submit-btn").textContent = "등록하기";
    document.getElementById("job-form-error").hidden = true;
    document.getElementById("job-start-date").value = toISODate(getTodayLocal());
    document.getElementById("job-deadline").value = prefillDeadline || offsetDateStr(7);

    if (prefillOrg) {
      document.getElementById("job-org").value = prefillOrg.name || "";
      if (prefillOrg.category) document.getElementById("job-category").value = prefillOrg.category;
      document.getElementById("job-location").value = prefillOrg.location || "";
      document.getElementById("job-url").value = prefillOrg.url || "";
    }

    openModal("job-modal");
    if (prefillOrg) {
      document.getElementById("job-title").focus();
    } else {
      document.getElementById("job-org").focus();
    }
  }

  function openEditJobModal(jobId) {
    const job = state.jobs.find((j) => j.id === jobId);
    if (!job) return;
    closeModal("detail-modal");

    document.getElementById("job-preset").value = "";
    document.getElementById("job-id").value = job.id;
    document.getElementById("job-org").value = job.organization || "";
    document.getElementById("job-category").value = job.category || "에너지·발전";
    document.getElementById("job-title").value = job.title || "";
    document.getElementById("job-type").value = job.employmentType || "신입(정규직)";
    document.getElementById("job-status").value = job.status || "관심";
    document.getElementById("job-start-date").value = job.startDate || "";
    document.getElementById("job-deadline").value = job.deadline || "";
    document.getElementById("job-exam-date").value = job.examDate || "";
    document.getElementById("job-positions").value = job.positions || "";
    document.getElementById("job-headcount").value = job.headcount || "";
    document.getElementById("job-location").value = job.location || "";
    document.getElementById("job-salary").value = job.salary || "";
    document.getElementById("job-ncs").value = job.ncsSubjects || "";
    document.getElementById("job-url").value = job.applyUrl || "";
    document.getElementById("job-notes").value = job.notes || "";
    document.getElementById("job-bookmarked").checked = Boolean(job.bookmarked);

    document.getElementById("job-modal-eyebrow").textContent = "EDIT POSTING";
    document.getElementById("job-modal-title").textContent = "채용공고 정보 수정";
    document.getElementById("job-submit-btn").textContent = "수정 저장";
    document.getElementById("job-form-error").hidden = true;

    openModal("job-modal");
  }

  function openDetailModal(jobId) {
    const job = state.jobs.find((j) => j.id === jobId);
    if (!job) return;
    state.activeDetailId = job.id;

    const dday = getDDayMeta(job.deadline);
    document.getElementById("detail-badges").innerHTML = `
      <span class="dday-badge ${dday.cls}">${dday.label}</span>
      <span class="pill pill-category">${escapeHTML(job.category)}</span>
      <span class="pill pill-type">${escapeHTML(job.employmentType)}</span>
    `;
    document.getElementById("detail-org").textContent = job.organization;
    document.getElementById("detail-title").textContent = job.title;

    const starBtn = document.getElementById("detail-star-btn");
    starBtn.classList.toggle("is-active", Boolean(job.bookmarked));
    starBtn.textContent = job.bookmarked ? "★" : "☆";

    document.getElementById("detail-schedule").innerHTML = `
      <div class="schedule-box">
        <span>접수 시작일</span>
        <strong>${job.startDate ? formatKoreanDate(job.startDate) : "미입력"}</strong>
      </div>
      <div class="schedule-box is-highlight">
        <span>서류 마감일 (${dday.label})</span>
        <strong>${formatKoreanDate(job.deadline)}</strong>
      </div>
      <div class="schedule-box">
        <span>필기 예정일</span>
        <strong>${job.examDate ? formatKoreanDate(job.examDate) : "미정 / 추후공지"}</strong>
      </div>
    `;

    document.getElementById("detail-meta-grid").innerHTML = `
      <div class="detail-meta-item"><dt>모집 직렬 / 분야</dt><dd>${escapeHTML(job.positions || "채용공고 참조")}</dd></div>
      <div class="detail-meta-item"><dt>채용 인원</dt><dd>${escapeHTML(job.headcount || "00명")}</dd></div>
      <div class="detail-meta-item"><dt>근무 지역</dt><dd>${escapeHTML(job.location || "미입력")}</dd></div>
      <div class="detail-meta-item"><dt>참고 신입 초봉</dt><dd>${escapeHTML(job.salary || "ALIO 공시 참조")}</dd></div>
      <div class="detail-meta-item" style="grid-column: 1 / -1;"><dt>필기 과목 / 전형 요약</dt><dd>${escapeHTML(job.ncsSubjects || "채용공고 원문 확인")}</dd></div>
    `;

    document.getElementById("detail-status-pills").innerHTML = STATUS_LIST.map(
      (st) => `
        <button
          type="button"
          class="status-select-pill ${job.status === st ? "is-active" : ""}"
          data-set-status="${escapeHTML(st)}"
        >${escapeHTML(st)}</button>
      `
    ).join("");

    const notesEl = document.getElementById("detail-notes-input");
    notesEl.value = job.notes || "";
    document.getElementById("notes-saved-badge").hidden = true;

    const cleanOrgName = job.organization.replace(/\(.*?\)/g, "");
    const jobAlioUrl = `https://job.alio.go.kr/recruit.do?keyword=${encodeURIComponent(cleanOrgName)}`;
    const alioUrl = `https://www.alio.go.kr/item/itemOrganList.do?searchWord=${encodeURIComponent(cleanOrgName)}`;

    document.getElementById("detail-external-links").innerHTML = `
      ${
        job.applyUrl
          ? `<a class="btn btn-primary btn-sm" href="${escapeHTML(safeUrl(job.applyUrl))}" target="_blank" rel="noopener noreferrer">공고 원문 / 채용관 바로가기 ↗</a>`
          : ""
      }
      <a class="btn btn-secondary btn-sm" href="${escapeHTML(jobAlioUrl)}" target="_blank" rel="noopener noreferrer">잡알리오에서 검색 ↗</a>
      <a class="btn btn-secondary btn-sm" href="${escapeHTML(alioUrl)}" target="_blank" rel="noopener noreferrer">ALIO 연봉·경영공시 보기 ↗</a>
    `;

    openModal("detail-modal");
  }

  function openBackupModal() {
    const bookmarked = state.jobs.filter((j) => j.bookmarked).length;
    document.getElementById("backup-stat-box").innerHTML = `
      <div><strong>${state.jobs.length}</strong><span>전체 공고</span></div>
      <div><strong>${bookmarked}</strong><span>북마크</span></div>
      <div><strong>${state.links.length}</strong><span>즐겨찾기 링크</span></div>
    `;
    openModal("backup-modal");
  }

  // =========================================================================
  // View Switching & Full Re-render
  // =========================================================================
  function switchView(viewName) {
    state.activeView = viewName;
    document.querySelectorAll(".nav-tab").forEach((tab) => {
      const active = tab.dataset.view === viewName;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-pressed", String(active));
    });
    document.querySelectorAll(".view-section").forEach((sec) => {
      const active = sec.id === `view-${viewName}`;
      sec.hidden = !active;
      sec.classList.toggle("is-active", active);
    });

    if (viewName === "calendar") renderCalendar();
    if (viewName === "alio") renderAlioView();
    if (viewName === "portals") {
      renderCustomLinks();
      renderDirectory();
    }
  }

  function renderAll() {
    renderHeaderDate();
    renderKPIs();
    renderUrgentStrip();
    renderBoard();
    if (state.activeView === "calendar") renderCalendar();
    if (state.activeView === "alio") renderAlioView();
    if (state.activeView === "portals") {
      renderCustomLinks();
      renderDirectory();
    }
  }

  function resetAllFilters() {
    state.filters = {
      category: "전체",
      search: "",
      type: "all",
      status: "all",
      sort: "deadline-asc",
      bookmarkOnly: false,
      hideClosed: true,
      urgentOnly: false,
      activeApplyOnly: false,
    };
    syncFilterInputs();
    renderAll();
  }

  function syncFilterInputs() {
    document.getElementById("filter-search").value = state.filters.search;
    document.getElementById("filter-type").value = state.filters.type;
    document.getElementById("filter-status").value = state.filters.status;
    document.getElementById("filter-sort").value = state.filters.sort;
    document.getElementById("filter-bookmark-only").checked = state.filters.bookmarkOnly;
    document.getElementById("filter-hide-closed").checked = state.filters.hideClosed;
  }

  // =========================================================================
  // Toast
  // =========================================================================
  function showToast(message) {
    const wrap = document.getElementById("toast-container");
    if (!wrap) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    wrap.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(6px)";
      toast.style.transition = "opacity 0.2s, transform 0.2s";
      setTimeout(() => toast.remove(), 220);
    }, 2400);
  }

  // =========================================================================
  // Admin Authentication Gate
  // =========================================================================
  function isAdminAuthenticated() {
    try {
      return (
        sessionStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) === "1" ||
        localStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) === "1"
      );
    } catch {
      return false;
    }
  }

  function unlockAdminGate() {
    const gate = document.getElementById("auth-gate");
    if (gate) gate.hidden = true;
    document.body.classList.remove("is-locked");
  }

  function lockAdminGate() {
    closeAllModals();
    const gate = document.getElementById("auth-gate");
    const form = document.getElementById("auth-form");
    const errEl = document.getElementById("auth-error");
    const pwInput = document.getElementById("auth-password");
    const pwToggle = document.getElementById("auth-toggle-pw");
    if (form) form.reset();
    if (errEl) errEl.hidden = true;
    if (pwInput) pwInput.type = "password";
    if (pwToggle) {
      pwToggle.textContent = "보기";
      pwToggle.setAttribute("aria-pressed", "false");
    }
    if (gate) gate.hidden = false;
    document.body.classList.add("is-locked");
    setTimeout(() => document.getElementById("auth-id")?.focus(), 40);
  }

  // =========================================================================
  // Event Listeners
  // =========================================================================
  function bindEvents() {
    // Admin login & logout
    document.getElementById("auth-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const idEl = document.getElementById("auth-id");
      const pwEl = document.getElementById("auth-password");
      const rememberEl = document.getElementById("auth-remember");
      const errEl = document.getElementById("auth-error");
      const cardEl = document.getElementById("auth-card");

      const inputId = (idEl?.value || "").trim();
      const inputPw = pwEl?.value || "";

      if (inputId === ADMIN_CREDENTIALS.ID && inputPw === ADMIN_CREDENTIALS.PWD) {
        try {
          sessionStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, "1");
          if (rememberEl?.checked) {
            localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, "1");
          } else {
            localStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
          }
        } catch {
          // ignore storage errors
        }
        if (errEl) errEl.hidden = true;
        unlockAdminGate();
        showToast("관리자 모드로 로그인했습니다.");
      } else {
        if (errEl) {
          errEl.textContent = "아이디 또는 비밀번호가 올바르지 않습니다.";
          errEl.hidden = false;
        }
        if (cardEl) {
          cardEl.classList.remove("is-shake");
          void cardEl.offsetWidth;
          cardEl.classList.add("is-shake");
        }
        pwEl?.focus();
        pwEl?.select();
      }
    });

    document.getElementById("auth-toggle-pw")?.addEventListener("click", () => {
      const pwEl = document.getElementById("auth-password");
      const btn = document.getElementById("auth-toggle-pw");
      if (!pwEl || !btn) return;
      const show = pwEl.type === "password";
      pwEl.type = show ? "text" : "password";
      btn.textContent = show ? "숨김" : "보기";
      btn.setAttribute("aria-pressed", String(show));
    });

    document.getElementById("btn-logout")?.addEventListener("click", () => {
      try {
        sessionStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
        localStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
      } catch {
        // ignore
      }
      lockAdminGate();
      showToast("관리자 모드에서 로그아웃했습니다.");
    });

    // Top navigation
    document.querySelectorAll(".nav-tab").forEach((tab) => {
      tab.addEventListener("click", () => switchView(tab.dataset.view));
    });

    document.querySelector(".brand")?.addEventListener("click", (e) => {
      e.preventDefault();
      switchView("board");
    });

    document.querySelectorAll("[data-view-jump]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.viewJump));
    });

    // Theme toggle
    document.getElementById("btn-theme-toggle")?.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "light";
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem(STORAGE_KEYS.THEME, next);
    });

    // Header CTA buttons
    document.getElementById("btn-add-job")?.addEventListener("click", () => openAddJobModal());
    document.getElementById("btn-empty-add")?.addEventListener("click", () => openAddJobModal());
    document.getElementById("btn-backup-open")?.addEventListener("click", openBackupModal);

    // KPI interactive filters
    document.querySelectorAll(".kpi-card").forEach((card) => {
      card.addEventListener("click", () => {
        const type = card.dataset.kpiFilter;
        switchView("board");
        if (type === "open") {
          state.filters.urgentOnly = false;
          state.filters.bookmarkOnly = false;
          state.filters.activeApplyOnly = false;
          state.filters.hideClosed = true;
        } else if (type === "urgent") {
          const next = !state.filters.urgentOnly;
          state.filters.urgentOnly = next;
          state.filters.activeApplyOnly = false;
          if (next) state.filters.hideClosed = true;
        } else if (type === "bookmarked") {
          state.filters.bookmarkOnly = !state.filters.bookmarkOnly;
          state.filters.urgentOnly = false;
          state.filters.activeApplyOnly = false;
        } else if (type === "active-apply") {
          const next = !state.filters.activeApplyOnly;
          state.filters.activeApplyOnly = next;
          state.filters.urgentOnly = false;
          if (next) state.filters.hideClosed = false;
        }
        syncFilterInputs();
        renderAll();
      });
    });

    // Board filters
    document.getElementById("category-tabs")?.addEventListener("click", (e) => {
      const pill = e.target.closest("[data-category]");
      if (!pill) return;
      state.filters.category = pill.dataset.category;
      renderBoard();
    });

    document.getElementById("filter-search")?.addEventListener("input", (e) => {
      state.filters.search = e.target.value;
      renderBoard();
    });

    document.getElementById("filter-type")?.addEventListener("change", (e) => {
      state.filters.type = e.target.value;
      renderBoard();
    });

    document.getElementById("filter-status")?.addEventListener("change", (e) => {
      state.filters.status = e.target.value;
      renderBoard();
    });

    document.getElementById("filter-sort")?.addEventListener("change", (e) => {
      state.filters.sort = e.target.value;
      renderBoard();
    });

    document.getElementById("filter-bookmark-only")?.addEventListener("change", (e) => {
      state.filters.bookmarkOnly = e.target.checked;
      renderKPIs();
      renderBoard();
    });

    document.getElementById("filter-hide-closed")?.addEventListener("change", (e) => {
      state.filters.hideClosed = e.target.checked;
      renderBoard();
    });

    document.getElementById("btn-reset-filters")?.addEventListener("click", resetAllFilters);
    document.getElementById("btn-empty-reset")?.addEventListener("click", resetAllFilters);

    // Layout toggle
    document.querySelectorAll(".layout-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.layout = btn.dataset.layout;
        state.userPickedBoardLayout = true;
        syncLayoutButtons();
        renderBoard();
      });
    });

    // Global delegated clicks (Star toggle, Open detail, Delete custom link, Directory filter)
    document.addEventListener("click", (e) => {
      const starBtn = e.target.closest("[data-toggle-star]");
      if (starBtn) {
        e.stopPropagation();
        const id = starBtn.dataset.toggleStar;
        const job = state.jobs.find((j) => j.id === id);
        if (job) {
          job.bookmarked = !job.bookmarked;
          saveJobs();
          renderAll();
          showToast(job.bookmarked ? `★ ${job.organization} 북마크에 추가됨` : `${job.organization} 북마크 해제`);
        }
        return;
      }

      const detailTrigger = e.target.closest("[data-open-detail]");
      if (detailTrigger) {
        openDetailModal(detailTrigger.dataset.openDetail);
        return;
      }

      const calCell = e.target.closest("[data-cal-date]");
      if (calCell) {
        state.calendar.selectedDate = calCell.dataset.calDate;
        const parsed = parseISODate(state.calendar.selectedDate);
        if (parsed && (parsed.getMonth() !== state.calendar.month || parsed.getFullYear() !== state.calendar.year)) {
          state.calendar.year = parsed.getFullYear();
          state.calendar.month = parsed.getMonth();
        }
        renderCalendar();
        return;
      }

      const delLinkBtn = e.target.closest("[data-delete-link]");
      if (delLinkBtn) {
        const id = delLinkBtn.dataset.deleteLink;
        state.links = state.links.filter((l) => l.id !== id);
        saveLinks();
        renderCustomLinks();
        showToast("즐겨찾기 링크를 삭제했습니다.");
        return;
      }

      const dirPill = e.target.closest("[data-dir-cat]");
      if (dirPill) {
        state.directoryCategory = dirPill.dataset.dirCat;
        renderDirectory();
        return;
      }

      // ALIO view delegated clicks
      const alioStatBtn = e.target.closest("[data-alio-stat]");
      if (alioStatBtn) {
        const key = alioStatBtn.dataset.alioStat;
        state.alio.page = 1;
        if (key === "fav") {
          state.alio.favOnly = !state.alio.favOnly;
          document.getElementById("alio-fav-only").checked = state.alio.favOnly;
        } else if (key === "affiliate") {
          const nextAff = state.alio.affiliate === "affiliate" ? "all" : "affiliate";
          state.alio.affiliate = nextAff;
          if (nextAff === "affiliate") {
            state.alio.type = "전체";
            state.alio.favOnly = false;
            document.getElementById("alio-fav-only").checked = false;
          }
          document.getElementById("alio-filter-affiliate").value = nextAff;
        } else {
          state.alio.type = key;
          state.alio.affiliate = "all";
          state.alio.favOnly = false;
          document.getElementById("alio-filter-affiliate").value = "all";
          document.getElementById("alio-fav-only").checked = false;
        }
        renderAlioView();
        return;
      }

      const alioTypeBtn = e.target.closest("[data-alio-type]");
      if (alioTypeBtn) {
        state.alio.type = alioTypeBtn.dataset.alioType;
        state.alio.page = 1;
        renderAlioView();
        return;
      }

      const alioDetailBtn = e.target.closest("[data-alio-detail]");
      if (alioDetailBtn) {
        openAlioDetailModal(alioDetailBtn.dataset.alioDetail);
        return;
      }

      const alioPageBtn = e.target.closest("[data-alio-page]");
      if (alioPageBtn && !alioPageBtn.disabled) {
        const targetPage = Number(alioPageBtn.dataset.alioPage);
        if (!Number.isNaN(targetPage) && targetPage >= 1) {
          state.alio.page = targetPage;
          renderAlioView();
          document.getElementById("alio-results-count")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
        return;
      }

      const alioFavBtn = e.target.closest("[data-alio-fav]");
      if (alioFavBtn) {
        const id = alioFavBtn.dataset.alioFav;
        const org = getAllAlioInstitutions().find((o) => o.id === id);
        if (state.alioFavs.has(id)) {
          state.alioFavs.delete(id);
          if (org) showToast(`${org.name} 관심기관 해제`);
        } else {
          state.alioFavs.add(id);
          if (org) showToast(`★ ${org.name} 관심기관으로 찜했습니다.`);
        }
        saveAlioFavs();
        renderAlioView();
        return;
      }

      const alioRegBtn = e.target.closest("[data-alio-register-job]");
      if (alioRegBtn) {
        const id = alioRegBtn.dataset.alioRegisterJob;
        const org = getAllAlioInstitutions().find((o) => o.id === id);
        if (org) openAddJobModal("", org);
        return;
      }

      const closeBtn = e.target.closest("[data-close-modal]");
      if (closeBtn) {
        closeModal(closeBtn.dataset.closeModal);
        return;
      }
    });

    // Keyboard support for clickable card bodies
    document.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && e.target.matches(".job-card-body[data-open-detail]")) {
        e.preventDefault();
        openDetailModal(e.target.dataset.openDetail);
      }
    });

    // Backdrop click closes modal
    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModal(backdrop.id);
      });
    });

    // Escape key closes modal
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAllModals();
    });

    // Calendar navigation
    document.getElementById("cal-prev")?.addEventListener("click", () => {
      state.calendar.month--;
      if (state.calendar.month < 0) {
        state.calendar.month = 11;
        state.calendar.year--;
      }
      renderCalendar();
    });

    document.getElementById("cal-next")?.addEventListener("click", () => {
      state.calendar.month++;
      if (state.calendar.month > 11) {
        state.calendar.month = 0;
        state.calendar.year++;
      }
      renderCalendar();
    });

    document.getElementById("cal-today")?.addEventListener("click", () => {
      const now = getTodayLocal();
      state.calendar.year = now.getFullYear();
      state.calendar.month = now.getMonth();
      state.calendar.selectedDate = toISODate(now);
      renderCalendar();
    });

    document.getElementById("cal-bookmark-only")?.addEventListener("change", (e) => {
      state.calendar.bookmarkOnly = e.target.checked;
      renderCalendar();
    });

    document.getElementById("cal-show-exam")?.addEventListener("change", (e) => {
      state.calendar.showExam = e.target.checked;
      renderCalendar();
    });

    document.getElementById("btn-add-for-date")?.addEventListener("click", () => {
      openAddJobModal(state.calendar.selectedDate);
    });

    // Job Preset auto-fill
    document.getElementById("job-preset")?.addEventListener("change", (e) => {
      const idx = e.target.value;
      if (idx === "") return;
      const corp = PUBLIC_CORP_DIRECTORY[Number(idx)];
      if (!corp) return;
      document.getElementById("job-org").value = corp.name;
      document.getElementById("job-category").value = corp.category;
      document.getElementById("job-location").value = corp.location;
      document.getElementById("job-url").value = corp.url;
    });

    // Job Add / Edit Submit
    document.getElementById("job-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const errEl = document.getElementById("job-form-error");
      const id = document.getElementById("job-id").value.trim();
      const organization = document.getElementById("job-org").value.trim();
      const title = document.getElementById("job-title").value.trim();
      const deadline = document.getElementById("job-deadline").value.trim();

      if (!organization || !title || !deadline) {
        errEl.textContent = "기관명, 공고명, 서류 마감일은 필수 입력 항목입니다.";
        errEl.hidden = false;
        return;
      }

      const payload = {
        id: id || generateId("job"),
        organization,
        category: document.getElementById("job-category").value,
        title,
        employmentType: document.getElementById("job-type").value,
        status: document.getElementById("job-status").value,
        startDate: document.getElementById("job-start-date").value,
        deadline,
        examDate: document.getElementById("job-exam-date").value,
        positions: document.getElementById("job-positions").value.trim(),
        headcount: document.getElementById("job-headcount").value.trim(),
        location: document.getElementById("job-location").value.trim(),
        salary: document.getElementById("job-salary").value.trim(),
        ncsSubjects: document.getElementById("job-ncs").value.trim(),
        applyUrl: document.getElementById("job-url").value.trim(),
        notes: document.getElementById("job-notes").value.trim(),
        bookmarked: document.getElementById("job-bookmarked").checked,
      };

      if (id) {
        const idx = state.jobs.findIndex((j) => j.id === id);
        if (idx !== -1) {
          payload.createdAt = state.jobs[idx].createdAt || Date.now();
          state.jobs[idx] = payload;
        }
        showToast(`${organization} 공고를 수정했습니다.`);
      } else {
        payload.createdAt = Date.now();
        state.jobs.unshift(payload);
        const addedDiff = diffFromToday(payload.deadline);
        if (addedDiff !== null && addedDiff < 0 && state.filters.hideClosed) {
          showToast(`${organization} 등록 완료 (마감 공고는 '마감 제외' 해제 시 표시됩니다)`);
        } else {
          showToast(`${organization} 공고를 등록했습니다.`);
        }
      }

      saveJobs();
      closeModal("job-modal");
      renderAll();
    });

    // Detail Modal actions
    document.getElementById("detail-star-btn")?.addEventListener("click", () => {
      const job = state.jobs.find((j) => j.id === state.activeDetailId);
      if (!job) return;
      job.bookmarked = !job.bookmarked;
      saveJobs();
      openDetailModal(job.id);
      renderAll();
    });

    document.getElementById("detail-status-pills")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-set-status]");
      if (!btn) return;
      const job = state.jobs.find((j) => j.id === state.activeDetailId);
      if (!job) return;
      job.status = btn.dataset.setStatus;
      saveJobs();
      openDetailModal(job.id);
      renderAll();
      showToast(`지원 상태를 '${job.status}'(으)로 변경했습니다.`);
    });

    let noteTimer = null;
    const flushDetailNotes = () => {
      const notesEl = document.getElementById("detail-notes-input");
      const job = state.jobs.find((j) => j.id === state.activeDetailId);
      if (!job || !notesEl) return;
      job.notes = notesEl.value;
      saveJobs();
      renderBoard();
    };

    document.getElementById("detail-notes-input")?.addEventListener("input", () => {
      clearTimeout(noteTimer);
      noteTimer = setTimeout(() => {
        flushDetailNotes();
        const savedBadge = document.getElementById("notes-saved-badge");
        if (savedBadge) {
          savedBadge.hidden = false;
          setTimeout(() => (savedBadge.hidden = true), 1500);
        }
      }, 300);
    });

    document.getElementById("detail-notes-input")?.addEventListener("blur", () => {
      clearTimeout(noteTimer);
      flushDetailNotes();
    });

    document.getElementById("detail-edit-btn")?.addEventListener("click", () => {
      if (state.activeDetailId) openEditJobModal(state.activeDetailId);
    });

    document.getElementById("detail-delete-btn")?.addEventListener("click", () => {
      const job = state.jobs.find((j) => j.id === state.activeDetailId);
      if (!job) return;
      if (!window.confirm(`'${job.organization} - ${job.title}' 공고를 삭제할까요?`)) return;
      state.jobs = state.jobs.filter((j) => j.id !== job.id);
      saveJobs();
      closeModal("detail-modal");
      renderAll();
      showToast("공고를 삭제했습니다.");
    });

    // Custom Link Modal
    document.getElementById("btn-add-link")?.addEventListener("click", () => {
      document.getElementById("link-form").reset();
      document.getElementById("link-form-error").hidden = true;
      openModal("link-modal");
      document.getElementById("link-name").focus();
    });

    document.getElementById("link-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("link-name").value.trim();
      const url = document.getElementById("link-url").value.trim();
      const tag = document.getElementById("link-tag").value.trim();
      const desc = document.getElementById("link-desc").value.trim();
      const errEl = document.getElementById("link-form-error");

      if (!name || !url) {
        errEl.textContent = "사이트 이름과 URL을 입력해 주세요.";
        errEl.hidden = false;
        return;
      }

      state.links.unshift({
        id: generateId("link"),
        name,
        url: safeUrl(url),
        tag,
        desc,
      });
      saveLinks();
      closeModal("link-modal");
      renderCustomLinks();
      showToast(`'${name}' 즐겨찾기를 추가했습니다.`);
    });

    // ALIO filters & controls
    document.getElementById("alio-search")?.addEventListener("input", (e) => {
      state.alio.search = e.target.value;
      state.alio.page = 1;
      renderAlioView();
    });

    document.getElementById("alio-filter-ministry")?.addEventListener("change", (e) => {
      state.alio.ministry = e.target.value;
      state.alio.page = 1;
      renderAlioView();
    });

    document.getElementById("alio-filter-city")?.addEventListener("change", (e) => {
      state.alio.city = e.target.value;
      state.alio.page = 1;
      renderAlioView();
    });

    document.getElementById("alio-filter-category")?.addEventListener("change", (e) => {
      state.alio.category = e.target.value;
      state.alio.page = 1;
      renderAlioView();
    });

    document.getElementById("alio-filter-affiliate")?.addEventListener("change", (e) => {
      state.alio.affiliate = e.target.value;
      state.alio.page = 1;
      renderAlioView();
    });

    document.getElementById("alio-sort")?.addEventListener("change", (e) => {
      state.alio.sort = e.target.value;
      state.alio.page = 1;
      renderAlioView();
    });

    document.getElementById("alio-fav-only")?.addEventListener("change", (e) => {
      state.alio.favOnly = e.target.checked;
      state.alio.page = 1;
      renderAlioView();
    });

    document.getElementById("alio-page-size")?.addEventListener("change", (e) => {
      state.alio.pageSize = Number(e.target.value) || 50;
      state.alio.page = 1;
      renderAlioView();
    });

    document.getElementById("btn-alio-reset")?.addEventListener("click", resetAlioFilters);
    document.getElementById("btn-alio-empty-reset")?.addEventListener("click", resetAlioFilters);

    // ALIO Detail Modal controls
    document.getElementById("alio-detail-tabs")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-dtab]");
      if (!btn) return;
      const tab = btn.dataset.dtab;
      state.alio.activeDetailTab = tab;
      document.querySelectorAll("#alio-detail-tabs .alio-dtab").forEach((b) => {
        const active = b.dataset.dtab === tab;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      const org = getAllAlioInstitutions().find((o) => o.id === state.alio.activeOrgId);
      if (org) renderAlioDetailPanel(org, tab);
    });

    document.getElementById("alio-detail-fav-btn")?.addEventListener("click", () => {
      const id = state.alio.activeOrgId;
      if (!id) return;
      const org = getAllAlioInstitutions().find((o) => o.id === id);
      const favBtn = document.getElementById("alio-detail-fav-btn");
      if (state.alioFavs.has(id)) {
        state.alioFavs.delete(id);
        favBtn.classList.remove("is-active");
        favBtn.textContent = "☆";
        if (org) showToast(`${org.name} 관심기관 해제`);
      } else {
        state.alioFavs.add(id);
        favBtn.classList.add("is-active");
        favBtn.textContent = "★";
        if (org) showToast(`★ ${org.name} 관심기관으로 찜했습니다.`);
      }
      saveAlioFavs();
      renderAlioView();
    });

    document.getElementById("alio-detail-reg-btn")?.addEventListener("click", () => {
      const org = getAllAlioInstitutions().find((o) => o.id === state.alio.activeOrgId);
      closeModal("alio-detail-modal");
      if (org) openAddJobModal("", org);
    });

    document.querySelectorAll(".alio-layout-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.alio.layout = btn.dataset.alioLayout;
        state.userPickedAlioLayout = true;
        syncLayoutButtons();
        renderAlioView();
      });
    });

    // Auto-adjust layout when resizing between mobile and desktop
    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        applyResponsiveDefaults();
      }, 150);
    });

    const openAlioAddModal = () => {
      document.getElementById("alio-add-form").reset();
      document.getElementById("alio-form-error").hidden = true;
      openModal("alio-add-modal");
      document.getElementById("alio-in-name").focus();
    };
    document.getElementById("btn-alio-add")?.addEventListener("click", openAlioAddModal);
    document.getElementById("btn-alio-empty-add")?.addEventListener("click", openAlioAddModal);

    document.getElementById("alio-add-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("alio-in-name").value.trim();
      const errEl = document.getElementById("alio-form-error");
      if (!name) {
        errEl.textContent = "기관명을 입력해 주세요.";
        errEl.hidden = false;
        return;
      }
      const regionVal = document.getElementById("alio-in-region").value;
      const locVal = document.getElementById("alio-in-location").value.trim() || regionVal;
      const typeVal = document.getElementById("alio-in-type").value;
      const newOrg = {
        id: generateId("alio_user"),
        no: 999,
        name,
        alias: document.getElementById("alio-in-alias").value.trim(),
        rawType: typeVal,
        type: typeVal,
        ministry: document.getElementById("alio-in-ministry").value.trim() || "-",
        category: document.getElementById("alio-in-category").value,
        city: locVal,
        region: regionVal,
        location: locVal,
        address: locVal,
        url: document.getElementById("alio-in-url").value.trim(),
        established: "",
        ceo: "",
        isAffiliate: false,
      };
      state.alioCustom.unshift(newOrg);
      saveAlioCustom();
      closeModal("alio-add-modal");
      renderAlioView();
      showToast(`'${name}' 기관을 ALIO 현황에 추가했습니다.`);
    });

    document.getElementById("input-alio-csv")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const text = String(reader.result || "");
        const count = importAlioCSVText(text);
        if (count === -1) {
          showToast("CSV 첫 줄에 '기관명' 컬럼이 필요합니다. (UTF-8 CSV 권장)");
        } else if (count === 0) {
          showToast("불러올 기관 데이터가 없습니다.");
        } else {
          renderAlioView();
          showToast(`ALIO CSV에서 ${count}개 공공기관을 불러왔습니다.`);
        }
        e.target.value = "";
      };
      reader.readAsText(file, "utf-8");
    });

    // Backup & Restore
    document.getElementById("btn-export-json")?.addEventListener("click", () => {
      const payload = {
        app: "공취허브",
        version: 2,
        exportedAt: new Date().toISOString(),
        jobs: state.jobs,
        links: state.links,
        alioCustom: state.alioCustom,
        alioFavs: Array.from(state.alioFavs),
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `gongchwi-backup-${toISODate(getTodayLocal())}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast("JSON 백업 파일을 다운로드했습니다.");
    });

    document.getElementById("input-import-json")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!parsed || !Array.isArray(parsed.jobs)) {
            throw new Error("invalid");
          }
          state.jobs = parsed.jobs;
          if (Array.isArray(parsed.links)) state.links = parsed.links;
          if (Array.isArray(parsed.alioCustom)) {
            state.alioCustom = parsed.alioCustom;
            saveAlioCustom();
          }
          if (Array.isArray(parsed.alioFavs)) {
            state.alioFavs = new Set(parsed.alioFavs);
            saveAlioFavs();
          }
          saveJobs();
          saveLinks();
          closeModal("backup-modal");
          renderAll();
          showToast(`백업 복원 완료! (공고 ${state.jobs.length}건)`);
        } catch {
          showToast("올바른 공취허브 JSON 백업 파일이 아닙니다.");
        }
        e.target.value = "";
      };
      reader.readAsText(file, "utf-8");
    });

    document.getElementById("btn-reset-sample")?.addEventListener("click", () => {
      if (!window.confirm("현재 공고 목록을 초기 샘플 데이터로 복구할까요?")) return;
      state.jobs = createSeedJobs();
      state.links = createSeedLinks();
      saveJobs();
      saveLinks();
      closeModal("backup-modal");
      resetAllFilters();
      showToast("샘플 데이터로 복구했습니다.");
    });

    document.getElementById("btn-clear-all")?.addEventListener("click", () => {
      if (!window.confirm("등록된 모든 공고를 삭제할까요? (필요 시 먼저 JSON 백업을 해주세요)")) return;
      state.jobs = [];
      saveJobs();
      closeModal("backup-modal");
      renderAll();
      showToast("모든 공고를 비웠습니다.");
    });
  }

  function syncLayoutButtons() {
    document.querySelectorAll(".layout-btn").forEach((b) => {
      const active = b.dataset.layout === state.layout;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    document.querySelectorAll(".alio-layout-btn").forEach((b) => {
      const active = b.dataset.alioLayout === state.alio.layout;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    const pageSizeEl = document.getElementById("alio-page-size");
    if (pageSizeEl) pageSizeEl.value = String(state.alio.pageSize);
  }

  function applyResponsiveDefaults() {
    const mobile = isMobileViewport();
    let changed = false;

    if (!state.userPickedAlioLayout) {
      const desiredAlio = mobile ? "grid" : "table";
      if (state.alio.layout !== desiredAlio) {
        state.alio.layout = desiredAlio;
        changed = true;
      }
    }
    if (!state.userPickedBoardLayout && mobile && state.layout === "table") {
      state.layout = "grid";
      changed = true;
    }

    syncLayoutButtons();
    if (changed) {
      if (state.activeView === "alio") renderAlioView();
      if (state.activeView === "board") renderBoard();
    }
  }

  // =========================================================================
  // Init
  // =========================================================================
  function init() {
    loadState();
    populateOrgPresets();
    bindEvents();
    syncLayoutButtons();
    renderAll();
    if (isAdminAuthenticated()) {
      unlockAdminGate();
    } else {
      lockAdminGate();
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
