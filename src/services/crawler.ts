import {JSDOM} from "jsdom";
import {getLinksFromDOM} from "../crawl";

function getHTML(dom : JSDOM) : string {
    return dom.window.document.documentElement.innerHTML;
}

export class Crawler {
    private readonly _baseURL: URL;
    private readonly _currentURL: URL | undefined;
    private readonly _dom: JSDOM | undefined;

    get baseURL(): string {
        return this._baseURL.toString();
    }

    get currentURL(): string | undefined {
        return this._currentURL?.toString();
    }

    get currentHTML(): string | undefined {
        return this._dom === undefined ? undefined : getHTML(this._dom);
    }

    constructor(
        baseURL: string | URL,
        currentURL: URL | undefined = undefined,
        dom: JSDOM | undefined = undefined) {
        this._baseURL = typeof baseURL === 'string' ? new URL(baseURL) : baseURL;
        this._currentURL = currentURL;
        this._dom = dom;
    }

    async navigate(url: string): Promise<Crawler> {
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

    getLinks(query: string = 'a[href]'): URL[] {
        return this._dom === undefined
            ? []
            : getLinksFromDOM(this._dom, this.currentURL ?? this.baseURL, query).map(url => new URL(url));
    }
}