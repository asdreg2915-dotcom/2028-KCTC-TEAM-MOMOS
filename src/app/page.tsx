export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 pt-[max(env(safe-area-inset-top),2rem)] pb-[max(env(safe-area-inset-bottom),2rem)]">
      <header>
        <p className="text-sm font-medium text-amber-700 dark:text-amber-500">
          KCTC 2028 · TEAM MOMOS
        </p>
        <h1 className="mt-1 text-2xl font-bold">트라이앵귤레이션 훈련</h1>
        <p className="mt-2 text-sm text-stone-500">
          세트마다 고른 컵을 기록하고, 정답률과 약점을 분석합니다.
        </p>
      </header>

      <section className="rounded-2xl border border-dashed border-stone-300 p-6 text-center text-sm text-stone-500 dark:border-stone-700">
        아직 기록된 훈련이 없습니다.
      </section>
    </main>
  );
}
