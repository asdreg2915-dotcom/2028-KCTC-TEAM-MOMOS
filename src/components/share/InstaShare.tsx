"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import Mascot from "@/components/shelf/Mascot";
import { primaryBtn, secondaryBtn } from "@/components/ui";
import { koDate } from "@/lib/calendar";
import { draw } from "@/lib/poster/draw";
import { svgToImage } from "@/lib/poster/faces";
import {
  makePen,
  type Person,
  type PosterData,
  SIZE,
  THEMES,
} from "@/lib/poster/kit";
import { finishedCount, levelOf } from "@/lib/progress";
import { score } from "@/lib/score";
import { loadLook, useShelfDb } from "@/lib/shelf/store";
import { teamSessions } from "@/lib/team";
import type { Db, Session } from "@/lib/types";
import StudioOptions, { type Options } from "./StudioOptions";

/**
 * 결과 화면 '인스타그램에 공유': 사진 종류(단체 · 내 점수 · 기록 카드 · 답안지) · 캐릭터 자리 · 배경 · 색 · 비율 · 한마디를 골라 미리 보고,
 * 휴대폰 공유 시트로 이미지를 보낸다 (인스타그램 스토리 · 피드 · DM). 공유 시트가 없으면 이미지 저장.
 * 캐릭터는 열 때마다 지금 꾸미기로 다시 그린다.
 */
export default function InstaShare({
  db,
  session,
}: {
  db: Db;
  session: Session;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={primaryBtn}
      >
        <Icon name="share" /> 인스타그램에 공유
      </button>
      {open && (
        <Studio db={db} session={session} onClose={() => setOpen(false)} />
      )}
    </>
  );
}

function usePoster(db: Db, session: Session): Omit<PosterData, "caption"> {
  return useMemo(() => {
    const person = (s: Session): Person => {
      const sc = score(s);
      return {
        id: s.profileId,
        name: db.profiles.find((p) => p.id === s.profileId)?.name ?? "",
        correct: sc.correct,
        graded: sc.graded,
        timeMs: s.timeMs,
        level: levelOf(finishedCount(db.sessions, s.profileId)).level,
        me: s.id === session.id,
      };
    };
    const group = teamSessions(db.sessions, db.profiles).find((g) =>
      g.rows.some((r) => r.session.id === session.id),
    );
    return {
      date: koDate(session.date),
      setCount: session.setCount,
      title: session.title,
      room: !!group?.room,
      teamRate: group ? group.rate : null,
      people: group
        ? group.rows.map((r) => person(r.session))
        : [person(session)],
      me: person(session),
      sets: session.sets,
      beans: session.beans,
      note: session.note,
    };
  }, [db, session]);
}

