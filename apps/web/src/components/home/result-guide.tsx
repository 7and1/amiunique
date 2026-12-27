import { assistantLimit, guideDate, resultGuide } from '@/data/scan-guide';

export function ResultGuide() {
  return (
    <section id="check-guide" className="container mx-auto max-w-5xl scroll-mt-24 px-4 py-12">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-3xl font-semibold tracking-tight">How to read your results</h2>
        <a
          href="/index.md"
          type="text/markdown"
          className="text-sm font-medium underline underline-offset-4"
        >
          Markdown guide
        </a>
      </div>
      <ol className="mt-6 grid gap-x-10 gap-y-6 md:grid-cols-2">
        {resultGuide.map(({ title, text }, i) => (
          <li key={title} className="border-t border-slate-200 pt-4 dark:border-slate-700">
            <h3 className="text-lg font-semibold">
              <span className="mr-2 font-mono text-indigo-600 dark:text-indigo-300">{i + 1}.</span>
              {title}
            </h3>
            <p className="mt-2 leading-7 text-muted-foreground">{text}</p>
          </li>
        ))}
      </ol>
      <p className="mt-6 rounded-2xl bg-indigo-50 p-5 leading-7 text-indigo-950 dark:bg-indigo-950 dark:text-indigo-100">
        {assistantLimit}
      </p>
      <p className="mt-4 text-sm text-muted-foreground">
        Guide updated <time dateTime={guideDate}>{guideDate}</time> ·{' '}
        <a href="/llms.txt" className="underline underline-offset-2">
          Assistant instructions
        </a>
      </p>
    </section>
  );
}
