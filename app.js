/**
 * ==========================================
 * 월급 루팡 미터기 (Salary Thief Meter) App Core Logic
 * ==========================================
 */

// 1. 앱 내 공통 상수 및 설정 데이터
const CONVERSION_ITEMS = {
  coffee: 4500,     // 스타벅스 아메리카노 기준
  chicken: 20000,   // 프랜차이즈 반반치킨 기준
  nintendo: 360000  // 닌텐도 스위치 OLED 기준
};

const LUPANG_ACTIVITIES = [
  {
    id: 'poop',
    name: '🚽 똥때리기',
    emoji: '🚽',
    particle: '💩',
    flavor: '위대한 생리적 현상과 함께하는 고부가가치 창출 중'
  },
  {
    id: 'coffee',
    name: '☕ 커피 타임',
    emoji: '☕',
    particle: '☕',
    flavor: '카페인 수혈을 가장한 30분의 동료 친목 도모'
  },
  {
    id: 'space',
    name: '🧠 멍때리기',
    emoji: '🧠',
    particle: '✨',
    flavor: '뇌 리부팅을 통한 우주와 자아의 본질 탐구 중'
  },
  {
    id: 'surfing',
    name: '💻 딴짓하기',
    emoji: '💻',
    particle: '💸',
    flavor: '업무 검색을 가장한 특가 쇼핑 및 최신 뉴스 열람'
  },
  {
    id: 'walk',
    name: '🚶 비밀 산책',
    emoji: '🚶',
    particle: '🌳',
    flavor: '사무실 산소 부족으로 야외 공기 정화 미션 수행 중'
  }
];

// 2. 앱 상태 객체 (State Management)
let appState = {
  annualSalary: 4000,        // 연봉 기본값 (단위: 만 원)
  salaryPerSecond: 4.43,     // 초당 급여 (기본값)
  secondsElapsed: 0,         // 흘러간 초 단위 시간
  totalEarned: 0.0,          // 실시간 누적 루팡 금액
  isTracking: false,         // 타이머 구동 상태
  currentActivity: LUPANG_ACTIVITIES[0], // 현재 활성화된 루팡 행동
  timerId: null,             // 타이머 Interval ID
  particleId: null,          // 동전 파티클 Interval ID
  history: [],                // 로컬스토리지 저장용 세션 기록
  activityDurations: {        // 활동별 누적 초 기록
    poop: 0,
    coffee: 0,
    space: 0,
    surfing: 0,
    walk: 0
  }
};

// 3. DOM 요소 캐싱
const phoneClock = document.getElementById('phone-clock');
const viewSetup = document.getElementById('view-setup');
const viewMeter = document.getElementById('view-meter');
const viewDefense = document.getElementById('view-defense');
const viewReport = document.getElementById('view-report');

// Inputs / Buttons
const inputAnnualSalary = document.getElementById('annual-salary');
const btnStart = document.getElementById('btn-start');
const btnStop = document.getElementById('btn-stop');
const btnPauseResume = document.getElementById('btn-pause-resume');
const btnPanic = document.getElementById('btn-panic');
const btnReturn = document.getElementById('btn-return');
const btnClearHistory = document.getElementById('btn-clear-history');
const btnHomeIndicator = document.getElementById('btn-home-indicator');

// Dynamic Display Nodes
const activeIcon = document.getElementById('active-activity-icon');
const lupangTimer = document.getElementById('lupang-timer');
const salaryPerSecondDisplay = document.getElementById('salary-per-second-display');
const lupangAccumulatedInt = document.getElementById('lupang-accumulated-int');
const lupangAccumulatedFloat = document.getElementById('lupang-accumulated-float');
const activityCarousel = document.getElementById('activity-carousel');
const activityFlavorText = document.getElementById('activity-flavor-text');
const particleContainer = document.getElementById('particle-container');

// Trophy/Conversion Display Nodes
const itemCoffeeCount = document.getElementById('item-coffee-count');
const itemChickenCount = document.getElementById('item-chicken-count');
const itemSwitchCount = document.getElementById('item-switch-count');

// Report Display Nodes
const reportDateDisplay = document.getElementById('report-date-display');
const reportTotalTime = document.getElementById('report-total-time');
const reportTotalEarnings = document.getElementById('report-total-earnings');
const reportRankTitle = document.getElementById('report-rank-title');
const reportRankDesc = document.getElementById('report-rank-desc');
const reportRankBadge = document.getElementById('report-rank-badge');
const reportHistoryList = document.getElementById('report-history-list');

