// 행사마다 이 파일의 내용만 바꾸면 됩니다.
window.INVITATION = {
  title: "새로운 시작을\n함께 축하해주세요",
  date: "2026-12-17T11:00:00+09:00", // 한국 시간
  address: "주소를 입력해 주세요",
  mapQuery: "", // 비워두면 address를 길찾기에 사용
  phone: "", // 예: "053-123-4567"
  image: "assets/cover.jpg",
  imageAlt: "행사 장소 사진",
  message: "소중한 분들과 함께 새로운 시작을 나누고 싶습니다.\n함께 자리해 주시면 감사하겠습니다.",
  flowerUrl: "", // 꽃 주문 링크를 넣으면 '꽃 보내기' 버튼과 연결됩니다.
  durationHours: 2, // 캘린더 일정 길이
};
(() => {
  const config = window.INVITATION || {};
  const $ = (id) => document.getElementById(id);

  const title = String(config.title || "새로운 시작을\n함께 축하해주세요");
  const plainTitle = title.replace(/\s*\n\s*/g, " ").trim();
  const address = String(config.address || "주소를 입력해 주세요");
  const message = String(
    config.message || "소중한 분들과 함께 자리해 주시면 감사하겠습니다."
  );

  const eventTitle = $("eventTitle");
  const eventDateLabel = $("eventDate");
  const eventAddress = $("eventAddress");
  const coverImage = $("coverImage");
  const coverFallback = $("coverFallback");
  const toast = $("toast");

  eventTitle.textContent = title;
  eventAddress.textContent = address;
  $("eventMessage").textContent = message;
  document.title = `${plainTitle} | 모바일 초대장`;

  let toastTimer;
  function showToast(text) {
    toast.textContent = text;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2500);
  }

  // 한국 시간 기준으로 날짜와 D-day를 표시합니다.
  const eventDate = new Date(config.date || "2026-12-17T11:00:00+09:00");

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

  const dateIsValid = !Number.isNaN(eventDate.getTime());

  if (dateIsValid) {
    const dateParts = getSeoulDateParts(eventDate);
    const todayParts = getSeoulDateParts(new Date());

    const dayDifference = Math.round(
      (
        Date.UTC(dateParts.year, dateParts.month - 1, dateParts.day) -
        Date.UTC(todayParts.year, todayParts.month - 1, todayParts.day)
      ) / 86400000
    );

    const weekday = new Intl.DateTimeFormat("ko-KR", {
      timeZone: "Asia/Seoul",
      weekday: "short",
    }).format(eventDate).replace("요일", "");

    const time = new Intl.DateTimeFormat("ko-KR", {
      timeZone: "Asia/Seoul",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(eventDate);

    const countdown =
      dayDifference > 0 ? `D-${dayDifference}` :
      dayDifference === 0 ? "D-DAY" :
      `D+${Math.abs(dayDifference)}`;

    eventDateLabel.textContent =
      `${dateParts.year}년 ${dateParts.month}월 ${dateParts.day}일 ` +
      `(${weekday}) ${time} · ${countdown}`;
  } else {
    eventDateLabel.textContent = "invitation.js에서 날짜를 확인해 주세요";
  }

  // 대표 사진. 파일이 없으면 안내 문구를 대신 보여줍니다.
  coverImage.alt = config.imageAlt || plainTitle;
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

  // 주소와 전화번호가 설정되지 않았으면 버튼을 안내용으로 바꿉니다.
  function disableLink(element, messageText) {
    element.href = "#";
    element.classList.add("is-disabled");
    element.setAttribute("aria-disabled", "true");
    element.addEventListener("click", (event) => {
      event.preventDefault();
      showToast(messageText);
    });
  }

  const mapButton = $("mapButton");
  const mapQuery = String(config.mapQuery || address).trim();

  if (mapQuery && mapQuery !== "주소를 입력해 주세요") {
    mapButton.href =
      `https://map.naver.com/p/search/${encodeURIComponent(mapQuery)}`;
    mapButton.target = "_blank";
    mapButton.rel = "noopener noreferrer";
  } else {
    disableLink(mapButton, "invitation.js에 행사 주소를 입력해 주세요.");
  }

  const callButton = $("callButton");
  const phone = String(config.phone || "").trim();

  if (phone) {
    callButton.href = `tel:${phone.replace(/[^\d+]/g, "")}`;
  } else {
    disableLink(callButton, "invitation.js에 전화번호를 입력해 주세요.");
  }

  // 공유 버튼: 휴대폰에서는 공유 메뉴, 그 외에는 링크 복사를 시도합니다.
  async function shareInvitation() {
    const shareData = {
      title: plainTitle,
      text: `${plainTitle}\n${address}`,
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

  $("shareButton").addEventListener("click", shareInvitation);
  $("bottomShare").addEventListener("click", shareInvitation);

  // .ics 파일을 만들어 휴대폰 캘린더에 추가할 수 있게 합니다.
  function escapeIcs(text) {
    return String(text)
      .replace(/\\/g, "\\\\")
      .replace(/\r?\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");
  }

  function formatIcsDate(date) {
    return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  }

  $("calendarButton").addEventListener("click", () => {
    if (!dateIsValid) {
      showToast("invitation.js에 행사 날짜를 입력해 주세요.");
      return;
    }

    const duration =
      Number(config.durationHours) > 0 ? Number(config.durationHours) : 2;
    const endDate = new Date(eventDate.getTime() + duration * 60 * 60 * 1000);

    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Mobile Invitation//KO",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${Date.now()}@mobile-invitation`,
      `DTSTAMP:${formatIcsDate(new Date())}`,
      `DTSTART:${formatIcsDate(eventDate)}`,
      `DTEND:${formatIcsDate(endDate)}`,
      `SUMMARY:${escapeIcs(plainTitle)}`,
      `DESCRIPTION:${escapeIcs(message)}`,
      `LOCATION:${escapeIcs(address)}`,
      `URL:${window.location.href}`,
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

  // 꽃 주문 링크가 설정된 경우 해당 페이지를 엽니다.
  $("flowerButton").addEventListener("click", () => {
    const flowerUrl = String(config.flowerUrl || "").trim();

    if (!flowerUrl) {
      showToast("꽃 주문 링크를 invitation.js에 입력해 주세요.");
      return;
    }

    try {
      const url = new URL(flowerUrl, window.location.href);

      if (!["http:", "https:"].includes(url.protocol)) {
        showToast("올바른 꽃 주문 링크를 입력해 주세요.");
        return;
      }

      window.open(url.href, "_blank", "noopener,noreferrer");
    } catch {
      showToast("꽃 주문 링크를 확인해 주세요.");
    }
  });
})();
