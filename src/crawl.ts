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