const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:3000";

export async function POST(request, { params }) {
  const { id } = params;

  try {
    const body = await request.json();
    const response = await fetch(`${BACKEND_URL}/sales/${id}/evaluate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const data = await response.json();
    return Response.json(data, { status: response.status });
  } catch (error) {
    return Response.json({ error: "Backend unavailable" }, { status: 500 });
  }
}

