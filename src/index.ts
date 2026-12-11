import {argv} from 'node:process';
import {crawlPages} from "./crawl";
import {Crawler} from "./services/crawler";



async function main(args: string[]) {
    if (args.length !== 1) {
        console.error('USAGE: npm run start BASE_URL');
        process.exit(1);
    }

    const [baseURL] = args;
    console.log(`Beginning crawl from the "${baseURL}" address...`);

    const pages = await crawlPages(baseURL);
}

main(argv.slice(2)).catch((error) => {
    console.error(`ERROR:`, error);
    process.exit(2);
});