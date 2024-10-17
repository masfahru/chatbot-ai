import cors from "cors";
import express from "express";
import multer from "multer";

import { extractDocx } from "./loaders/docx.js";
import { extractPdf } from "./loaders/pdf.js";
import { extractText } from "./loaders/text.js";
import { extractURL } from "./loaders/url.js";
import { ollamaEmbeddings } from "./ollama/embeddings.js";
import { ollama } from "./ollama/model.js";
import { modelInitialize, stopConnection } from "./pg.js";
import { getPromptChain } from "./prompt.js";
import { generateDocuments } from "./text-splitter.js";
import { addDocuments, filterDocuments, getRetriever } from "./vector-store.js";

await modelInitialize(ollamaEmbeddings);

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(cors()); // Enable CORS for all routes
app.use(express.json());

app.get("/", (req, res) => {
  return res.send("Hello World!");
});

app.post("/chat", async (req, res) => {
  try {
    const question = req.body.question || "";
    const retriever = getRetriever({}, 3);
    const chain = getPromptChain(retriever, ollama);
    const answer = await chain.invoke(question);
    return res.json({ answer });
  } catch (e) {
    console.log(e);
    return res.sendStatus(500);
  }
});

app.post("/check-url", async (req, res) => {
  try {
    const { source } = req.body;
    const trimmedSource = typeof source === "string" ? source.trim() : "";

    if (trimmedSource) {
      const doc = await filterDocuments(
        "",
        {
          source: trimmedSource,
        },
        1,
      );
      if (doc.length > 0) {
        return res.json({ exists: true });
      }
    }
    return res.json({ exists: false });
  } catch (e) {
    console.log(e);
    return res.sendStatus(500);
  }
});

app.post("/scrape-url", async (req, res) => {
  try {
    const { source } = req.body;
    const trimmedSource = typeof source === "string" ? source.trim() : "";

    if (trimmedSource) {
      const data = await extractURL(trimmedSource);
      if (data) {
        const docs = await generateDocuments({
          text: data,
          metadata: {
            source: trimmedSource,
          },
        });
        await addDocuments(docs);
        return res.json({ success: true });
      }
    }
    return res.json({ success: false });
  } catch (e) {
    console.log(e);
    return res.sendStatus(500);
  }
});

// Configure multer storage
const storage = multer.memoryStorage();

const upload = multer({ storage: storage });

// Endpoint to handle file uploads
app.post("/add-documents", upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).send("No file uploaded.");
  }
  try {
    // Access the file buffer in RAM
    const fileBuffer = req.file.buffer;

    if (fileBuffer) {
      // Convert file buffer to Blob
      const fileType = req.file.mimetype;
      const fileBlob = new Blob([fileBuffer], { type: fileType });

      // Do something with the file buffer in the controller
      console.log(`Received file: ${req.file.originalname}`);
      // get type of file
      console.log(`File type: ${fileType}`);

      // if text then convert into Documents
      if (fileType === "text/plain") {
        const extractedText = await extractText(fileBlob);
        if (extractedText) {
          const docs = await generateDocuments({
            text: extractedText,
            metadata: {
              source: req.file.originalname,
            },
          });
          await addDocuments(docs);
          return res.json({ success: true });
        }
      } else if (fileType === "application/pdf") {
        // if pdf then convert into Documents
        const extractedText = await extractPdf(fileBlob);
        if (extractedText) {
          const docs = await generateDocuments({
            text: extractedText,
            metadata: {
              source: req.file.originalname,
            },
          });
          await addDocuments(docs);
          return res.json({ success: true });
        }
      } else if (
        fileType ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ) {
        // if docx then convert into Documents
        const extractedText = await extractDocx(fileBlob);
        if (extractedText) {
          const docs = await generateDocuments({
            text: extractedText,
            metadata: {
              source: req.file.originalname,
            },
          });
          await addDocuments(docs);
          return res.json({ success: true });
        }
      }

      return res.send(`File ${req.file.originalname} uploaded successfully!`);
    } else {
      return res.status(400).send("No file buffer found.");
    }
  } catch (e) {
    console.log(e);
    return res.sendStatus(500);
  }
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});

// shutdown the connection when the app is terminated
process.on("SIGINT", async () => {
  await stopConnection();
  process.exit();
});
