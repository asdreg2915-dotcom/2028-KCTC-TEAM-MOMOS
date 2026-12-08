"use client";

import { useState } from "react";
import { createProfile } from "@/lib/store";
import { field, smallPrimaryBtn } from "./ui";

export default function ProfileForm({ onDone }: { onDone?: () => void }) {
  const [name, setName] = useState("");
  return (
    <form
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        createProfile(name);
        setName("");
        onDone?.();
      }}
    >
      <input
        id="profile-name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="이름"
        maxLength={20}
        aria-label="프로필 이름"
        className={`${field} flex-1`}
      />
      <button type="submit" disabled={!name.trim()} className={smallPrimaryBtn}>
        만들기
      </button>
    </form>
  );
}
