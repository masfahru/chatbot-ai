import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";

const textSplitter = new RecursiveCharacterTextSplitter({
  chunkSize: 2500,
  chunkOverlap: 200,
});

/**
 * Generate documents from text
 * @param text
 * @param metadata
 * @returns {Promise<Document<Record<string, any>>[]>}
 */
export const generateDocuments = async ({ text, metadata }) => {
  return textSplitter.createDocuments([text]).then((docs) =>
    docs.map((doc) => {
      Object.assign(doc.metadata, metadata);
      return doc;
    }),
  );
};
