import { ChatOllama } from "@langchain/ollama";

const ollama = new ChatOllama({
  model: "llama3",
  temperature: 0.5,
  maxRetries: 2,
});

export { ollama };
