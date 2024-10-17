/**
 * @param documents {Array<Document<Record<string, any>>>}
 * @returns {string}
 */
export const formatDocumentsAsString = (documents) => {
  return documents.map((document) => document.pageContent).join("\n\n");
};

/**
 *
 * @param text {string}
 * @returns {string}
 */
export const cleanText = (text) => {
  // replace all multiple whitespace characters with a single space
  text = text.replace(/[^\S\r\n]+/g, " ");

  // replace all multiple newlines with a single newline
  text = text.replace(/(\r\n|\n|\r)\s+/g, "\n");
  text = text.replace(/(\r\n|\n|\r)/g, "\n");

  text = text.trim();

  return text;
};