// Receipt Modal Nodes
const viewReceiptModal = document.getElementById('view-receipt-modal');
const receiptDate = document.getElementById('receipt-date');
const receiptAuthNo = document.getElementById('receipt-auth-no');
const receiptItemsList = document.getElementById('receipt-items-list');
const receiptTotalAmount = document.getElementById('receipt-total-amount');
const btnSaveImage = document.getElementById('btn-save-image');
const btnCloseReceipt = document.getElementById('btn-close-receipt');

// 4. 초기화 함수 (Init)
function initApp() {
  updatePhoneClock();
  setInterval(updatePhoneClock, 60000); // 1분마다 폰 시계 업데이트
  
  loadHistory();
  renderActivityCarousel();
  setupEventListeners();
}

// 5. 폰 시계 업데이트 (실제 현재 시간 반영)
function updatePhoneClock() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  phoneClock.textContent = `${hours}:${minutes}`;
}

// 6. 루팡 행동 캐러셀 렌더링
function renderActivityCarousel() {
  activityCarousel.innerHTML = '';
  LUPANG_ACTIVITIES.forEach((act, idx) => {
    const card = document.createElement('button');
    card.className = `activity-card flex-shrink-0 px-4 py-2.5 rounded-2xl border border-zinc-800 text-xs font-bold text-zinc-400 bg-black/40 hover:bg-zinc-900 transition-all select-none ${idx === 0 ? 'active' : ''}`;
    card.innerHTML = act.name;
    card.dataset.id = act.id;
    
    card.addEventListener('click', () => {
      // 모든 활성 상태 제거 후 현재 요소 활성화
      document.querySelectorAll('.activity-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      changeActivity(act.id);
    });

    activityCarousel.appendChild(card);
  });
}

// 7. 행동 상태 전환 처리
function changeActivity(activityId) {
  const act = LUPANG_ACTIVITIES.find(a => a.id === activityId);
  if (!act) return;

  appState.currentActivity = act;
  activeIcon.textContent = act.emoji;
  activityFlavorText.textContent = `"${act.flavor}"`;
  
  // 파티클 방출 주기 조정 또는 효과 변경 가능
}

// 8. 동전 파티클 애니메이션 발생기
function createCoinParticle() {
  if (!appState.isTracking) return;

  const particle = document.createElement('div');
  particle.className = 'coin-particle select-none';
  particle.textContent = appState.currentActivity.particle;
  
  // 랜덤 가로 위치 설정 (기기 내부 크기 안에서 바운드되도록)
  const containerWidth = particleContainer.offsetWidth || 350;
  const randomX = Math.floor(Math.random() * (containerWidth - 40)) + 20;
  particle.style.left = `${randomX}px`;
  particle.style.bottom = '80px'; // 카운터 카드 위쪽 근처에서 시작
  
  // 애니메이션 속도 및 스케일 무작위성 추가
  const duration = (Math.random() * 2 + 3).toFixed(2); // 3s ~ 5s
  particle.style.animation = `coinFloatUp ${duration}s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards`;

  particleContainer.appendChild(particle);

  // 애니메이션 종료 시 자동 요소 삭제
  setTimeout(() => {
    particle.remove();
  }, duration * 1000);
}

// 9. 핵심 계산 및 업데이트 루프 (정밀 1초 단위 타이머)
function tick() {
  appState.secondsElapsed += 1;
  appState.activityDurations[appState.currentActivity.id] += 1;
  appState.totalEarned = appState.secondsElapsed * appState.salaryPerSecond;
  
  lupangTimer.textContent = formatTime(appState.secondsElapsed);
  updateCounterDisplay(appState.totalEarned);
  updateConversions(appState.totalEarned);
}

function startTracking() {
  appState.secondsElapsed = 0;
  appState.totalEarned = 0.0;
  appState.isTracking = true;
  appState.activityDurations = {
    poop: 0,
    coffee: 0,
    space: 0,
    surfing: 0,
    walk: 0
  };

  // 초당 급여 계산: (연봉 * 10000원) / 9028800초
  const annualWon = appState.annualSalary * 10000;
  const rawSalaryPerSec = annualWon / 9028800;
  
  // 소수점 둘째 자리까지 정밀 계산하여 저장
  appState.salaryPerSecond = parseFloat(rawSalaryPerSec.toFixed(2));
  
  // UI 세팅
  salaryPerSecondDisplay.textContent = appState.salaryPerSecond.toFixed(2);
  updateCounterDisplay(0);
  lupangTimer.textContent = "00:00:00";
  
  // 1초 단위 타이머 시작
  appState.timerId = setInterval(tick, 1000);

  // 동전/지폐 파티클 연출 타이머 시작 (0.8초마다 방출)
  appState.particleId = setInterval(createCoinParticle, 800);
}

// 10. 적립금 천 단위 콤마 및 정밀 소수점 디스플레이 업데이트
function updateCounterDisplay(amount) {
  // 정수부와 소수부를 분리하여 세련된 디테일 연출
  const amountStr = amount.toFixed(2);
  const parts = amountStr.split('.');
  const intPart = parseInt(parts[0], 10).toLocaleString('ko-KR');
  const floatPart = '.' + parts[1];

  lupangAccumulatedInt.textContent = intPart;
  lupangAccumulatedFloat.textContent = floatPart;
}

// 11. 전리품 환산 계산
function updateConversions(earned) {
  const coffee = earned / CONVERSION_ITEMS.coffee;
  const chicken = earned / CONVERSION_ITEMS.chicken;
  const nintendo = earned / CONVERSION_ITEMS.nintendo;

  itemCoffeeCount.textContent = coffee.toFixed(2);
  itemChickenCount.textContent = chicken.toFixed(3);
  itemSwitchCount.textContent = nintendo.toFixed(4);
}

// 12. 시간 포맷 기능 (HH:MM:SS)
function formatTime(totalSeconds) {
  const hrs = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  const mins = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const secs = String(totalSeconds % 60).padStart(2, '0');
  return `${hrs}:${mins}:${secs}`;
}

// 13. 추적 일시 정지 및 재개
function togglePauseResume() {
  if (!appState.isTracking) return;

  if (btnPauseResume.textContent.trim() === "일시 정지") {
    // 일시 정지 모드 돌입
    clearInterval(appState.timerId);
    clearInterval(appState.particleId);
    btnPauseResume.textContent = "다시 시작";
    btnPauseResume.classList.replace('bg-zinc-800', 'bg-emerald-900');
    btnPauseResume.classList.replace('text-zinc-200', 'text-emerald-200');
    
    // 루프 작동 표시용 펄스 제거
    const activeDot = document.querySelector('.animate-pulse');
    if (activeDot) activeDot.classList.remove('animate-pulse');
  } else {
    // 재개 모드
    btnPauseResume.textContent = "일시 정지";
    btnPauseResume.classList.replace('bg-emerald-900', 'bg-zinc-800');
    btnPauseResume.classList.replace('text-emerald-200', 'text-zinc-200');
    
    // 타이머 다시 바인딩
    appState.timerId = setInterval(tick, 1000);

    // 파티클 다시 바인딩
    appState.particleId = setInterval(createCoinParticle, 800);
  }
}

// 14. 근무 종료 및 정산 처리
// 14. 근무 종료 및 영수증 준비
function getCurrentDateTimeString() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
}

