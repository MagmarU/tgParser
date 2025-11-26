import fs from 'fs/promises';
import { parseAll, ParsedItem } from './parser';

async function main() {

    // -------- ВОТ ТУТ НАСТРАИВАТЬ ФАЙЛ ИЗ КОТОРОГО ТЯНЕТ ДАННЫЕ ДЛЯ ПАРСА ----------------
    // -------------------------------------------------------------------------------------
    const data = await fs.readFile('src/data/unparsed_initial.txt', 'utf-8');
    // -------------------------------------------------------------------------------------
    // -------------------------------------------------------------------------------------



    const lines = data.split(/\r?\n/).filter(Boolean);
    console.log( lines )

    const { parsed, unparsed } = parseAll(lines);

    // parsed.forEach((item: ParsedItem) => {
    //     console.log(item);
    // });
    console.log('Распарсил: ', parsed.length);
    console.log('Не распарсил: ', unparsed.length);

    await fs.writeFile(
        'src/output/parsed.json',
        JSON.stringify(parsed, null, 2),
        {encoding: 'utf-8', flag: 'w'}
    );

    await fs.writeFile(
        'src/output/unparsed.txt',
        unparsed.join('\n'),
        'utf-8'
    );

    console.log("Unparsed lines:", unparsed);

}

main();