# Classical Jyotisha Books Directory

Place your classical astrology PDF texts in this folder (e.g. `BPHS.pdf`, `Brihat_Jataka.pdf`, `Phaladeepika.pdf`, `Saravali.pdf`).

## Ingestion Flow
To extract text, compute embeddings, and insert chunks into PostgreSQL (pgvector):

```bash
npx tsx scripts/ingest.ts
```

### Scanned PDFs and OCR
If text in a PDF is scanned/image-based, `unpdf` will detect low text volume and emit a warning:
```
⚠ filename.pdf: text kammi — scanned PDF irukkalam, OCR venum
```
Pre-process such scans using OCR (e.g. `ocrmypdf input.pdf output.pdf` or Google Document AI) before ingestion to avoid embedding empty or corrupted text.
