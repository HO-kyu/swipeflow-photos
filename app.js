const albums = [
  { id: "family", name: "가족", description: "아이, 부모님, 반려동물" },
  { id: "travel", name: "여행", description: "도시, 풍경, 숙소, 음식" },
  { id: "daily", name: "데일리", description: "일상 기록, 영수증 제외" },
  { id: "share", name: "공유용", description: "바로 보내고 싶은 베스트샷" },
];

const photos = [
  {
    id: 1,
    label: "Tokyo",
    title: "도쿄 야경 베스트",
    meta: "43장의 연속샷 중 하나\n2026.03.12",
    badge: "LIVE",
    albumHint: "travel",
    signal: "연속 촬영 + 야경 + 위치 정보",
    bg: "linear-gradient(135deg, #0d1f46, #1850a8 46%, #f18c4e), radial-gradient(circle at 80% 25%, rgba(255, 240, 196, 0.9), transparent 18%), radial-gradient(circle at 28% 35%, rgba(255, 255, 255, 0.2), transparent 14%)",
  },
  {
    id: 2,
    label: "Family",
    title: "주말 공원 산책",
    meta: "비슷한 컷 12장\n2026.03.15",
    badge: "PORTRAIT",
    albumHint: "family",
    signal: "인물 중심 + 자주 등장하는 얼굴",
    bg: "linear-gradient(160deg, #467a42, #8fbf6d 55%, #f2d18b), radial-gradient(circle at 22% 24%, rgba(255,255,255,0.55), transparent 12%)",
  },
  {
    id: 3,
    label: "Receipt",
    title: "카페 영수증",
    meta: "정리 후 삭제 후보\n2026.03.16",
    badge: "DOC",
    albumHint: "daily",
    signal: "문서형 이미지 + 임시 참고 가능성",
    bg: "linear-gradient(135deg, #7f5b44, #d2aa81 58%, #f4e8d8), repeating-linear-gradient(0deg, rgba(0,0,0,0.04), rgba(0,0,0,0.04) 2px, transparent 2px, transparent 18px)",
  },
  {
    id: 4,
    label: "Beach",
    title: "바다 + 사람 + 노을",
    meta: "공유할 가능성 높음\n2026.03.17",
    badge: "BEST SHOT",
    albumHint: "share",
    signal: "고품질 구도 + 공유 적합도 높음",
    bg: "linear-gradient(180deg, #f3bb6a, #fb8a68 42%, #406d9f 43%, #184066), radial-gradient(circle at 64% 18%, rgba(255, 242, 176, 0.82), transparent 12%)",
  },
  {
    id: 5,
    label: "Food",
    title: "여행 중 먹은 라멘",
    meta: "장소 태그 있음\n2026.03.18",
    badge: "LOCATION",
    albumHint: "travel",
    signal: "여행 장소 태그 + 음식 기록",
    bg: "linear-gradient(145deg, #552816, #aa4c1e 35%, #f0a53c 72%, #f7dec0), radial-gradient(circle at 50% 55%, rgba(255, 241, 221, 0.55), transparent 18%)",
  },
  {
    id: 6,
    label: "Pet",
    title: "소파 위 낮잠",
    meta: "움직임 많은 연사\n2026.03.18",
    badge: "CUTE",
    albumHint: "family",
    signal: "반려동물 얼굴 인식 + 연사 컷",
    bg: "linear-gradient(160deg, #6f5846, #b99875 55%, #f5e0bc), radial-gradient(circle at 70% 28%, rgba(255,255,255,0.4), transparent 14%)",
  },
  {
    id: 7,
    label: "Screenshot",
    title: "배송 안내 캡처",
    meta: "할 일 끝나면 삭제\n2026.03.20",
    badge: "TEMP",
    albumHint: "daily",
    signal: "스크린샷 + 단기 보관 패턴",
    bg: "linear-gradient(135deg, #535d7c, #8590ab 52%, #d4dae8), repeating-linear-gradient(180deg, rgba(255,255,255,0.18), rgba(255,255,255,0.18) 12px, transparent 12px, transparent 24px)",
  },
  {
    id: 8,
    label: "Friends",
    title: "보내주기 좋은 단체샷",
    meta: "카톡 공유 후보\n2026.03.21",
    badge: "SHARE",
    albumHint: "share",
    signal: "단체 사진 + 메시지 공유 의도 높음",
    bg: "linear-gradient(140deg, #21314a, #475a95 36%, #d06c66 70%, #f6c58d), radial-gradient(circle at 30% 20%, rgba(255,255,255,0.35), transparent 12%)",
  },
];

