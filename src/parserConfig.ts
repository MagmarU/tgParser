export type ParserConfigItem = {
    name: string;
    regex: RegExp;
    map: {
        model?: number;
        series?: number;
        storage?: number;
        color?: number;
        countryflag?: number;
        dualSimInfo?: number;
        condition?: number;
        price?: number;
    };
};

export const parserConfig: ParserConfigItem[] = [

    {
        // ПОД ВОТ ТАКУЮ ВАРИАЦИЮ: 14 128 Yellow 🇮🇳 - 38200
        name: "model_storage_color_flag_end",
        // regex: /^([0-9]+(?:\sPro|Air|Mini|Plus|SE[23])?)\s+([\dA-Z]+)\s+([A-Za-z\s]+?)\s*(🇦🇪|🇮🇳|🇯🇵|🇭🇰|🇺🇸|🇸🇬|🇧🇷|🇨🇳|🇰🇷)\s*[-—]?\s*([\d.,]+)$/,
        // regex: /^([0-9]+(?:\sPro|\sPro Max|\sAir|\sMini|\sPlus|\sSE[23])?)\s+([\dA-Z]+)\s+([A-Za-z\s]+?)\s*(🇦🇪|🇮🇳|🇯🇵|🇭🇰|🇺🇸|🇸🇬|🇧🇷|🇨🇳|🇰🇷)\s*[-—]?\s*([\d.,]+)$/,
        regex: /^([0-9]+(?:\sPro|\sPro Max|\sAir|\sMini|\sPlus|\sSE[23])?)\s+([\dA-Z]+)\s+([A-Za-z\s]+?)\s*(.{2})\s*[-—]?\s*([\d.,]+)$/u,
        map: {
            series: 1,
            storage: 2,
            color: 3,
            countryflag: 4,
            price: 5
        }
    },

    // {
    //     // ПОД ВОТ ТАКУЮ ВАРИАЦИЮ: 14 128 Yellow 🇮🇳 - 38200 🏎
    //     name: 'model_storage_color_flag_end',
    //     regex: /^([0-9]+(?:\sPro|\sPro Max|\sAir|\sMini|\sPlus|\sSE[23])?)\s+([\dA-Z]+)\s+([A-Za-z\s]+?)\s*(.{2})\s*[-—]?\s*([\d.,]+)\b.*$/u,
    //     map: {
    //         series: 1,
    //         storage: 2,
    //         color: 3,
    //         countryflag: 4,
    //         price: 5,
    //     }
    // },

    {
        name: "flag_start_apple_model",
        // regex: /^(🇦🇪|🇮🇳|🇯🇵|🇭🇰|🇺🇸|🇸🇬|🇧🇷|🇨🇳)\s*Apple iPhone\s+([0-9]+)\s+([\dA-Z]+)\s+([A-Za-z\s]+?)\s*[-—]?\s*([\d.,]+)$/,
        // regex: /^(.{2})\s*Apple iPhone\s+([0-9]+)\s+([\dA-Z]+)\s+([A-Za-z\s]+?)\s*[-—]?\s*([\d.,]+)$/,
        regex: /^([\p{Emoji}\p{Emoji_Presentation}]+)\s*Apple iPhone\s+([0-9]+)\s+([\dA-Z]+)\s+([A-Za-z\s]+?)\s*[-—]?\s*([\d.,]+)$/u,
        map: {
            countryflag: 1,
            series: 2,
            storage: 3,
            color: 4,
            price: 5
        }
    },

    // ВОТ ЭТОТ ОТРАБАТЫВАЕТ ПРАВИЛЬНО
    {
        name: "dualSim_condition_flag",
        // regex: /^([0-9]+(?:\sPro|Pro Max|Air|Mini|Plus|SE[23])?)\s+([\dA-Z]+)\s+([A-Za-z\s]+?)\s*(\((?:eSim|1Sim\+eSim|2Sim)\))?\s*(CPO|ASIS)?\s*(🇦🇪|🇮🇳|🇯🇵|🇭🇰|🇺🇸|🇸🇬|🇧🇷|🇨🇳)?\s*[-—]?\s*([\d.,]+)$/,
        regex: /^([0-9]+(?:\sPro|\sPro Max|\sAir|\sMini|\sPlus|\sSE[23])?)\s+([\dA-Z]+)\s+([A-Za-z\s]+?)\s*(\((?:eSim|1Sim\+eSim|2Sim)\))?\s*(CPO|ASIS)?\s*(🇦🇪|🇮🇳|🇯🇵|🇭🇰|🇺🇸|🇸🇬|🇧🇷|🇨🇳)?\s*[-—]?\s*([\d.,]+)$/,
        map: {
            series: 1,
            storage: 2,
            color: 3,
            dualSimInfo: 4,
            condition: 5,
            countryflag: 6,
            price: 7
        }
    },

    {
        name: "minimal_model_flag_condition",
        regex: /^(Se[23]|13|14|14 Plus)\s+([\dA-Z]+)\s+([A-Za-z\s]+?)\s*(CPO|ASIS)?\s*(🇦🇪|🇮🇳|🇯🇵|🇭🇰|🇺🇸|🇸🇬|🇧🇷|🇨🇳)?\s*[-—]?\s*([\d.,]+)$/,
        map: {
            series: 1,
            storage: 2,
            color: 3,
            condition: 4,
            countryflag: 5,
            price: 6
        }
    },

    {
        name: "high_storage_models",
        regex: /^([0-9]+(?:\sPro|Air|Mini|Plus|SE[23])?)\s+(1TB|2TB)\s+([A-Za-z\s]+?)\s*(\((?:eSim|1Sim\+eSim|2Sim)\))?\s*(CPO|ASIS)?\s*(🇦🇪|🇮🇳|🇯🇵|🇭🇰|🇺🇸|🇸🇬|🇧🇷|🇨🇳)?\s*[-—]?\s*([\d.,]+)$/,
        map: {
            series: 1,
            storage: 2,
            color: 3,
            dualSimInfo: 4,
            condition: 5,
            countryflag: 6,
            price: 7
        }
    },
    {
        name: 'high_storage_plus_junk_emoji',
        regex: /^(?<model>17(?:\s+(Pro\s+Max|Pro|Max|Air|Plus|Mini))?)\s+(?<storage>1TB|\d+GB?)\s+(?<color>[A-Za-z\s]+?)(?:\s+\((?<sim>eSim|1Sim\+eSim|2Sim)\))?\s*[-–—]?\s*(?<price>\d{4,})\b.*$/,
        map: {
            model: 1,
            storage: 2,
            color: 3,
            dualSimInfo: 4,
            price: 5
        }
    },
    {
        name: 'end_flag_double',
        regex: /^([\w\s]+?)(?:(Pro Max|Pro|Plus|Mini)\b)?\s+(\d{1,4}(?:TB|)?)\s+([\p{L}\s-]+?)\s+(\p{Emoji}{2})\s*\s*(\d{4,6})$/u,
        // regex: /^([\p{Emoji_Presentation}\p{Emoji}]+)\s*Apple iPhone\s+([0-9]+)\s+([\dA-Z]+)\s+([A-Za-z]+)\s*-\s*([\d.,]+)$/u,
        map: {
            model: 1,
            storage: 2,
            color: 3,
            countryflag: 4,
            price: 5
        }
    }

]