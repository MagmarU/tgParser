import fs from 'fs/promises';
import { parseAll, ParsedItem } from './parser';

async function main() {

    // -------- ВОТ ТУТ НАСТРАИВАТЬ ФАЙЛ ИЗ КОТОРОГО ТЯНЕТ ДАННЫЕ ДЛЯ ПАРСА ----------------
    // -------------------------------------------------------------------------------------
    const data = await fs.readFile('src/data/test_data.txt', 'utf-8');
    // -------------------------------------------------------------------------------------
    // -------------------------------------------------------------------------------------



    const lines = data.split(/\r?\n/).filter(Boolean);

    const { parsed, unparsed, parsed_originals } = parseAll(lines);

    // parsed.forEach((item: ParsedItem) => {
    //     console.log(item);
    // });
    console.log('Распарсил: ', parsed.length);
    console.log('Не распарсил: ', unparsed.length);

    await fs.writeFile(
        'src/output/parsed_originals.txt',
        parsed_originals.join('\n'),
        'utf-8'
    )

    await fs.writeFile(
        'src/output/parsed.json',
        JSON.stringify(parsed, null, 2),
        { encoding: 'utf-8', flag: 'w' }
    );

    await fs.writeFile(
        'src/output/unparsed.txt',
        unparsed.join('\n'),
        'utf-8'
    );

    // console.log("Unparsed lines:", unparsed);

}

main();