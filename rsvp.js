import {
  getApp,
  getApps,
  initializeApp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";

import {
  addDoc,
  collection,
  getFirestore,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const form = document.getElementById("rsvpForm");

if (form) {
  const status = document.getElementById("rsvpStatus");
  const submitButton = document.getElementById("rsvpSubmit");
  const nameInput = document.getElementById("rsvpName");
  const peopleCountField = document.getElementById("peopleCountField");
  const peopleCountInput = document.getElementById("peopleCount");
  const privacyConsent = document.getElementById("privacyConsent");
  const honeypot = document.getElementById("website");

  const config = window.INVITATION || {};
  const firebaseConfig = config.firebaseConfig || {};
  const eventId = String(config.eventId || "").trim();

  function setStatus(message) {
    if (status) status.textContent = message;
  }

  function updatePeopleCountField() {
    const selected = form.querySelector(
      'input[name="attendance"]:checked'
    )?.value;

    const attending = selected === "yes";

    peopleCountField.hidden = !attending;
    peopleCountInput.disabled = !attending;
    peopleCountInput.required = attending;
  }

  form.querySelectorAll('input[name="attendance"]').forEach((radio) => {
    radio.addEventListener("change", updatePeopleCountField);
  });

  updatePeopleCountField();

  const requiredConfigValues = [
    firebaseConfig.apiKey,
    firebaseConfig.projectId,
    firebaseConfig.appId
  ];

  const firebaseConfigured =
    Boolean(eventId) &&
    requiredConfigValues.every((value) => {
      const text = String(value || "").trim();
      return text && !text.includes("YOUR_");
    });

  if (!firebaseConfigured) {
    submitButton.disabled = true;
    setStatus(
      "Firebase 설정이 아직 입력되지 않았습니다. invitation.js에 Firebase 설정값을 넣어주세요."
    );
  } else {
    let db;

    try {
      const app = getApps().length
        ? getApp()
        : initializeApp(firebaseConfig);

      db = getFirestore(app);
      submitButton.disabled = false;
      setStatus("성함과 참석 정보를 입력해 주세요.");
    } catch (error) {
      console.error("Firebase 초기화 오류:", error);
      submitButton.disabled = true;
      setStatus("Firebase 연결에 실패했습니다. 설정값을 확인해 주세요.");
    }

    if (db) {
      form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = nameInput.value.trim();
        const attendance = form.querySelector(
          'input[name="attendance"]:checked'
        )?.value;

        if (!name) {
          setStatus("성함을 입력해 주세요.");
          nameInput.focus();
          return;
        }

        if (attendance !== "yes" && attendance !== "no") {
          setStatus("참석 여부를 선택해 주세요.");
          return;
        }

        if (!privacyConsent.checked) {
          setStatus("개인정보 수집·이용에 동의해 주세요.");
          privacyConsent.focus();
          return;
        }

        const peopleCount =
          attendance === "yes" ? Number(peopleCountInput.value) : 0;

        if (
          attendance === "yes" &&
          (!Number.isInteger(peopleCount) ||
            peopleCount < 1 ||
            peopleCount > 10)
        ) {
          setStatus("참석 인원을 확인해 주세요.");
          return;
        }

        // 자동 입력 봇을 걸러내는 간단한 허니팟 필드입니다.
        if (honeypot.value.trim()) {
          form.reset();
          updatePeopleCountField();
          setStatus("회신이 접수되었습니다. 감사합니다.");
          return;
        }

        submitButton.disabled = true;
        setStatus("회신을 저장하고 있습니다.");

        try {
          await addDoc(
            collection(db, "events", eventId, "rsvps"),
            {
              name,
              attendance,
              peopleCount,
              privacyConsent: true,
              createdAt: serverTimestamp()
            }
          );

          form.reset();
          updatePeopleCountField();
          setStatus("회신이 저장되었습니다. 감사합니다.");
        } catch (error) {
          console.error("Firebase 회신 저장 오류:", error);

          if (error?.code === "permission-denied") {
            setStatus(
              "저장 권한이 없습니다. Firestore 보안 규칙의 행사 ID를 확인해 주세요."
            );
          } else {
            setStatus("저장에 실패했습니다. 연결 상태를 확인하고 다시 시도해 주세요.");
          }
        } finally {
          submitButton.disabled = false;
        }
      });
    }
  }
}
