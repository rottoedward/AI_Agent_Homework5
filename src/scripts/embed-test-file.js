import { readFile } from "node:fs/promises";
import { parse } from "csv-parse/sync";
import { client } from "../lib/openai.js";
import {
  qdrant,
  EMBEDDING_DIM,
  EMBEDDING_MODEL,
} from "../lib/qdrant.js";

const CSV_PATH = "src/data/";
const BATCH_SIZE = 100;

function rowToText(row) {
  return [
    row.title,
    row.type,
    row.description,
  ]
    .filter(Boolean)
    .join(" | ");
}

async function recreateCollection(collectionName) {
  const exists = await qdrant.collectionExists(collectionName);
  if (exists.exists) {
    await qdrant.deleteCollection(collectionName);
  }
  await qdrant.createCollection(collectionName, {
    vectors: { size: EMBEDDING_DIM, distance: "Cosine" },
  });
}

async function embedBatch(texts) {
  const res = await client.embeddings.create({
    model: EMBEDDING_MODEL,
    input: texts,
  });
  return res.data.map((d) => d.embedding);
}

async function main(csvName, collectionName) {
  const csv = await readFile(CSV_PATH + csvName, "utf8");
  const rows = parse(csv, { columns: true, skip_empty_lines: true });
  console.log(`讀到 ${rows.length} 筆資料`);

  await recreateCollection(collectionName);
  console.log(`已建立 collection: ${collectionName}`);

  let processed = 0;
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE);
    const texts = batch.map(rowToText);
    const vectors = await embedBatch(texts);

    const points = batch.map((row, idx) => ({
      id: i + idx,
      vector: vectors[idx],
      payload: {
        id: row.id,
        title: row.title,
        description: row.description,
      },
    }));

    await qdrant.upsert(collectionName, { wait: true, points });
    processed += batch.length;
    console.log(`進度：${processed} / ${rows.length}`);
  }

  console.log("完成！");
}

main("test1.csv", "test1").catch((err) => {
  console.error(err);
  process.exit(1);
});
main("test2.csv", "test2").catch((err) => {
  console.error(err);
  process.exit(1);
});
main("test3.csv", "test3").catch((err) => {
  console.error(err);
  process.exit(1);
});