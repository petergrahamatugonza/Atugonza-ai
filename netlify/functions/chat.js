
export default async (request) => {
  if (request.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405 }
    );
  }

  try {
    const { message } = await request.json();

    if (!message || typeof message !== "string") {
      return new Response(
        JSON.stringify({ error: "Message is required" }),
        { status: 400 }
      );
    }

    const response = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${Netlify.env.get("OPENAI_API_KEY")}`
        },
        body: JSON.stringify({
          model: "gpt-4.1-mini",
          input: message
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
  return new Response(
    JSON.stringify({
      error: "AI service error",
      details: data.error?.message || "Unknown API error",
      status: response.status
    }),
    {
      status: response.status,
      headers: { "Content-Type": "application/json" }
    }
  );
}

    return new Response(
      JSON.stringify({ reply: data.output_text }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" }
      }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({ error: "AI connection failed" }),
      { status: 500 }
    );
  }
};
