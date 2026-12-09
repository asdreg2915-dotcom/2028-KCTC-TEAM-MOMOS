"use client";

import Mascot from "@/components/shelf/Mascot";
import { loadLook, useShelfDb } from "@/lib/shelf/store";

/** 방에 들어온 사람들 캐릭터를 겹쳐 작게 */
export default function Faces({ ids, className = "size-8" }: { ids: string[]; className?: string }) {
  useShelfDb();
  return (
    <span className="flex -space-x-2" aria-hidden>
      {ids.slice(0, 6).map((id) => (
        <span key={id} className="rounded-full bg-ivory ring-2 ring-surface">
          <Mascot look={loadLook(id)} className={className} />
        </span>
      ))}
    </span>
  );
}
