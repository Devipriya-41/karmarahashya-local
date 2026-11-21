import * as fs from "fs";
import * as path from "path";

export interface CanonicalAstrologyChunk {
  chunkIndex: number;
  title: string;
  moduleTitle: string;
  sectionTitle: string;
  content: string;
  metadata: {
    authority: string;
    theme: string;
    bhava: number[];
    rule_code?: string;
    audience: "internal_engine" | "visitor_facing";
  };
}

const DEFAULT_CORPUS_PATH =
  "c:\\Users\\mahad\\Downloads\\Telegram Desktop\\NEXTJS_RAG_ASTROLOGY_KNOWLEDGE_BASE.md";

/**
 * Extracts metadata tags formatted like `[METADATA: authority="...", theme="..."]` or `[RULE: RULE_X]`
 */
function extractInlineMetadata(rawText: string): {
  authority?: string;
  theme?: string;
  rule_code?: string;
  bhava?: number[];
  audience?: "internal_engine" | "visitor_facing";
} {
  const result: ReturnType<typeof extractInlineMetadata> = {};

  const metaMatch = rawText.match(
    /\[METADATA:\s*authority="([^"]+)",\s*theme="([^"]+)",\s*audience="([^"]+)"\]/i
  );
  if (metaMatch) {
    result.authority = metaMatch[1];
    result.theme = metaMatch[2];
    result.audience = metaMatch[3] as "internal_engine" | "visitor_facing";
  }

  const ruleMatch = rawText.match(/\[RULE:\s*([^\]]+)\]/i);
  if (ruleMatch) {
    result.rule_code = ruleMatch[1].trim();
  }

  return result;
}

/**
 * Maps section titles or rule codes to relevant Bhāva numbers
 */
function inferBhavasFromContent(title: string, content: string, ruleCode?: string): number[] {
  const lower = `${title} ${content}`.toLowerCase();
  const bhavas: Set<number> = new Set();

  if (lower.includes("lagna") || lower.includes("1st house") || lower.includes("vitality")) bhavas.add(1);
  if (lower.includes("dhana") || lower.includes("2nd house") || lower.includes("wealth")) bhavas.add(2);
  if (lower.includes("bhrātṛ") || lower.includes("3rd house") || lower.includes("sibling")) bhavas.add(3);
  if (lower.includes("sukha") || lower.includes("mātṛ") || lower.includes("4th house") || lower.includes("mother")) bhavas.add(4);
  if (lower.includes("putra") || lower.includes("5th house") || lower.includes("progeny")) bhavas.add(5);
  if (lower.includes("śatru") || lower.includes("6th house") || lower.includes("litigation")) bhavas.add(6);
  if (lower.includes("jāyā") || lower.includes("7th house") || lower.includes("marriage") || lower.includes("upapada")) bhavas.add(7);
  if (lower.includes("randhra") || lower.includes("8th house") || lower.includes("transformation") || lower.includes("crisis")) bhavas.add(8);
  if (lower.includes("pitṛ") || lower.includes("9th house") || lower.includes("dharma") || lower.includes("ancestral")) bhavas.add(9);
  if (lower.includes("karma") || lower.includes("10th house") || lower.includes("career") || lower.includes("profession")) bhavas.add(10);
  if (lower.includes("lābha") || lower.includes("11th house") || lower.includes("liquid gains") || lower.includes("elder")) bhavas.add(11);
  if (lower.includes("vyaya") || lower.includes("12th house") || lower.includes("foreign") || lower.includes("expenses")) bhavas.add(12);

  if (bhavas.size === 0) {
    return [1, 5, 9]; // default Trikona anchor
  }
  return Array.from(bhavas).sort((a, b) => a - b);
}

/**
 * Parses NEXTJS_RAG_ASTROLOGY_KNOWLEDGE_BASE.md into hierarchical chunks strictly adhering to Section 1
 */
export function parseAstrologyKnowledgeBase(
  customPath?: string
): CanonicalAstrologyChunk[] {
  let fileContent = "";
  const targetPath =
    customPath ||
    path.join(process.cwd(), "public", "NEXTJS_RAG_ASTROLOGY_KNOWLEDGE_BASE.md");

  try {
    if (fs.existsSync(targetPath)) {
      fileContent = fs.readFileSync(targetPath, "utf-8");
    }
  } catch (err) {
    console.warn("[Corpus Splitter] Failed to read from file, checking internal fallback:", err);
  }

  if (!fileContent) {
    throw new Error(`Corpus file not found at ${targetPath}`);
  }

  const chunks: CanonicalAstrologyChunk[] = [];
  let currentModuleTitle = "Foundations";
  let currentTheme = "natal_blueprint";
  let currentAuthority = "BPHS";
  let currentAudience: "internal_engine" | "visitor_facing" = "internal_engine";

  const lines = fileContent.split(/\r?\n/);
  let currentSubSectionTitle = "";
  let currentContentLines: string[] = [];
  let currentRuleCode: string | undefined = undefined;

  function flushChunk() {
    if (currentContentLines.length === 0) return;
    const content = currentContentLines.join("\n").trim();
    if (!content) return;

    const meta = extractInlineMetadata(content);
    const ruleCode = meta.rule_code || currentRuleCode;
    const authority = meta.authority || currentAuthority;
    const theme = meta.theme || currentTheme;
    const audience = meta.audience || currentAudience;
    const bhavas = inferBhavasFromContent(currentSubSectionTitle, content, ruleCode);

    chunks.push({
      chunkIndex: chunks.length,
      title: currentSubSectionTitle || currentModuleTitle,
      moduleTitle: currentModuleTitle,
      sectionTitle: currentSubSectionTitle || currentModuleTitle,
      content,
      metadata: {
        authority,
        theme,
        bhava: bhavas,
        rule_code: ruleCode,
        audience,
      },
    });

    currentContentLines = [];
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Primary split: Module (# )
    if (line.startsWith("# ") && !line.startsWith("## ")) {
      flushChunk();
      currentModuleTitle = line.replace("# ", "").trim();
      currentSubSectionTitle = "";
      currentRuleCode = undefined;
      continue;
    }

    // Secondary split: Chapter (## )
    if (line.startsWith("## ") && !line.startsWith("### ")) {
      flushChunk();
      currentSubSectionTitle = line.replace("## ", "").trim();
      currentRuleCode = undefined;
      continue;
    }

    // Tertiary split: Specific Law / Rule / Bhāva (### )
    if (line.startsWith("### ")) {
      flushChunk();
      currentSubSectionTitle = line.replace("### ", "").trim();
      currentRuleCode = undefined;
      currentContentLines.push(line);
      continue;
    }

    // Inline rule detection
    if (line.includes("[RULE:")) {
      const match = line.match(/\[RULE:\s*([^\]]+)\]/i);
      if (match) currentRuleCode = match[1].trim();
    }
    if (line.includes("[METADATA:")) {
      const meta = extractInlineMetadata(line);
      if (meta.authority) currentAuthority = meta.authority;
      if (meta.theme) currentTheme = meta.theme;
      if (meta.audience) currentAudience = meta.audience;
    }

    currentContentLines.push(line);
  }

  flushChunk();
  return chunks;
}
