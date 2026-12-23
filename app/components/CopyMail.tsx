"use client";

import { useEffect, useRef, useState } from "react";

/* 이메일 + 복사 아이콘 (12/23). 누르면 체크로 바뀌고 아래에 "복사했어요"가 2초 동안 뜸.
   휴대폰은 복사가 끝났다는 답이 늦게 올 수 있어서 누르는 즉시 띄우고, 실패하면 "복사하지 못했어요"로 바꿈 */
export default function CopyMail({ mail }: { mail: string }) {
  const [state, setState] = useState<"" | "ok" | "fail">("");
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const show = (next: "ok" | "fail") => {
    setState(next);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState(""), 2000);
  };
  const copy = async () => {
    show("ok");
    try { await navigator.clipboard.writeText(mail); } catch { show("fail"); }
  };

  return (
    <div className="cm">
      <div className="cm-row">
        <a className="mail" href={`mailto:${mail}`}>{mail}</a>
        <button type="button" className="cm-copy" aria-label="이메일 주소 복사" onClick={copy}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {state === "ok"
              ? <path d="M5 12.5l4.5 4.5L19 7.5" />
              : <><rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5" /><path d="M15.5 8.5V6.5A2.5 2.5 0 0 0 13 4H6.5A2.5 2.5 0 0 0 4 6.5V13a2.5 2.5 0 0 0 2.5 2.5h2" /></>}
          </svg>
        </button>
      </div>
      <span className="cm-toast" role="status">{state && <b>{state === "ok" ? "복사했어요" : "복사하지 못했어요"}</b>}</span>
    </div>
  );
}
