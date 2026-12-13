// 행사마다 이 설정 부분의 내용만 바꾸면 됩니다.
window.INVITATION = {
  eventId: "dhc-top-2026-89-inauguration",

  title: "2026 DHC TOP 3기\n8·9대 회장 이·취임식",
  motto: "감동3기",
  outgoingTitle: "DHC TOP 8대 이임회장",
  outgoingName: "정준수",
  incomingTitle: "DHC TOP 9대 취임회장",
  incomingName: "이정영",

  hostMessage: "여러분을 정중히 모시고자 합니다.",
  startAt: "2026-12-17T18:00:00+09:00",
  endAt: "2026-12-17T20:00:00+09:00",
  address: "대구광역시 수성구 청수로 115 도도모",
  mapQuery: "",
  contactName: "문의",
  phone: "010-2103-0966",
  parkingInfo: "주차 공간이 다소 협소하오니 너른 양해 부탁드립니다.",
  image: "loge.jpg",
  imageAlt: "행사 장소 사진",

  firebaseConfig: {
    apiKey: "Firebase 콘솔에서 복사",
    authDomain: "information-d8a4d.firebaseapp.com",
    projectId: "information-d8a4d",
    appId: "1:1074962948727:web:82328ef034a640b4d2dc72"
  }
};

(() => {
  const config = window.INVITATION || {};
  const $ = (id) => document.getElementById(id);

  const setText = (id, value) => {
    const element = $(id);
    if (element) element.textContent = value;
  };

  const title = String(config.title || "행사 제목");
  const plainTitle = title.replace(/\s*\n\s*/g, " ").trim();
  const hostMessage = String(config.hostMessage || "모시는 글을 입력해 주세요.");
  const address = String(config.address || "").trim();

  document.title = `${plainTitle} | 모바일 초대장`;
  setText("eventTitle", title);

const mottoElement = $("eventMotto");
if (mottoElement) {
  mottoElement.textContent = String(config.motto || "").trim();
  mottoElement.hidden = !mottoElement.textContent;
}

  let toastTimer;
  function showToast(message) {
    $("bottomRsvp")?.addEventListener("click", () => {
  const section = $("rsvpSection");

  if (!section) {
    showToast("참석 여부 양식 영역을 찾을 수 없습니다.");
    return;
  }

  section.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
});
    const toast = $("toast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);

    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2500);
  }

  function toDate(value) {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  // startAt이 새 설정이며, config.date는 이전 버전과의 호환용입니다.
  const startDate = toDate(config.startAt || config.date);
  const endDate = toDate(config.endAt);
  let dateLabel = "";

  function getSeoulDateParts(date) {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Seoul",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(date);

    const result = {};
    for (const part of parts) {
      if (part.type !== "literal") result[part.type] = Number(part.value);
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
      hourCycle: "h23",
    }).format(date);
  }

  function isSameSeoulDay(first, second) {
    const a = getSeoulDateParts(first);
    const b = getSeoulDateParts(second);
    return a.year === b.year && a.month === b.month && a.day === b.day;
  }

  // 시작 날짜와 D-day 표시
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
      weekday: "short",
    }).format(startDate).replace("요일", "");

    const countdown =
      dayDifference > 0 ? `D-${dayDifference}` :
      dayDifference === 0 ? "D-DAY" :
      `D+${Math.abs(dayDifference)}`;

    dateLabel =
      `${formatKoreanDate(startDate)} (${weekday}) ` +
      `${formatKoreanTime(startDate)} · ${countdown}`;

    setText("eventDate", dateLabel);

    let timeLabel = formatKoreanTime(startDate);

    if (endDate && endDate > startDate) {
      const endLabel = isSameSeoulDay(startDate, endDate)
        ? formatKoreanTime(endDate)
        : `${formatKoreanDate(endDate)} ${formatKoreanTime(endDate)}`;

      timeLabel += ` ~ ${endLabel}`;
    } else {
      timeLabel += "부터";
    }

    setText("eventTime", timeLabel);
    setText("outgoingTitle", config.outgoingTitle || "");
    setText("outgoingName", config.outgoingName || "");
    setText("incomingTitle", config.incomingTitle || "");
    setText("incomingName", config.incomingName || "");
  } else {
    setText("eventDate", "시작 일시를 invitation.js에서 확인해 주세요.");
    setText("eventTime", "시작·종료 시간을 확인해 주세요.");
  }

  // 대표 사진이 없거나 파일을 찾지 못하면 안내 문구를 표시합니다.
  const coverImage = $("coverImage");
  const coverFallback = $("coverFallback");

  if (coverImage && coverFallback) {
    coverImage.alt = String(config.imageAlt || plainTitle);

    coverImage.addEventListener("load", () => {
      coverImage.hidden = false;
      coverFallback.hidden = true;
    });

    coverImage.addEventListener("error", () => {
      coverImage.hidden = true;
      coverFallback.hidden = false;
    });

    if (config.image) {
      coverImage.src = config.image;
    }
  }

  // 연락처와 주차 안내
  const contactName = String(config.contactName || "").trim();
  const phone = String(config.phone || "").trim();
  const contactRow = $("contactRow");
  const phoneLink = $("phoneLink");

  setText("contactName", contactName);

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
  const parkingRow = $("parkingRow");
  setText("parkingInfo", parkingInfo);

  if (parkingRow) {
    parkingRow.hidden = !parkingInfo;
  }

  // 주소 검색 링크는 네이버·카카오 지도 API 키 없이 사용할 수 있습니다.
  const mapQuery = String(config.mapQuery || address).trim();
  const placeholderAddresses = [
    "",
    "행사 주소",
    "주소를 입력해 주세요",
    "주소를 입력해 주세요.",
  ];

  function setMapLink(id, url) {
    const link = $(id);
    if (!link) return;

    if (!url) {
      link.href = "#";
      link.classList.add("is-disabled");
      link.setAttribute("aria-disabled", "true");
      link.addEventListener("click", (event) => {
        event.preventDefault();
        showToast("invitation.js에 행사 주소를 입력해 주세요.");
      });
      return;
    }

    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }

  const hasMapQuery = !placeholderAddresses.includes(mapQuery);

  setMapLink(
    "naverMapButton",
    hasMapQuery
      ? `https://map.naver.com/p/search/${encodeURIComponent(mapQuery)}`
      : ""
  );

  setMapLink(
    "kakaoMapButton",
    hasMapQuery
      ? `https://map.kakao.com/link/search/${encodeURIComponent(mapQuery)}`
      : ""
  );

  // 참석 여부 Google Forms 삽입
  const rsvpFrame = $("rsvpFrame");
  const rsvpPlaceholder = $("rsvpPlaceholder");
  const formUrl = String(config.googleFormEmbedUrl || "").trim();

  if (rsvpFrame && rsvpPlaceholder) {
    if (!formUrl) {
      rsvpPlaceholder.textContent =
        "Google Forms의 삽입 URL을 invitation.js에 입력하면 이곳에 회신 양식이 표시됩니다.";
    } else {
      try {
        const url = new URL(formUrl);

        if (
          url.protocol !== "https:" ||
          url.hostname !== "docs.google.com" ||
          !url.pathname.startsWith("/forms/")
        ) {
          throw new Error("Google Forms 삽입 URL이 아닙니다.");
        }

        url.searchParams.set("embedded", "true");
        rsvpFrame.src = url.toString();
        rsvpFrame.hidden = false;
        rsvpPlaceholder.hidden = true;
      } catch {
        rsvpPlaceholder.textContent =
          "Google Forms에서 복사한 삽입 URL인지 확인해 주세요.";
      }
    }
  }

  // 초대장 공유
  async function shareInvitation() {
    const shareData = {
      title: plainTitle,
      text: `${dateLabel}\n${address}`.trim(),
      url: window.location.href,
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
  $("shareButton")?.addEventListener("click", shareInvitation);

  // 참석 회신 버튼을 누르면 Google Forms 영역으로 이동합니다.
  $("bottomRsvp")?.addEventListener("click", () => {
    $("rsvpSection")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  });

  // 시작·종료 시각을 이용해 캘린더 파일을 만듭니다.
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
      showToast("invitation.js에 시작 일시를 입력해 주세요.");
      return;
    }

    if (endDate && endDate <= startDate) {
      showToast("종료 시간이 시작 시간보다 늦은지 확인해 주세요.");
      return;
    }

    const calendarEnd = endDate || new Date(startDate.getTime() + 2 * 60 * 60 * 1000);

    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Mobile Invitation//KO",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${Date.now()}@mobile-invitation`,
      `DTSTAMP:${formatIcsDate(new Date())}`,
      `DTSTART:${formatIcsDate(startDate)}`,
      `DTEND:${formatIcsDate(calendarEnd)}`,
      `SUMMARY:${escapeIcs(plainTitle)}`,
      `DESCRIPTION:${escapeIcs(hostMessage)}`,
      `LOCATION:${escapeIcs(address)}`,
      `URL:${escapeIcs(window.location.href)}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ];

    const blob = new Blob([lines.join("\r\n")], {
      type: "text/calendar;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "invitation.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  .cover-frame img.image-contain {
  object-fit: contain;
  padding: 16px;
  background: #fff;
}
})();