function Studio({
  db,
  session,
  onClose,
}: {
  db: Db;
  session: Session;
  onClose: () => void;
}) {
  useShelfDb(); // 꾸미기가 바뀌면 다시 그린다
  const base = usePoster(db, session);
  const many = base.people.length > 1;
  const [o, setO] = useState<Options>({
    kind: many ? "group" : "solo",
    pose: many ? "line" : "sit",
    scene: "plain",
    theme: THEMES[0].id,
    format: "story",
    caption: "",
  });
  const set = (x: Partial<Options>) => setO((v) => ({ ...v, ...x }));
  const { kind, pose, scene, theme, format } = o;
  const typed = useDeferredValue(o.caption);
  const data = useMemo(() => ({ ...base, caption: typed }), [base, typed]);
  const [url, setUrl] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const blob = useRef<Blob | null>(null);
  const faces = useRef<HTMLDivElement>(null);
  const ids = data.people.map((p) => p.id);
  const looks = JSON.stringify(ids.map((id) => loadLook(id)));

  useEffect(() => {
    let alive = true;
    (async () => {
      await document.fonts.ready;
      const map = new Map<string, HTMLImageElement>();
      for (const el of faces.current?.querySelectorAll<SVGSVGElement>(
        "svg[data-face]",
      ) ?? [])
        map.set(el.dataset.face!, await svgToImage(el));
      const { w, h } = SIZE[format];
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx || !alive) return;
      draw(
        makePen(ctx, format, map),
        { kind, pose, scene },
        data,
        THEMES.find((t) => t.id === theme)!,
      );
      canvas.toBlob((b) => {
        if (!alive || !b) return;
        blob.current = b;
        setUrl((old) => {
          if (old) URL.revokeObjectURL(old);
          return URL.createObjectURL(b);
        });
      }, "image/png");
    })().catch(
      () => alive && setMsg("이미지를 만들지 못했어요. 다시 열어 주세요"),
    );
    return () => {
      alive = false;
    };
  }, [kind, pose, scene, theme, format, data, looks]);

  const file = () =>
    new File([blob.current!], `momos-${session.date}-${kind}.png`, {
      type: "image/png",
    });
  const share = async () => {
    if (!blob.current) return;
    const f = file();
    if (navigator.canShare?.({ files: [f] })) {
      try {
        await navigator.share({ files: [f] });
      } catch {
        /* 취소 */
      }
      return;
    }
    save();
    setMsg(
      "공유 시트가 없는 기기라 이미지를 저장했어요. 인스타그램에서 골라 올려 주세요",
    );
  };
  const save = () => {
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = file().name;
    a.click();
  };

  return (
    <div
      role="dialog"
      aria-modal
      aria-label="인스타그램에 공유"
      className="fx-in fixed inset-0 z-50 flex flex-col gap-4 overflow-y-auto bg-bg px-4 pb-6"
    >
      {/* 제목 · 미리 보기는 위에 붙어 있고, 아래 고르기만 넘어간다 */}
      <div className="sticky top-0 z-10 -mx-4 flex flex-col gap-2 bg-bg px-4 pt-[max(env(safe-area-inset-top),1rem)] pb-2">
        <div className="flex min-h-12 items-center justify-between">
          <h2 className="text-title font-bold">인스타그램에 공유</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="flex size-12 items-center justify-center rounded-full bg-surface"
          >
            <Icon name="x" className="size-6" />
          </button>
        </div>

        <div className="flex justify-center">
          <div className="flex w-full justify-center rounded-card bg-surface p-3">
            {url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={url}
                alt="공유할 이미지 미리 보기"
                className={`w-full rounded-btn ${format === "story" ? "max-w-40 aspect-[9/16]" : "max-w-48 aspect-[4/5]"}`}
              />
            ) : (
              <p className="py-12 text-body text-sub">이미지를 만드는 중…</p>
            )}
          </div>
        </div>
      </div>

      <StudioOptions o={o} set={set} many={many} />

      <button
        type="button"
        onClick={share}
        disabled={!url}
        className={primaryBtn}
      >
        <Icon name="share" /> 공유하기
      </button>
      <button
        type="button"
        onClick={save}
        disabled={!url}
        className={secondaryBtn}
      >
        이미지 저장
      </button>
      <p className="min-h-5 text-center text-cap text-sub" aria-live="polite">
        {msg ||
          "공유 시트에서 인스타그램을 고르면 스토리 · 피드로 바로 올라가요."}
      </p>

      {/* 캔버스용 캐릭터: 지금 꾸미기 그대로 그려 두고 그림으로 옮긴다 */}
      <div
        ref={faces}
        className="pointer-events-none fixed -left-full top-0 size-0 overflow-hidden"
        aria-hidden
      >
        {[...new Set(ids)].map((id) => (
          <FaceSvg key={id} id={id} />
        ))}
      </div>
    </div>
  );
}

function FaceSvg({ id }: { id: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    ref.current?.querySelector("svg")?.setAttribute("data-face", id);
  });
  return (
    <span ref={ref}>
      <Mascot look={loadLook(id)} className="size-40" />
    </span>
  );
}