const actionMeta = {
  keep: { label: "보관", summary: "남겨둘 사진으로 보관", accent: "keep" },
  review: { label: "검토", summary: "임시 검토함으로 이동", accent: "review" },
  album: { label: "앨범", summary: "선택한 앨범으로 즉시 분류", accent: "album" },
};

const state = {
  selectedAlbum: albums[0].id,
  queue: [],
  stats: {
    keep: 0,
    review: 0,
    album: 0,
  },
  albumCounts: Object.fromEntries(albums.map((album) => [album.id, 0])),
  history: [],
};

const deck = document.getElementById("deck");
const statsGrid = document.getElementById("statsGrid");
const albumList = document.getElementById("albumList");
const albumOptions = document.getElementById("albumOptions");
const queueTitle = document.getElementById("queueTitle");
const progressChip = document.getElementById("progressChip");
const resetButton = document.getElementById("resetButton");
const undoButton = document.getElementById("undoButton");
const historyList = document.getElementById("historyList");
const suggestionTitle = document.getElementById("suggestionTitle");
const suggestionText = document.getElementById("suggestionText");
const summaryTitle = document.getElementById("summaryTitle");
const summaryText = document.getElementById("summaryText");
const template = document.getElementById("photoCardTemplate");

function findAlbum(albumId) {
  return albums.find((album) => album.id === albumId);
}

function topPhoto() {
  return state.queue[state.queue.length - 1];
}

function processedCount() {
  return photos.length - state.queue.length;
}

function completionPercent() {
  return Math.round((processedCount() / photos.length) * 100);
}

function resetState() {
  state.queue = photos.map((photo) => ({ ...photo }));
  state.stats = { keep: 0, review: 0, album: 0 };
  state.albumCounts = Object.fromEntries(albums.map((album) => [album.id, 0]));
  state.selectedAlbum = albums[0].id;
  state.history = [];
  render();
}

function renderAlbumOptions() {
  albumOptions.innerHTML = "";
  albums.forEach((album) => {
    const button = document.createElement("button");
    button.className = `album-pill ${state.selectedAlbum === album.id ? "active" : ""}`;
    button.textContent = album.name;
    button.type = "button";
    button.addEventListener("click", () => {
      state.selectedAlbum = album.id;
      renderAlbumOptions();
      renderSuggestion();
    });
    albumOptions.appendChild(button);
  });
}

function renderStats() {
  const processed = processedCount();
  const keepRate = processed ? Math.round((state.stats.keep / processed) * 100) : 0;
  const albumRate = processed ? Math.round((state.stats.album / processed) * 100) : 0;

  const statItems = [
    { title: "처리 완료", value: `${processed}`, caption: `${photos.length}장 중 ${completionPercent()}% 진행` },
    { title: "보관", value: `${state.stats.keep}`, caption: `남겨둘 사진 비율 ${keepRate}%` },
    { title: "검토", value: `${state.stats.review}`, caption: "삭제 전 임시 보관함" },
    { title: "앨범 배치", value: `${state.stats.album}`, caption: `자동 정리 체감 ${albumRate}%` },
  ];

  statsGrid.innerHTML = "";
  statItems.forEach((item) => {
    const box = document.createElement("article");
    box.className = "stat-box";
    box.innerHTML = `
      <p class="mini-title">${item.title}</p>
      <p class="stat-value">${item.value}</p>
      <p class="stat-caption">${item.caption}</p>
    `;
    statsGrid.appendChild(box);
  });
}

function renderAlbums() {
  albumList.innerHTML = "";
  albums.forEach((album) => {
    const row = document.createElement("article");
    row.className = `album-row ${state.selectedAlbum === album.id ? "active" : ""}`;
    row.innerHTML = `
      <div>
        <strong>${album.name}</strong>
        <span>${album.description}</span>
      </div>
      <div class="album-count">${state.albumCounts[album.id]}</div>
    `;
    albumList.appendChild(row);
  });
}

