import type { LanguageShare } from '../lib/insights'

const percent = new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 0 })

/** One-series bar chart built on a real table, so it reads well without sight of the bars. */
export function LanguageBars({ data }: { data: LanguageShare[] }) {
  const max = Math.max(...data.map((d) => d.count))

  return (
    <table className="bars">
      <caption className="sr-only">Repositories by primary language</caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">Language</th>
          <th scope="col">Share</th>
          <th scope="col">Repositories</th>
        </tr>
      </thead>
      <tbody>
        {data.map(({ language, count, share }) => (
          <tr
            key={language}
            title={`${language}: ${count} ${count === 1 ? 'repository' : 'repositories'}, ${percent.format(share)}`}
          >
            <th scope="row">{language}</th>
            <td className="bars__track">
              <span className="bars__bar" style={{ inlineSize: `${(count / max) * 100}%` }} aria-hidden />
              <span className="sr-only">{percent.format(share)}</span>
            </td>
            <td className="bars__value">{count}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