function stopTrackingAndPrepareReceipt() {
  // 모든 인터벌 정리
  clearInterval(appState.timerId);
  clearInterval(appState.particleId);
  appState.isTracking = false;

  // 파티클 잔여 요소 청소
  document.querySelectorAll('.coin-particle').forEach(el => el.remove());

  // 영수증 시간 및 메타데이터 주입
  receiptDate.textContent = getCurrentDateTimeString();
  
  // 승인번호 생성 (타임스탬프 일부 + 랜덤값)
  const authVal = 'LUP-' + Date.now().toString().slice(-8) + '-' + Math.floor(Math.random() * 900 + 100);
  receiptAuthNo.textContent = authVal;

  // 품목 항목 동적 렌더링
  receiptItemsList.innerHTML = '';
  LUPANG_ACTIVITIES.forEach(act => {
    const secs = appState.activityDurations[act.id] || 0;
    // 0초 경과 에러 대처 및 노출 필터
    if (secs > 0 || (appState.secondsElapsed === 0 && act.id === appState.currentActivity.id)) {
      const amount = secs * appState.salaryPerSecond;
      const itemRow = document.createElement('div');
      itemRow.className = 'flex justify-between items-center text-4xs py-0.5 border-b border-dotted border-zinc-200 last:border-0';
      
      let displayName = '월급 루팡';
      if (act.id === 'poop') displayName = '화장실 대피 농땡이';
      else if (act.id === 'coffee') displayName = '탕비실 농땡이';
      else if (act.id === 'space') displayName = '오피스 멍때리기';
      else if (act.id === 'surfing') displayName = '인터넷 월급루팡';
      else if (act.id === 'walk') displayName = '비밀 산책 대피';

      itemRow.innerHTML = `
        <span class="w-1/2 text-zinc-800 font-bold truncate">${displayName}</span>
        <span class="w-1/4 text-center font-bold font-mono">${formatTime(secs)}</span>
        <span class="w-1/4 text-right font-bold font-mono">${parseInt(amount).toLocaleString('ko-KR')}원</span>
      `;
      receiptItemsList.appendChild(itemRow);
    }
  });

  // 최종 합계 금액 주입
  const finalEarnings = appState.totalEarned.toFixed(2);
  receiptTotalAmount.textContent = parseInt(finalEarnings.split('.')[0]).toLocaleString('ko-KR');

  // 모달 팝업 열기
  viewReceiptModal.classList.remove('hidden');
}

