import {JSDOM} from "jsdom";
import {Crawler, CrawlerDictionary} from "./services/crawler";
import {ExtractedPageData} from "./models/extractedPageData";
import {ConcurrentCrawler} from "./services/concurrentCrawler";

export async function crawlPages(baseURL: string, depth : number, maxConcurrency: number, maxPages: number) : Promise<CrawlerDictionary> {
    const root = new ConcurrentCrawler(baseURL, maxConcurrency, maxPages);
    const sandbox = normalizeURL(baseURL);

    function indent(char : string, times : number) {
        let result = '';
        for (let i = 0; i < times; i++) result += char;
        return result;
    }

    async function crawlPageInner(page : Crawler, depthRemaining : number) {
        // console.log(depthRemaining <= 0, root.isFull);
        if (depthRemaining <= 0) return;

        // console.log(page.currentURL?.toString())

        if (!page.normalizedURL.startsWith(sandbox)) return;

        const prefix = indent(' ', depth - depthRemaining);
        let header = getHeadingFromHTML(page.currentHTML ?? '').trim();
        if (header === '') header = page.currentURL?.toString() ?? '';
        console.log(`${prefix}Examining page: ${header} (${Object.keys(root.pages).length})`);

        const candidates = page.getLinks().filter(url => !(url.toString() in root.pages))
        console.log(`${prefix}The "${header}" page has ${candidates.length} new links.`);

        const pages = await root.navigate(candidates);
        for (let i = 0; i < pages.length; i++) {
            //if (root.isFull) return;
            await crawlPageInner(pages[i], depthRemaining - 1);
        }
    }

    await crawlPageInner((await root.navigate([baseURL]))[0], depth);
    return root.pages;
}

export function normalizeURL(url : string) : string {
    const u = new URL(url);
    const path = u.pathname.replace(/\/+$/, '');
    return `${u.host}${path}${u.search}`;
}

export function getHeadingFromHTML(html : string) : string {
    const dom = new JSDOM(html);
    const elem = dom.window.document.querySelector('h1') ?? dom.window.document.querySelector('h2');
    return elem?.textContent?.trim() ?? '';
}

export function getFirstParagraphFromHTML(html : string) : string {
    const dom = new JSDOM(html);
    const elem = dom.window.document.querySelector('p');
    return elem?.textContent?.trim() ?? '';
}

export function getLinksFromDOM(dom: JSDOM, baseURL: string, query: string): string[] {
    const results = Array.from(dom.window.document.querySelectorAll(query));
    return results
        .map(elem => elem.getAttribute('href') ?? elem.getAttribute('src'))
        .filter(url => typeof url === 'string')
        .map(url => new URL(url, baseURL).toString());
}

export function extractPageData(html: string, pageURL: string): ExtractedPageData {
    return {
        url: pageURL,
        heading: getHeadingFromHTML(html),
        firstParagraph: getFirstParagraphFromHTML(html),
        outgoingLinks: getLinksFromDOM(new JSDOM(html), pageURL, 'a[href]'),
        imageURLs: getLinksFromDOM(new JSDOM(html), pageURL, 'img[src]'),
    }
}