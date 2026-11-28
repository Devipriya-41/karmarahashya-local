import { Chunk, ChunkOptions } from "./types";

const DEFAULT_SEPARATORS = ["\n\n", "\n", ". ", "! ", "? ", "; ", " ", ""];

/**
 * Recursively splits text into overlapping chunks respecting natural semantic boundaries.
 */
export function recursiveTextSplit(
  text: string,
  options?: ChunkOptions
): Chunk[] {
  const chunkSize = options?.chunkSize ?? 600;
  const chunkOverlap = options?.chunkOverlap ?? 100;
  const separators = options?.separators ?? DEFAULT_SEPARATORS;

  if (chunkOverlap >= chunkSize) {
    throw new Error("chunkOverlap must be strictly smaller than chunkSize");
  }

  const cleanText = text.trim();
  if (!cleanText) return [];

  function splitTextInternal(
    currentText: string,
    currentSeparators: string[]
  ): string[] {
    if (currentText.length <= chunkSize) {
      return [currentText];
    }

    const separator = currentSeparators[0];
    const nextSeparators = currentSeparators.slice(1);

    const parts = separator === "" ? currentText.split("") : currentText.split(separator);
    const resultPieces: string[] = [];
    let currentPiece = "";

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const testChunk = currentPiece
        ? currentPiece + (separator === "" ? "" : separator) + part
        : part;

      if (testChunk.length <= chunkSize) {
        currentPiece = testChunk;
      } else {
        if (currentPiece) {
          resultPieces.push(currentPiece);
        }
        if (part.length > chunkSize) {
          if (nextSeparators.length > 0) {
            const subPieces = splitTextInternal(part, nextSeparators);
            resultPieces.push(...subPieces);
            currentPiece = "";
          } else {
            // Hard cut if no more separators
            for (let j = 0; j < part.length; j += chunkSize) {
              resultPieces.push(part.slice(j, j + chunkSize));
            }
            currentPiece = "";
          }
        } else {
          currentPiece = part;
        }
      }
    }

    if (currentPiece) {
      resultPieces.push(currentPiece);
    }

    return resultPieces;
  }

  const basePieces = splitTextInternal(cleanText, separators);

  // Apply overlapping window
  const finalChunks: Chunk[] = [];
  let charCursor = 0;

  for (let i = 0; i < basePieces.length; i++) {
    let content = basePieces[i].trim();
    if (!content) continue;

    // Prepend overlap from previous piece if available
    if (i > 0 && chunkOverlap > 0) {
      const prevPiece = basePieces[i - 1].trim();
      const overlapText = prevPiece.slice(-chunkOverlap);
      content = `...${overlapText} ${content}`;
    }

    const charStart = charCursor;
    const charEnd = charStart + content.length;
    charCursor += basePieces[i].length;

    finalChunks.push({
      index: finalChunks.length,
      content,
      charStart,
      charEnd,
    });
  }

  return finalChunks;
}
