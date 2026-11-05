export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get('city') ?? '';
  const hour = searchParams.get('hour') ?? '';
  const backendUrl = process.env.BACKEND_URL ?? 'http://localhost:8000';
  const params = new URLSearchParams();
  if (city) params.set('city', city);
  if (hour) params.set('hour', hour);
  const query = params.toString();
  try {
    const res = await fetch(`${backendUrl}/heatmap${query ? `?${query}` : ''}`, {
      signal: AbortSignal.timeout(10_000),
    });
    const data = await res.json();
    return Response.json(data, { status: res.status });
  } catch (err) {
    // Backend down, timed out, or returned non-JSON — answer with a clean 502
    // instead of an unhandled exception.
    const message = err instanceof Error ? err.message : String(err);
    return Response.json({ zones: [], count: 0, error: `Heatmap backend unavailable: ${message}` }, { status: 502 });
  }
}
