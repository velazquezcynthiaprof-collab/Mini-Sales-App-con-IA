const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:3000";

async function parseBackendResponse(response) {
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return response.json();
  }
  const text = await response.text();
  return { error: text || "Unexpected backend response format" };
}

export async function GET() {
  console.log(`[GET /api/sales] Proxying to ${BACKEND_URL}/sales`);
  try {
    const response = await fetch(`${BACKEND_URL}/sales`, {
      cache: "no-store"
    });
    const data = await parseBackendResponse(response);
    return Response.json(data, { status: response.status });
  } catch (error) {
    console.error("[GET /api/sales] Backend request failed:", error);
    return Response.json(
      { error: "Backend unavailable", details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  console.log(`[POST /api/sales] Proxying to ${BACKEND_URL}/sales`);
  try {
    const body = await request.json();
    const response = await fetch(`${BACKEND_URL}/sales`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const data = await parseBackendResponse(response);
    return Response.json(data, { status: response.status });
  } catch (error) {
    console.error("[POST /api/sales] Backend request failed:", error);
    return Response.json(
      { error: "Backend unavailable", details: error.message },
      { status: 500 }
    );
  }
}

