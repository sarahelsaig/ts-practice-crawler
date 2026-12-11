import {Crawler, CrawlerDictionary} from "./crawler";
import pLimit, {LimitFunction, Options as LimitOptions} from "p-limit";
import {normalizeURL} from "../crawl";

export class ConcurrentCrawler {
    private readonly _pages : CrawlerDictionary;
    private readonly _root : Crawler;
    private readonly _limit : LimitFunction;
    private readonly _maxPages : number | undefined;

    get baseURL() : URL {
        return this._root.baseURL;
    }

    get isFull() : boolean {
        return this._maxPages !== undefined && Object.keys(this.pages).length > this._maxPages;
    }

    get pages() : CrawlerDictionary {
        return this._pages;
    }

    constructor(baseURL : string | URL, limit : LimitFunction | number | LimitOptions, maxPages : number | undefined = undefined) {
        this._pages = {};
        this._root = new Crawler(baseURL)
        this._limit = typeof limit === 'function' ? limit : pLimit(limit);
        this._maxPages = maxPages;
    }

    async navigate(urls : string[] | URL[]) : Promise<Crawler[]> {
        const pages = this._pages;
        const promises = urls.map(url => this._limit(async () => {
            if (this.isFull) return undefined;

            const normalized = normalizeURL(url.toString());
            if (pages[normalized] === undefined) pages[normalized] = await this._root.navigate(url);
            return pages[normalized];
        }));

        return (await Promise.all(promises)).filter(crawler => crawler !== undefined);
    }

    peek(url : string | URL) : Promise<Crawler> {
        return this._root.navigate(url);
    }

    get(url: string | URL) : Crawler | undefined {
        url = url.toString();
        return this._pages[url] ?? this._pages[normalizeURL(url)]
    }
}