function renderHistory() {
  historyList.innerHTML = "";

  if (!state.history.length) {
    const empty = document.createElement("div");
    empty.className = "history-empty";
    empty.textContent = "아직 판단 기록이 없어요. 몇 장 넘기면 최근 기록이 여기에 쌓입니다.";
    historyList.appendChild(empty);
    return;
  }

  state.history
    .slice()
    .reverse()
    .slice(0, 4)
    .forEach((entry) => {
      const row = document.createElement("article");
      row.className = `history-row ${actionMeta[entry.action].accent}`;
      const albumText =
        entry.action === "album" ? ` · ${findAlbum(entry.albumId).name} 앨범` : "";
      row.innerHTML = `
        <div>
          <strong>${entry.photo.title}</strong>
          <span>${actionMeta[entry.action].label}${albumText}</span>
        </div>
        <div class="history-tag">${entry.photo.badge}</div>
      `;
      historyList.appendChild(row);
    });
}

function updateHeader() {
  const processed = processedCount();
  queueTitle.textContent =
    state.queue.length > 0
      ? `오늘 정리할 사진 ${state.queue.length}장`
      : "정리 완료, 다음 배치를 기다리는 중";
  progressChip.textContent = `${processed} / ${photos.length} 완료`;
  undoButton.disabled = state.history.length === 0;
}

function renderSuggestion() {
  const current = topPhoto();
  if (!current) {
    suggestionTitle.textContent = "이번 배치 추천이 모두 끝났어요.";
    suggestionText.textContent = "실서비스에서는 여기서 자동 앨범 생성과 삭제 후보 묶음을 제안할 수 있습니다.";
    return;
  }

  const recommendedAlbum = findAlbum(current.albumHint);
  const selectedAlbum = findAlbum(state.selectedAlbum);
  const aligned = current.albumHint === state.selectedAlbum;

  suggestionTitle.textContent = aligned
    ? `좋아요. 이 사진은 ${selectedAlbum.name} 앨범에 잘 맞아요.`
    : `추천은 ${recommendedAlbum.name} 앨범이에요. 지금 선택은 ${selectedAlbum.name}입니다.`;
  suggestionText.textContent = `${current.signal} 패턴을 기준으로 추천했습니다. 실제 앱에서는 온디바이스 분석으로 정확도를 높일 수 있어요.`;
}

function renderSummary() {
  const processed = processedCount();

  if (processed === 0) {
    summaryTitle.textContent = "아직 정리 중이에요";
    summaryText.textContent = "스와이프가 쌓이면 세션 절약 시간, 자동 분류 비율, 다음 추천 액션을 보여줍니다.";
    return;
  }

  if (state.queue.length > 0) {
    const bestAlbum = albums.reduce((best, album) =>
      state.albumCounts[album.id] > state.albumCounts[best.id] ? album : best
    );
    summaryTitle.textContent = `${processed}장 정리 완료, ${completionPercent()}% 진행 중`;
    summaryText.textContent = `${bestAlbum.name} 앨범이 가장 많이 쌓이고 있어요. 이 흐름을 월간 리마인드와 자동 앨범 추천으로 확장하면 구독형 가치가 생깁니다.`;
    return;
  }

  const reviewHeavy = state.stats.review >= 2;
  summaryTitle.textContent = reviewHeavy
    ? "정리 완료, 삭제 후보 검토가 남았어요"
    : "정리 완료, 바로 저장할 준비가 됐어요";
  summaryText.textContent = reviewHeavy
    ? `총 ${photos.length}장 중 ${state.stats.review}장이 검토함에 쌓였습니다. 다음 단계는 일괄 확인과 AI 삭제 추천입니다.`
    : `총 ${state.stats.album}장이 앨범으로 바로 들어갔습니다. 이 순간을 저장 완료 화면과 공유 CTA로 이어주면 리텐션이 좋아집니다.`;
}

function applyDecision(action, options = {}) {
  const current = topPhoto();
  if (!current) return;

  const albumId = action === "album" ? options.albumId ?? state.selectedAlbum : null;

  state.queue.pop();
  state.stats[action] += 1;
  if (action === "album") {
    state.albumCounts[albumId] += 1;
  }

  state.history.push({
    action,
    albumId,
    photo: current,
  });

  render();
}

