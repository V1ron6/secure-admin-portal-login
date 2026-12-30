import { useEffect, useState } from 'react';

export default function AdminPanel() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/admin/stats', { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Access denied (${res.status})`);
        return res.json();
      })
      .then(setData)
      .catch((err) => err.name !== 'AbortError' && setError(err.message));
    return () => controller.abort();
  }, []);

  return (
    <main style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>Restricted Admin Portal</h1>
      {error && <p role="alert">{error}</p>}
      {!error && !data && <p>Loading…</p>}
      {data && <pre>{JSON.stringify(data, null, 2)}</pre>}
    </main>
  );
}
