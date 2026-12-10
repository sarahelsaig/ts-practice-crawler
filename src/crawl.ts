import {JSDOM} from "jsdom";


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

function getLinksFromHTML(html: string, baseURL: string, query: string): string[] {
    const dom = new JSDOM(html);
    const results = Array.from(dom.window.document.querySelectorAll(query));
    return results
        .map(elem => elem.getAttribute('href') ?? elem.getAttribute('src'))
        .filter(url => typeof url === 'string')
        .map(url => new URL(url, baseURL).toString());
}

export function getURLsFromHTML(html: string, baseURL: string): string[] {
    return getLinksFromHTML(html, baseURL, 'a[href]');
}

export function getImagesFromHTML(html: string, baseURL: string): string[] {
    return getLinksFromHTML(html, baseURL, 'img[src]');
}