import { hnswPgVectorStore } from "./pg.js";

/**
 * Add documents to the vector store
 * @param data {Document<Record<string, *>>[]}
 * @returns {Promise<Array<string>>} ids of the added documents
 */
const addDocuments = async (data) => {
  if (!Array.isArray(data)) return;
  // generate uuid for each data
  const ids = data.map(() => crypto.randomUUID());
  await hnswPgVectorStore.addDocuments(data, ids);
  return ids;
};

const getRetriever = (filter, k) => {
  const kOrFields = { k };
  if (filter && Object.keys(filter).length > 0) {
    Object.assign(kOrFields, { filter });
  }
  return hnswPgVectorStore.asRetriever(kOrFields);
};

/**
 * @param embedQuery
 * @param filter {object}
 * @param k {number}
 * @returns {Promise<Array<{id: string, score: number}>>}
 */
const filterDocuments = async (embedQuery, filter, k) => {
  const retriever = getRetriever(filter, k);
  return retriever.invoke(embedQuery);
};

/**
 * @param filter {Object}
 * @returns {Promise<void>}
 */
const deleteDocumentsByMetaDataFilter = async (filter) => {
  return hnswPgVectorStore.delete({
    filter,
  });
};

/**
 * @param source {string}
 * @returns {Promise<void>}
 */
const deleteDocumentBySource = async (source) => {
  return deleteDocumentsByMetaDataFilter({ source });
};

/**
 * @param id {string}
 * @returns {Promise<void>}
 */
const deleteDocumentByMetaDataId = async (id) => {
  return deleteDocumentsByMetaDataFilter({
    id,
  });
};

export {
  addDocuments,
  filterDocuments,
  deleteDocumentsByMetaDataFilter,
  deleteDocumentBySource,
  deleteDocumentByMetaDataId,
  getRetriever,
};
