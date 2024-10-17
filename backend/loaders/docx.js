import { DocxLoader } from "@langchain/community/document_loaders/fs/docx";

export const extractDocx = async (fileBlob) => {
  const loader = new DocxLoader(fileBlob);

  const loadedDocs = await loader.load();

  if (loadedDocs.length > 1) {
    return loadedDocs.map((doc) => doc.pageContent).join("\n\n");
  }
  return loadedDocs[0].pageContent;
};
