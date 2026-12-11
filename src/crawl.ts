import {JSDOM} from "jsdom";
import type {ExtractedPageData} from "./models/ExtractedPageData";

export class Crawler {
    private readonly _baseURL: URL;
    private readonly _currentURL: URL | undefined;
    private readonly _dom: JSDOM | undefined;

    get baseURL(): string {
        return this._baseURL.toString();
    }

    get currentURL() : string | undefined {
        return this._currentURL?.toString();
    }

    get currentHTML() : string | undefined {
        return this._dom === undefined ? undefined : getHTML(this._dom);
    }

    constructor(
        baseURL : string | URL,
        currentURL : URL | undefined = undefined,
        dom : JSDOM | undefined = undefined) {
        this._baseURL = typeof baseURL === 'string' ? new URL(baseURL) : baseURL;
        this._currentURL = currentURL;
        this._dom = dom;
    }

    async navigate(url : string) : Promise<Crawler> {
        const absoluteURL = new URL(url, this._currentURL ?? this._baseURL);
        const response = await fetch(absoluteURL, {
            headers: {
                'User-Agent': 'BootCrawler/1.0'
            },
        });

        if (response.status >= 400)
            throw new Error(`Fetch failed with error code ${response.status}.`);

        const contentType = response.headers.get('content-type');
        if (contentType?.startsWith('text/html') !== true)
            throw new Error(`Fetch didn't retrieve a "text/html" response (${contentType}).`);

        const dom = new JSDOM(await response.text());
        return new Crawler(this._baseURL, absoluteURL, dom);
    }

    getLinks(query : string = 'a[href]') : URL[] {
        return this._dom === undefined
            ? []
            : getLinksFromDOM(this._dom, this.currentURL ?? this.baseURL, query).map(url => new URL(url));
    }
}

function getHTML(dom : JSDOM) : string {
    return dom.window.document.documentElement.innerHTML;
}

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

function getLinksFromDOM(dom: JSDOM, baseURL: string, query: string): string[] {
    const results = Array.from(dom.window.document.querySelectorAll(query));
    return results
        .map(elem => elem.getAttribute('href') ?? elem.getAttribute('src'))
        .filter(url => typeof url === 'string')
        .map(url => new URL(url, baseURL).toString());
}

export function getURLsFromHTML(html: string, baseURL: string): string[] {
    return getLinksFromDOM(new JSDOM(html), baseURL, 'a[href]');
}

export function getImagesFromHTML(html: string, baseURL: string): string[] {
    return getLinksFromDOM(new JSDOM(html), baseURL, 'img[src]');
}

export function extractPageData(html: string, pageURL: string): ExtractedPageData {
    return {
        url: pageURL,
        heading: getHeadingFromHTML(html),
        firstParagraph: getFirstParagraphFromHTML(html),
        outgoingLinks: getURLsFromHTML(html, pageURL),
        imageURLs: getImagesFromHTML(html, pageURL),
    }
}