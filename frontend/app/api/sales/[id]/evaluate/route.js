const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:3000";

async function parseBackendResponse(response) {
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return response.json();
  }
  const text = await response.text();
  return { error: text || "Unexpected backend response format" };
}

export async function POST(request, { params }) {
  const { id } = params;
  console.log(`[POST /api/sales/${id}/evaluate] Proxying to ${BACKEND_URL}/sales/${id}/evaluate`);

  try {
    const body = await request.json();
    const response = await fetch(`${BACKEND_URL}/sales/${id}/evaluate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const data = await parseBackendResponse(response);
    return Response.json(data, { status: response.status });
  } catch (error) {
    console.error(`[POST /api/sales/${id}/evaluate] Backend request failed:`, error);
    return Response.json(
      { error: "Backend unavailable", details: error.message },
      { status: 500 }
    );
  }
}

