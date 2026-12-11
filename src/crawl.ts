import {JSDOM} from "jsdom";
import {Crawler} from "./services/crawler";
import {ExtractedPageData} from "./models/extractedPageData";

export async function crawlPages(baseURL: string, depth : number = 5) : Promise<Record<string, Crawler>> {
    const pages: Record<string, Crawler> = {};
    const crawler = new Crawler(baseURL);
    const sandbox = normalizeURL(baseURL);

    function indent(char : string, times : number) {
        let result = '';
        for (let i = 0; i < times; i++) result += char;
        return result;
    }

    async function crawlPageInner(url : string, depthRemaining : number) {
        if (depthRemaining <= 0) return;
        const prefix = indent(' ', depth - depthRemaining);

        const normalized = normalizeURL(url);
        if (normalized in pages || !normalized.startsWith(sandbox)) return;

        const page = pages[normalized] = await crawler.navigate(url);
        console.log(`${prefix}Navigated to page: ${getHeadingFromHTML(page.currentHTML ?? '')}`);

        const links = page.getLinks();
        for (let i = 0; i < links.length; i++) {
            //console.log(`${prefix}Entering ${url}...`);
            await crawlPageInner(links[i].toString(), depthRemaining - 1);
            //console.log(`${prefix}Done with ${url}!`);
        }
    }

    await crawlPageInner(baseURL, depth);

    return pages;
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