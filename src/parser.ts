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

export function parseLine(line: string): ParsedItem | null {
    // const cleanLine = line.replace(/[-🚖🏎️]/g, "").trim();
    const cleanLine = line.replace(/[-]/g, "").trim();
    console.log(cleanLine);

    // console.log("CONFIG LENGTH:", parserConfig.length);
    // console.log(parserConfig.map(c => c.name));


    for (const cfg of parserConfig) {
        const match = cleanLine.match(cfg.regex);
        if (!match) continue;

        const get = (field?: number) =>
            field !== undefined && match[field] ? match[field].trim() : "";

        const item: ParsedItem = {
            original: line,
            model:
                get(cfg.map.series).includes("Pro") ||
                    get(cfg.map.series).includes("Pro Max") ||
                    get(cfg.map.series).includes("Air") ||
                    get(cfg.map.series).includes("Mini") ||
                    get(cfg.map.series).includes("SE")
                    ? "iPhone " + get(cfg.map.series).split(" ")[0]
                    : get(cfg.map.series),
            ...(get(cfg.map.series) && { series: get(cfg.map.series) }),
            ...(get(cfg.map.storage) && { storage: get(cfg.map.storage) }),
            ...(get(cfg.map.color) && { color: get(cfg.map.color) }),
            ...(get(cfg.map.countryflag) && { countryflag: Array.from(get(cfg.map.countryflag)) }),
            ...(get(cfg.map.dualSimInfo) && { dualSimInfo: get(cfg.map.dualSimInfo) }),
            ...(get(cfg.map.condition) && { condition: get(cfg.map.condition) }),
            ...(get(cfg.map.price) && { price: Number(get(cfg.map.price).replace(/,/g, "").replace(/\./g, "")) }),
        };

        return item;
    }

    return null;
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