// 14-2. 영수증 이미지 파일 저장
function saveReceiptAsImage() {
  const captureArea = document.getElementById('receipt-capture-area');
  
  // html2canvas를 활용한 PNG 변환
  html2canvas(captureArea, {
    scale: 3, // 선명도 극대화를 위해 3배 확대
    backgroundColor: '#fafaf7',
    useCORS: true,
    logging: false
  }).then(canvas => {
    const link = document.createElement('a');
    link.download = `월급루팡_영수증_${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    
    // 저장 후 모달을 닫고 결과 보고서 화면 노출
    closeReceiptAndShowReport();
  }).catch(err => {
    console.error('영수증 캡처 실패:', err);
    alert('영수증 이미지 파일 변환 중 오류가 발생했습니다. 수동 닫기 후 정산을 진행하세요.');
  });
}

function closeReceiptAndShowReport() {
  viewReceiptModal.classList.add('hidden');
  stopTrackingAndShowReport();
}

function stopTrackingAndShowReport() {
  // 리포트 뷰 정보 입력
  const finalTime = formatTime(appState.secondsElapsed);
  const finalEarnings = appState.totalEarned.toFixed(2);
  const finalEarningsFormatted = parseInt(finalEarnings.split('.')[0]).toLocaleString('ko-KR') + '원';

  reportTotalTime.textContent = finalTime;
  reportTotalEarnings.textContent = finalEarningsFormatted;

  // 오늘 날짜 출력
  const now = new Date();
  const daysOfWeek = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
  const formattedDate = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')} ${daysOfWeek[now.getDay()]}`;
  reportDateDisplay.textContent = formattedDate;

  // 등급 산출
  const rank = calculateLupangRank(appState.totalEarned);
  reportRankTitle.textContent = rank.title;
  reportRankDesc.textContent = rank.desc;
  reportRankBadge.textContent = rank.badge;

  // 세션 기록을 로컬스토리지에 저장
  saveSession(formattedDate, finalTime, finalEarningsFormatted, rank.title);

  // 뷰 전환
  switchView(viewReport);
}

// 15. 누적 수익 기준 루팡 등급 산출
function calculateLupangRank(earned) {
  if (earned < 100) {
    return { title: '새싹 루팡 폼', desc: '루팡 세계에 이제 겨우 발을 들인 초짜 사원입니다.', badge: '🌱' };
  } else if (earned < 500) {
    return { title: '프로 똥때리개', desc: '생리적 정화 현상을 완벽한 부가가치로 승화시켰습니다.', badge: '🚽' };
  } else if (earned < 2000) {
    return { title: '커피 수혈 기사', desc: '사무실 내에서 커피 한 잔의 느긋함을 무기로 월급을 훔치는 노련한 전사.', badge: '☕' };
  } else if (earned < 10000) {
    return { title: '오피스 닌자', desc: '회사 업무 효율과 은밀한 딴짓의 오묘한 밸런스를 통달한 베테랑.', badge: '🥷' };
  } else {
    return { title: '신의 직장인', desc: '더 이상 올라갈 곳이 없습니다. 회사 자본을 활용해 경제적 해자를 구축하고 있습니다.', badge: '👑' };
  }
}

// 16. 세션 저장 및 히스토리 관리
function saveSession(date, time, earnings, rankTitle) {
  const newSession = { date, time, earnings, rankTitle };
  appState.history.unshift(newSession); // 최신 것을 앞으로
  
  // 최대 3개 기록만 보존
  if (appState.history.length > 3) {
    appState.history.pop();
  }

  localStorage.setItem('lupang_history', JSON.stringify(appState.history));
  renderHistory();
}

function loadHistory() {
  const saved = localStorage.getItem('lupang_history');
  if (saved) {
    appState.history = JSON.parse(saved);
  }
  renderHistory();
}

function renderHistory() {
  reportHistoryList.innerHTML = '';
  
  if (appState.history.length === 0) {
    reportHistoryList.innerHTML = `<div class="text-3xs text-zinc-600 text-center py-2 font-light">기록된 루팡 이력이 없습니다.</div>`;
    return;
  }

  appState.history.forEach(item => {
    const logItem = document.createElement('div');
    logItem.className = 'flex justify-between items-center text-3xs border-b border-zinc-900/60 pb-1.5 pt-0.5 last:border-b-0';
    logItem.innerHTML = `
      <div class="flex flex-col">
        <span class="text-zinc-300 font-semibold">${item.rankTitle}</span>
        <span class="text-zinc-500 font-light font-mono">${item.date}</span>
      </div>
      <div class="text-right font-mono font-bold">
        <div class="text-emerald-400">${item.earnings}</div>
        <div class="text-zinc-500 text-4xs">${item.time}</div>
      </div>
    `;
    reportHistoryList.appendChild(logItem);
  });
}

function clearHistory() {
  appState.history = [];
  localStorage.removeItem('lupang_history');
  renderHistory();
}

// 17. 뷰 스위처
function switchView(targetView) {
  viewSetup.classList.add('hidden');
  viewMeter.classList.add('hidden');
  viewDefense.classList.add('hidden');
  viewReport.classList.add('hidden');

  targetView.classList.remove('hidden');
}

// 18. 긴급 보스 감지 패닉 모드
let activeMeterIntervals = { timer: null, particle: null };
function triggerPanicMode() {
  // 원래 진행 중이던 인터벌 정지하고 임시 보존
  if (appState.isTracking) {
    clearInterval(appState.timerId);
    clearInterval(appState.particleId);
  }

  switchView(viewDefense);
}

function exitPanicMode() {
  if (!appState.isTracking) {
    switchView(viewSetup);
    return;
  }

  // 타이머 다시 활성화
  appState.timerId = setInterval(tick, 1000);

  // 파티클 타이머 다시 활성화
  appState.particleId = setInterval(createCoinParticle, 800);

  switchView(viewMeter);
}

// 19. 모든 이벤트 리스너 세팅
function setupEventListeners() {
  
  // 시작 버튼
  btnStart.addEventListener('click', () => {
    const salaryVal = parseInt(inputAnnualSalary.value, 10);
    if (isNaN(salaryVal) || salaryVal <= 0) {
      alert('올바른 연봉 금액을 입력해 주세요!');
      inputAnnualSalary.value = 4000;
      return;
    }

    appState.annualSalary = salaryVal;
    startTracking();
    switchView(viewMeter);
  });

  // 일시정지 및 다시시작
  btnPauseResume.addEventListener('click', togglePauseResume);

  // 정산 종료
  btnStop.addEventListener('click', stopTrackingAndPrepareReceipt);

  // 영수증 모달 제어 버튼
  btnSaveImage.addEventListener('click', saveReceiptAsImage);
  btnCloseReceipt.addEventListener('click', closeReceiptAndShowReport);

  // 긴급 패닉 보스 회피 버튼
  btnPanic.addEventListener('click', triggerPanicMode);

  // 패닉 뷰 더블클릭 시 탈출
  viewDefense.addEventListener('dblclick', exitPanicMode);

  // 결과 화면에서 처음으로 복귀
  btnReturn.addEventListener('click', () => {
    switchView(viewSetup);
  });

  // 히스토리 초기화
  btnClearHistory.addEventListener('click', clearHistory);

  // 하단 홈 가상 인디케이터 클릭 시 설정 또는 종료 처리
  btnHomeIndicator.addEventListener('click', () => {
    if (appState.isTracking) {
      if (confirm('근무를 종료하고 성과를 정산하시겠습니까?')) {
        stopTrackingAndPrepareReceipt();
      }
    } else {
      switchView(viewSetup);
    }
  });

  // 키보드 단축키 지원 (ESC 또는 Space 누르면 즉각 긴급 패닉 모드 전환)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (viewDefense.classList.contains('hidden')) {
        triggerPanicMode();
      } else {
        exitPanicMode();
      }
    }
  });
}

// 20. DomContentLoaded 이벤트 대기 및 초기화 실행
document.addEventListener('DOMContentLoaded', initApp);
