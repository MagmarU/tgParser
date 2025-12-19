export type ParsedItem = {
    model?: string;
    series?: string;
    storage?: string;
    color?: string;
    countryflag?: string[];
    dualSimInfo?: string;
    condition?: string;
    price?: number;
    original: string;
};

export type ParseResult = {
    parsed: ParsedItem[];
    unparsed: string[];
    parsed_originals: string[];
};


const PRICE_FROM_END_REGEX = /([\d.,]+)\s*$/;

const SIM_KEYWORDS = /\b(e?sim|1sim\+e?sim|2sim|2 sim|dual|physical|nano|1sim|e-sim|E-sim)\b/i;
const CONDITION_KEYWORDS = /\b(CPO|ASIS|Refurbished|New|BH\s?\d+%|б\/у|новый|как новый)\b/i;

const UNIVERSAL_REGEX = /^(\d+[A-Z]?)(?:\s*(Pro\s*Max|Pro|Max|Air|Mini|Plus|SE[23]?))?\s+(\d{2,4}|[A-Z0-9]+)\s+(.+)$/i;
const EMOJI_JUNK_REGEX = /([\p{Emoji_Presentation}\p{Extended_Pictographic}])/gu;
const COUNTRY_FLAG_REGEX = /(?:[\uD83C][\uDDE6-\uDDFF]){2}/g;


function normalizeCyrillicE(s: string) {
    return s.replace(/\u0415/g, "E").replace(/\u0435/g, "e");
}

function collapseModelSpaces(s: string) {
    return s.replace(/^([A-Za-z]{1,3})\s+(\d)/, (_, a, b) => `${a}${b}`);
}

function extractModelLikePrefix(s: string): { modelRaw: string | null, rest: string } | null {
    s = s.trim();

    const seMatch = s.match(/^(SE\d?)\b[\s-]*/i);
    if (seMatch) {
        return { modelRaw: seMatch[1]?.toUpperCase() || null, rest: s.slice(seMatch[0].length).trim() };
    }

    const digitModelMatch = s.match(/^(\d{2,3}[A-Za-z]?|16E|16e)\b[\s-]*/i);
    if (digitModelMatch) {
        return { modelRaw: digitModelMatch[1]?.toUpperCase() || null, rest: s.slice(digitModelMatch[0].length).trim() };
    }

    return null;
}

function removeJunkEmoji(str: string) {
    const flags = str.match(COUNTRY_FLAG_REGEX) || [];

    let cleaned = str.replace(EMOJI_JUNK_REGEX, "");
    cleaned = normalizeCyrillicE(cleaned);
    cleaned = cleaned.replace(/e[-\s]?sim/gi, "eSim");
    cleaned = cleaned
        .replace(/(\d)(?:\p{RI}{2})/gu, "$1 ")
        .replace(/(?:\p{RI}{2})(\d)/gu, " $1");

    cleaned = collapseModelSpaces(cleaned);

    cleaned = cleaned.replace(/\s+/g, " ").trim();

    return {
        original: cleaned,
        flags: flags
    }
}

export function parseLine(line: string): ParsedItem | null {
    const clearLineArr = removeJunkEmoji(line);
    const cleanLine = clearLineArr.original;

    if (!cleanLine) return null;
    console.log(cleanLine);

    const priceMatch = cleanLine.match(PRICE_FROM_END_REGEX);
    if (!priceMatch) return null;

    const priceRaw = priceMatch[1];
    const price = Number(priceRaw?.replace(/[^\d]/g, "")) || undefined;

    const lineWithoutPrice = cleanLine.slice(0, priceMatch.index).replace('Apple iPhone', '').trim();

    // const match = lineWithoutPrice.match(UNIVERSAL_REGEX);
    // if (!match) return null;

    // const [, modelRaw, seriesRaw, storageRaw, tailRaw] = match;

    const modelExtract = extractModelLikePrefix(lineWithoutPrice);
    if (!modelExtract) return null;

    let modelRaw = modelExtract.modelRaw;
    let restAfterModel = modelExtract.rest;

    const seriesMatch = restAfterModel.match(/^(Pro\s*Max|Pro Max|Pro|Max|Air|Mini|Plus|Plus\b)/i);
    let seriesRaw = null;
    if (seriesMatch) {
        seriesRaw = seriesMatch[1]?.replace(/\s+/g, " ").trim();
        restAfterModel = restAfterModel.slice(seriesMatch[0].length).trim();
    }

    const storageMatch = restAfterModel.match(/^(\d{2,4}GB|\d{2,4}|1TB|2TB)\b/i);
    if (!storageMatch) {
        return null;
    }
    const storageRaw = storageMatch[1]?.replace(/GB/i, "").toUpperCase();
    let tailRaw = restAfterModel.slice(storageMatch[0].length).trim();

    const modelNumber = modelRaw;
    const series = seriesRaw?.trim() || null;
    const storage = storageRaw?.replace(/\s/g, "");

    const flags = Array.from(cleanLine.matchAll(COUNTRY_FLAG_REGEX), m => m[0]);

    let cleanTail = tailRaw
        ?.replace(COUNTRY_FLAG_REGEX, " ")
        .replace(/\s*[-—–]\s*/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    const simMatch = cleanTail?.match(SIM_KEYWORDS);
    const dualSimInfo = simMatch
        ? simMatch[0].toLowerCase().replace("e-sim", "esim")
        : null;
    if (dualSimInfo) cleanTail = cleanTail?.replace(SIM_KEYWORDS, " ").trim();

    const conditionMatch = cleanTail?.match(CONDITION_KEYWORDS);
    const condition = conditionMatch ? conditionMatch[0] : null;
    if (condition) cleanTail = cleanTail?.replace(CONDITION_KEYWORDS, " ").trim();

    let color = cleanTail
        ?.replace(/\s+(актив|new|box|коробка|мятая|global|ll\/a|usa|eu|kr|jp|hk).*?$/i, "")
        .replace(/\s*\(.*?\)\s*$/, "")
        .trim();

    const words = color?.split(/\s+/).filter(Boolean);
    if (!words) return null;

    let price_parse: number | undefined = undefined;

    if (words.length >= 2) {
        for (let word of words) {
            if (!Number.isNaN(word)) {
                price_parse = Number(word);
            }
        }
        let colors: string[] = words.filter(w => isNaN(Number(w)));
        color = colors.join(' ');
    }
    if (words.length > 5) {
        color = words.slice(0, 4).join(" ")
    };

    return {
        original: line,
        model: `iPhone ${modelNumber}`,
        ...(series && { series }),
        storage,
        ...(color && { color }),
        ...(flags.length > 0 ? { countryflag: flags } : { countryflag: clearLineArr.flags }),
        ...(dualSimInfo && { dualSimInfo }),
        ...(condition && { condition }),
        ...(price ? { price } : { price_parse }),
    };
}


export function parseAll(lines: string[]): ParseResult {
    const parsed: ParsedItem[] = [];
    const parsed_originals: string[] = [];
    const unparsed: string[] = [];

    for (const line of lines) {
        const result = parseLine(line);
        if (result) {
            parsed_originals.push(result.original);
            parsed.push(result);
        } else {
            unparsed.push(line);
        }
    }

    return { parsed, unparsed, parsed_originals };
}