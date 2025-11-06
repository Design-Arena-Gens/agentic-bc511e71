import { list } from '@vercel/blob';

export const dynamic = 'force-dynamic';

export default async function RecentPage() {
  const generated = await list({ prefix: 'generated/' });
  const items = generated.blobs
    .sort((a, b) => (b.uploadedAt?.getTime() || 0) - (a.uploadedAt?.getTime() || 0))
    .slice(0, 20);

  return (
    <div className="container">
      <div className="card">
        <div className="h">Recent Outputs</div>
        <ul className="list">
          {items.length === 0 && <li className="subtle">No outputs yet.</li>}
          {items.map((b) => (
            <li key={b.url}>
              <a className="link" href={b.url} target="_blank" rel="noreferrer">{b.pathname}</a>
              <div className="subtle">{b.uploadedAt?.toISOString?.() ?? ''}</div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
