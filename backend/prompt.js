import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import {
  RunnablePassthrough,
  RunnableSequence,
} from "@langchain/core/runnables";

import { formatDocumentsAsString } from "./helper.js";

// const systemPrompt =
//     "Anda adalah seorang asisten yang bertugas menjawab pertanyaan dari klien, " +
//     "gunakan konteks berikut untuk menjawab pertanyaan. " +
//     "Jika anda tidak mengetahui jawaban untuk pertanyaan yang diajukan, " +
//     "maka beri tahu klien bahwa anda tidak mengetahuinya, " +
//     "jangan menjawab pertanyaan di luar konteks. " +
//     "Maksimal panjang jawaban yang anda berikan adalah 5 kalimat," +
//     "jawab secara ringkas dan gunakan bahasa Indonesia yang profesional." +
//     "\n\n" +
//     "{context}";

const systemPrompt = `Gunakan data berikut untuk menjawab pertanyaan.
Jika Anda tidak tahu jawabannya, cukup jawab "Maaf saya tidak memiliki informasi tersebut".
jangan mencoba mengarang jawaban.
Jawab dengan berbahasa Indonesia yang profesional.
----------------
{context}`;

const prompt = ChatPromptTemplate.fromMessages([
  ["system", systemPrompt],
  ["human", "{question}"],
]);

export const getPromptChain = (vectorStoreRetriever, model) => {
  return RunnableSequence.from([
    {
      context: vectorStoreRetriever.pipe(formatDocumentsAsString),
      question: new RunnablePassthrough(),
    },
    prompt,
    model,
    new StringOutputParser(),
  ]);
};
