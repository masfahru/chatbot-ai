import { TextLoader } from "langchain/document_loaders/fs/text";

export const extractText = async (fileBlob) => {
  const loader = new TextLoader(fileBlob);

  const loadedDocs = await loader.load();

  if (loadedDocs.length > 1) {
    return loadedDocs.map((doc) => doc.pageContent).join("\n\n");
  }

  return loadedDocs[0].pageContent;
};
