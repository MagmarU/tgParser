import { parserConfig, ParserConfigItem } from "./parserConfig";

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
};

const PRICE_FROM_END_REGEX = /([\d.,]+)\s*$/;
const COUNTRY_FLAG_REGEX = /(?:[\uD83C][\uDDE6-\uDDFF]){2}/g;
const SIM_KEYWORDS = /\b(e?sim|1sim\+e?sim|2sim|dual|physical|nano|1sim|e-sim|E-sim)\b/i;
const CONDITION_KEYWORDS = /\b(CPO|ASIS|Refurbished|New|BH\s?\d+%|б\/у|новый|как новый)\b/i;
// const UNIVERSAL_REGEX = /^(\d+)(?:\s+(Pro\s+Max|Pro|Max|Air|Mini|Plus|SE[23]?))?\s+([\dA-Z]+(?:\s?[GT]B)?)\s+(.+?)([\d.,]+)$/i;
const UNIVERSAL_REGEX = /^(\d+)(?:\s+(Pro\s+Max|Pro|Max|Air|Mini|Plus|SE[23]?))?\s+([\dA-Z]+(?:\s?[GT]B)?)\s+(.+)$/i;

// export function parseLine(line: string): ParsedItem | null {
//     // const cleanLine = line.replace(/[-🚖🏎️]/g, "").trim();
//     const cleanLine = line.replace(/[-]/g, "").trim();
//     console.log(cleanLine);

//     // console.log("CONFIG LENGTH:", parserConfig.length);
//     // console.log(parserConfig.map(c => c.name));


//     for (const cfg of parserConfig) {
//         const match = cleanLine.match(cfg.regex);
//         if (!match) continue;

//         // const flag = line.match(flagOnly)?.[0] || null;

//         const get = (field?: number) =>
//             field !== undefined && match[field] ? match[field].trim() : "";

//         const item: ParsedItem = {
//             original: line,
//             model:
//                 get(cfg.map.series).includes("Pro") ||
//                     get(cfg.map.series).includes("Pro Max") ||
//                     get(cfg.map.series).includes("Air") ||
//                     get(cfg.map.series).includes("Mini") ||
//                     get(cfg.map.series).includes("SE")
//                     ? "iPhone " + get(cfg.map.series).split(" ")[0]
//                     : get(cfg.map.series),
//             ...(get(cfg.map.series) && { series: get(cfg.map.series) }),
//             ...(get(cfg.map.storage) && { storage: get(cfg.map.storage) }),
//             ...(get(cfg.map.color) && { color: get(cfg.map.color) }),
//             ...(get(cfg.map.countryflag) && { countryflag: Array.from(get(cfg.map.countryflag)) }),
//             ...(get(cfg.map.dualSimInfo) && { dualSimInfo: get(cfg.map.dualSimInfo) }),
//             ...(get(cfg.map.condition) && { condition: get(cfg.map.condition) }),
//             ...(get(cfg.map.price) && { price: Number(get(cfg.map.price).replace(/,/g, "").replace(/\./g, "")) }),
//             // countryflag: flag ? flag : '',
//         };

//         return item;
//     }

//     return null;
// }

export function parseLine(line: string): ParsedItem | null {
    const cleanLine = line.trim();
    if (!cleanLine) return null;

    // 1. Сначала находим цену — она всегда последняя цифра в строке
    const priceMatch = cleanLine.match(PRICE_FROM_END_REGEX);
    if (!priceMatch) return null;

    const priceRaw = priceMatch[1];
    const price = Number(priceRaw?.replace(/[^\d]/g, "")) || undefined;

    // 2. Убираем цену и всё после неё (включая флаги, eSIM и т.д.)
    const lineWithoutPrice = cleanLine.slice(0, priceMatch.index).trim();

    // 3. Теперь парсим то, что осталось: модель, storage, цвет и т.д.
    const match = lineWithoutPrice.match(UNIVERSAL_REGEX);
    if (!match) return null;

    const [, modelRaw, seriesRaw, storageRaw, tailRaw] = match;

    const modelNumber = modelRaw;
    const series = seriesRaw?.trim() || null;
    const storage = storageRaw?.replace(/\s/g, "");

    const flags = Array.from(cleanLine.matchAll(COUNTRY_FLAG_REGEX), m => m[0]);

    let cleanTail = tailRaw?.replace(COUNTRY_FLAG_REGEX, " ")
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

    let color = cleanTail?.replace(/\s+(актив|new|box|коробка|мятая|global|ll\/a|usa|eu|kr|jp|hk).*?$/i, "")
        .replace(/\s*\(.*?\)\s*$/, "")
        .trim();

    const words = color?.split(/\s+/).filter(Boolean);
    if (!words) return null;
    if (words.length > 5) color = words.slice(0, 4).join(" ");

    return {
        original: line,
        model: `iPhone ${modelNumber}`,
        ...(series && { series }),
        storage,
        ...(color && { color }),
        ...(flags.length > 0 && { countryflag: flags }),
        ...(dualSimInfo && { dualSimInfo }),
        ...(condition && { condition }),
        ...(price && { price }),
    };
}

export function parseAll(lines: string[]): ParseResult {
    const parsed: ParsedItem[] = [];
    const unparsed: string[] = [];

    for (const line of lines) {
        const result = parseLine(line);
        if (result) {
            parsed.push(result);
        } else {
            unparsed.push(line);
        }
    }

    return { parsed, unparsed };
}
