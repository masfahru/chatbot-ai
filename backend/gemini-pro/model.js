import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

const gemini = new ChatGoogleGenerativeAI({
  model: "gemini-pro",
  maxOutputTokens: 4096,
});

export { gemini };
