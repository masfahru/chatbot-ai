import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";

export const extractPdf = async (fileBlob) => {
  const loader = new PDFLoader(fileBlob);

  const loadedDocs = await loader.load();

  if (loadedDocs.length > 1) {
    return loadedDocs.map((doc) => doc.pageContent).join("\n\n");
  }
  return loadedDocs[0].pageContent;
};
