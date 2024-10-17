import { PGVectorStore } from "@langchain/community/vectorstores/pgvector";

const hnswConfig = {
  postgresConnectionOptions: {
    type: "postgres",
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "root",
    database: "embeddings",
  },
  tableName: "langchainjs",
  columns: {
    idColumnName: "id",
    vectorColumnName: "vector",
    contentColumnName: "content",
    metadataColumnName: "metadata",
  },
  // supported distance strategies: cosine (default), innerProduct, or euclidean
  distanceStrategy: "cosine",
};

let hnswPgVectorStore;

const modelInitialize = async (embedding) => {
  hnswPgVectorStore = await PGVectorStore.initialize(embedding, hnswConfig);
  // create the index
  await hnswPgVectorStore.createHnswIndex({
    dimensions: Number(process.env.EMBEDDING_DIMENSION) || 1024,
    efConstruction: 64,
    m: 16,
  });
};

/**
 * @returns {Promise<void>}
 */
const stopConnection = async () => {
  await hnswPgVectorStore.end();
};

export { hnswPgVectorStore, stopConnection, modelInitialize };
