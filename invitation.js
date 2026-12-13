// 행사마다 이 설정을 수정합니다.
window.INVITATION = {
  eventId: "dhc-top-2026-89-inauguration",

  title: "2026 DHC TOP 3기\n8·9대 회장 이·취임식",
  motto: "감동3기",

  outgoingTitle: "DHC TOP 8대 이임회장",
  outgoingName: "정준수",
  incomingTitle: "DHC TOP 9대 취임회장",
  incomingName: "이정영",

  hostMessage: "여러분들을 정중히 모시고자 합니다.",

  // 예: "2026-12-17T11:00:00+09:00"
  startAt: "2026-12-17T18:00:00+09:00",
  endAt: "2026-12-17T20:00:00+09:00",

  address: "대구광역시 수성구 청수로 115 도도모",
  mapQuery: "",

  contactName: "도도모",
  phone: "053-766-6700",
  parkingInfo: "주차 공간이 다소 협소하오니 너른 양해 부탁드립니다.",

  // logo.jpg가 저장소 최상위에 있어야 합니다.
  image: "./logo.jpg",
  imageFit: "contain",
  imageAlt: "DHC TOP 감동3기 로고",

  // Firebase 콘솔에서 웹 앱 설정값을 복사해 입력하세요.
  const firebaseConfig = {
  apiKey: "AIzaSyC-O8Z7FFzwULPrWk9FndozQsgosUhVfqk",
  authDomain: "information-d8a4d.firebaseapp.com",
  projectId: "information-d8a4d",
  storageBucket: "information-d8a4d.firebasestorage.app",
  messagingSenderId: "1074962948727",
  appId: "1:1074962948727:web:82328ef034a640b4d2dc72",
  measurementId: "G-XSGDFNJ2E4"
};

(() => {
  const config = window.INVITATION || {};
  const $ = (id) => document.getElementById(id);

  function setText(id, value) {
    const element = $(id);
    if (element) element.textContent = value;
  }

  function parseDate(value) {
    if (!value) return null;

    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function getSeoulDateParts(date) {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Seoul",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(date);

    const result = {};

    for (const part of parts) {
      if (part.type !== "literal") {
        result[part.type] = Number(part.value);
      }
    }

    return result;
  }

  function formatKoreanDate(date) {
    const parts = getSeoulDateParts(date);
    return `${parts.year}년 ${parts.month}월 ${parts.day}일`;
  }

  function formatKoreanTime(date) {
    return new Intl.DateTimeFormat("ko-KR", {
      timeZone: "Asia/Seoul",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).format(date);
  }

  function isSameSeoulDay(first, second) {
    const a = getSeoulDateParts(first);
    const b = getSeoulDateParts(second);

    return (
      a.year === b.year &&
      a.month === b.month &&
      a.day === b.day
    );
  }

  const title = String(config.title || "행사 제목");
  const plainTitle = title.replace(/\s*\n\s*/g, " ").trim();
  const hostMessage = String(config.hostMessage || "모시는 글을 입력해 주세요.");
  const address = String(config.address || "").trim();
  const startDate = parseDate(config.startAt);
  const endDate = parseDate(config.endAt);

  document.title = `${plainTitle} | 모바일 초대장`;
  setText("eventTitle", title);
  setText("hostMessage", hostMessage);

  const mottoElement = $("eventMotto");
  if (mottoElement) {
    mottoElement.textContent = String(config.motto || "").trim();
    mottoElement.hidden = !mottoElement.textContent;
  }

  setText(
    "outgoingTitle",
    String(config.outgoingTitle || "")
  );
  setText(
    "outgoingName",
    String(config.outgoingName || "")
  );
  setText(
    "incomingTitle",
    String(config.incomingTitle || "")
  );
  setText(
    "incomingName",
    String(config.incomingName || "")
  );

  const leaderLines = $("leaderLines");
  if (leaderLines) {
    const hasLeaderInfo = [
      config.outgoingTitle,
      config.outgoingName,
      config.incomingTitle,
      config.incomingName
    ].some((value) => String(value || "").trim());

    leaderLines.hidden = !hasLeaderInfo;
  }

  setText(
    "eventAddressTop",
    address || "행사 장소를 invitation.js에 입력해 주세요."
  );
  setText(
    "locationAddress",
    address || "행사 장소를 invitation.js에 입력해 주세요."
  );

  // 날짜와 D-day
  let shareDateText = "";

  if (startDate) {
    const eventParts = getSeoulDateParts(startDate);
    const todayParts = getSeoulDateParts(new Date());

    const dayDifference = Math.round(
      (
        Date.UTC(eventParts.year, eventParts.month - 1, eventParts.day) -
        Date.UTC(todayParts.year, todayParts.month - 1, todayParts.day)
      ) / 86400000
    );

    const weekday = new Intl.DateTimeFormat("ko-KR", {
      timeZone: "Asia/Seoul",
      weekday: "short"
    }).format(startDate).replace("요일", "");

    const countdown =
      dayDifference > 0 ? `D-${dayDifference}` :
      dayDifference === 0 ? "D-DAY" :
      `D+${Math.abs(dayDifference)}`;

    shareDateText =
      `${formatKoreanDate(startDate)} (${weekday}) ` +
      `${formatKoreanTime(startDate)} · ${countdown}`;

    setText("eventDate", shareDateText);

    let timeText = `${formatKoreanTime(startDate)}부터`;

    if (endDate && endDate > startDate) {
      if (isSameSeoulDay(startDate, endDate)) {
        timeText =
          `${formatKoreanTime(startDate)} ~ ${formatKoreanTime(endDate)}`;
      } else {
        timeText =
          `${formatKoreanDate(startDate)} ${formatKoreanTime(startDate)} ~ ` +
          `${formatKoreanDate(endDate)} ${formatKoreanTime(endDate)}`;
      }
    }

    setText("eventTime", timeText);
  } else {
    setText("eventDate", "행사 날짜와 시간을 invitation.js에 입력해 주세요.");
    setText("eventTime", "시작 및 종료 시간을 입력해 주세요.");
  }

  // 대표 이미지
  const coverImage = $("coverImage");
  const coverFallback = $("coverFallback");

  if (coverImage && coverFallback) {
    coverImage.alt = String(config.imageAlt || plainTitle);

    if (config.imageFit === "contain") {
      coverImage.classList.add("image-contain");
    }

    const showImage = () => {
      coverImage.hidden = false;
      coverFallback.hidden = true;
    };

    const showFallback = () => {
      coverImage.hidden = true;
      coverFallback.hidden = false;
    };

    coverImage.addEventListener("load", showImage);
    coverImage.addEventListener("error", showFallback);

    if (config.image) {
      coverImage.src = config.image;

      // 이미지가 이미 로드된 경우에도 화면을 올바르게 갱신합니다.
      if (coverImage.complete) {
        if (coverImage.naturalWidth > 0) {
          showImage();
        } else {
          showFallback();
        }
      }
    } else {
      showFallback();
    }
  }

  // 연락처와 주차 정보
  const contactName = String(config.contactName || "").trim();
  const phone = String(config.phone || "").trim();
  const contactRow = $("contactRow");
  const phoneLink = $("phoneLink");

  setText("contactName", contactName || (phone ? "문의" : ""));

  if (contactRow) {
    contactRow.hidden = !contactName && !phone;
  }

  if (phoneLink) {
    if (phone) {
      phoneLink.href = `tel:${phone.replace(/[^\d+]/g, "")}`;
      phoneLink.hidden = false;
    } else {
      phoneLink.hidden = true;
    }
  }

  const parkingInfo = String(config.parkingInfo || "").trim();
  setText("parkingInfo", parkingInfo);

  const parkingRow = $("parkingRow");
  if (parkingRow) {
    parkingRow.hidden = !parkingInfo;
  }

  // 네이버 지도·카카오맵 검색 링크
  function configureMapLink(id, url) {
    const link = $(id);
    if (!link) return;

    if (!url) {
      link.href = "#";
      link.classList.add("is-disabled");
      link.setAttribute("aria-disabled", "true");

      link.addEventListener("click", (event) => {
        event.preventDefault();
        showToast("행사 주소를 invitation.js에 입력해 주세요.");
      });

      return;
    }

    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }

  const mapQuery = String(config.mapQuery || address).trim();

  configureMapLink(
    "naverMapButton",
    mapQuery
      ? `https://map.naver.com/p/search/${encodeURIComponent(mapQuery)}`
      : ""
  );

  configureMapLink(
    "kakaoMapButton",
    mapQuery
      ? `https://map.kakao.com/link/search/${encodeURIComponent(mapQuery)}`
      : ""
  );

  // 안내 메시지
  const toast = $("toast");
  let toastTimer;

  function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("is-visible");

    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2500);
  }

  // 참석 회신 버튼을 누르면 RSVP 양식으로 이동
  $("bottomRsvp")?.addEventListener("click", () => {
    $("rsvpSection")?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  });

  // 초대장 공유
  async function shareInvitation() {
    const shareData = {
      title: plainTitle,
      text: `${shareDateText}\n${address}`.trim(),
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if (error && error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("초대장 링크를 복사했어요.");
    } catch {
      window.prompt("초대장 주소를 복사해 주세요.", window.location.href);
    }
  }

  $("bottomShare")?.addEventListener("click", shareInvitation);

  // 캘린더 파일 생성
  function escapeIcs(value) {
    return String(value)
      .replace(/\\/g, "\\\\")
      .replace(/\r?\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");
  }

  function formatIcsDate(date) {
    return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  }

  $("calendarButton")?.addEventListener("click", () => {
    if (!startDate) {
      showToast("행사 시작 시간을 invitation.js에 입력해 주세요.");
      return;
    }

    if (endDate && endDate <= startDate) {
      showToast("종료 시간이 시작 시간보다 늦은지 확인해 주세요.");
      return;
    }

    const calendarEnd = endDate ||
      new Date(startDate.getTime() + 2 * 60 * 60 * 1000);

    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//DHC TOP Invitation//KO",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${Date.now()}@dhc-top-invitation`,
      `DTSTAMP:${formatIcsDate(new Date())}`,
      `DTSTART:${formatIcsDate(startDate)}`,
      `DTEND:${formatIcsDate(calendarEnd)}`,
      `SUMMARY:${escapeIcs(plainTitle)}`,
      `DESCRIPTION:${escapeIcs(hostMessage)}`,
      `LOCATION:${escapeIcs(address)}`,
      `URL:${escapeIcs(window.location.href)}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ];

    const blob = new Blob([lines.join("\r\n")], {
      type: "text/calendar;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "dhc-top-invitation.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
})();
