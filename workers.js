
export default {
  async fetch(request, env) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "POST, OPTIONS"
    };

    const json = (data, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json"
        }
      });

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (request.method !== "POST") {
      return json({ error: "Method not allowed." }, 405);
    }

    try {
      const { message, prompt } = await request.json();
      const userMessage = message || prompt;

      if (!userMessage) {
        return json({ error: "Please enter a message." }, 400);
      }

      const apiKey = env.GEMINI_API_KEY;

      if (!apiKey) {
        return json({ error: "API key is missing." }, 500);
      }

      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey
          },
          body: JSON.stringify({
            contents: [{
              parts: [{ text: userMessage }]
            }]
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return json({
          error: data.error?.message || "AI request failed."
        }, response.status);
      }

      const reply =
        data.candidates?.[0]?.content?.parts
          ?.map(part => part.text || "")
          .join("") || "No response received.";

      return json({
        reply,
        answer: reply
      });

    } catch (error) {
      return json({
        error: "Something went wrong. Please try again."
      }, 500);
    }
  }
};
