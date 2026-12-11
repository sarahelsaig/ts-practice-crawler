import {argv} from 'node:process';
import {crawlPages, extractPageData} from "./crawl";
import fs from 'node:fs';

async function main(args: string[]) {
    if (args.length !== 3) {
        console.error('USAGE: npm run start baseURL maxConcurrency maxPages');
        process.exit(1);
    }

    const [baseURL, maxConcurrency, maxPages] = args;
    console.log(`Beginning crawl from the "${baseURL}" address...`);

    const pages = await crawlPages(baseURL, 5, parseInt(maxConcurrency), Math.max(parseInt(maxPages), 5));
    const crawlers = Object.values(pages);

    const firstCrawler = crawlers[0];
    const firstPage = extractPageData(firstCrawler.currentHTML ?? '', firstCrawler.currentURL?.toString() ?? '');
    console.log(`First page record: ${firstPage["url"]} - ${firstPage["heading"]}`);

    fs.writeFileSync('report.json', JSON.stringify(crawlers.map(c => c.toReport())));
}

main(argv.slice(2)).catch((error) => {
    console.error(`ERROR:`, error);
    process.exit(2);
});