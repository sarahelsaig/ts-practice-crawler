import {expect, test} from "vitest";
import {getHeadingFromHTML, normalizeURL} from "../crawl";
import * as fs from "node:fs";

test.for([
['https://www.boot.dev/blog/path/'],
['https://www.boot.dev/blog/path'],
['http://www.boot.dev/blog/path/'],
['http://www.boot.dev/blog/path'],
])('normalizeURL should remove URL scheme and trailing slash', ([url]) => {
    expect(normalizeURL(url)).toBe('www.boot.dev/blog/path');
});

test.for([
    ['1-find-h1.html', 'Welcome to Boot.dev'],
    ['2-multiple-headers.html', 'Welcome to Boot.dev'],
    ['3-find-h2-when-no-h1.html', 'H2 Page'],
    ['4-no-headers.html', ''],
])('getHeadingFromHTML should return expected', ([path, expected]) => {
    const html = fs.readFileSync(`${__dirname}/inputs/getHeadingFromHTML/${path}`).toString();
    const header = getHeadingFromHTML(html);
    expect(header).toBe(expected);
});