function undoLastDecision() {
  const lastEntry = state.history.pop();
  if (!lastEntry) return;

  state.queue.push(lastEntry.photo);
  state.stats[lastEntry.action] -= 1;
  if (lastEntry.action === "album") {
    state.albumCounts[lastEntry.albumId] -= 1;
    state.selectedAlbum = lastEntry.albumId;
  }

  render();
}

function animateDecision(card, action) {
  const transforms = {
    keep: "translate(-160%, -8%) rotate(-20deg)",
    review: "translate(0, 145%) rotate(6deg)",
    album: "translate(160%, -8%) rotate(20deg)",
  };

  card.style.transform = transforms[action];
  card.style.opacity = "0";
  window.setTimeout(() => applyDecision(action), 180);
}

function attachGesture(card) {
  let startX = 0;
  let startY = 0;
  let deltaX = 0;
  let deltaY = 0;
  let active = false;

  const onPointerMove = (event) => {
    if (!active) return;
    deltaX = event.clientX - startX;
    deltaY = event.clientY - startY;
    const rotate = deltaX * 0.08;
    card.classList.add("is-dragging");
    card.style.transform = `translate(${deltaX}px, ${deltaY}px) rotate(${rotate}deg)`;
  };

  const cleanup = () => {
    active = false;
    deltaX = 0;
    deltaY = 0;
    card.classList.remove("is-dragging");
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("pointercancel", onPointerUp);
  };

  const onPointerUp = () => {
    if (!active) return;

    const action =
      deltaX < -90 ? "keep" : deltaX > 90 ? "album" : deltaY > 110 ? "review" : null;

    cleanup();

    if (action) {
      animateDecision(card, action);
    } else {
      card.style.transform = "";
    }
  };

  card.addEventListener("pointerdown", (event) => {
    if (card !== deck.lastElementChild) return;
    active = true;
    startX = event.clientX;
    startY = event.clientY;
    card.setPointerCapture(event.pointerId);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
  });
}

function createCard(photo, index) {
  const node = template.content.firstElementChild.cloneNode(true);
  const photoArea = node.querySelector(".card-photo");
  const badge = node.querySelector(".card-badge");
  const label = node.querySelector(".card-label");
  const title = node.querySelector(".card-title");
  const meta = node.querySelector(".card-meta");

  photoArea.style.setProperty("--photo-bg", photo.bg);
  badge.textContent = photo.badge;
  label.textContent = photo.label;
  title.textContent = photo.title;
  meta.textContent = photo.meta;

  const depth = state.queue.length - index - 1;
  node.style.transform = `translateY(${depth * 10}px) scale(${1 - depth * 0.03})`;
  node.style.zIndex = `${index + 1}`;
  node.style.opacity = `${Math.max(0.35, 1 - depth * 0.12)}`;
  if (depth === 0) attachGesture(node);
  return node;
}

function renderDeck() {
  deck.innerHTML = "";

  if (!state.queue.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.innerHTML = `
      <div>
        <p class="mini-title">Session Complete</p>
        <h3>이번 배치 정리가 끝났어요.</h3>
        <p>실서비스라면 여기서 앨범 저장, 삭제 일괄 확인, AI 추천 요약을 보여줄 수 있습니다.</p>
      </div>
    `;
    deck.appendChild(empty);
    return;
  }

  state.queue.forEach((photo, index) => {
    deck.appendChild(createCard(photo, index));
  });
}

function render() {
  renderAlbumOptions();
  renderDeck();
  renderStats();
  renderAlbums();
  renderHistory();
  renderSuggestion();
  renderSummary();
  updateHeader();
}

document.querySelectorAll("[data-action]").forEach((button) => {
  button.addEventListener("click", () => {
    const card = deck.lastElementChild;
    if (!card || !card.classList.contains("photo-card")) return;
    animateDecision(card, button.dataset.action);
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") applyDecision("keep");
  if (event.key === "ArrowDown") applyDecision("review");
  if (event.key === "ArrowRight") applyDecision("album");
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") undoLastDecision();
});

resetButton.addEventListener("click", resetState);
undoButton.addEventListener("click", undoLastDecision);

resetState();
