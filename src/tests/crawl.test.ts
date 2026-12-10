import {expect, test} from "vitest";
import {getHeadingFromHTML, getImagesFromHTML, getURLsFromHTML, normalizeURL} from "../crawl";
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

test.for([
    ['1-basic.html', 'https://www.boot.dev/', ['https://crawler-test.com/', 'https://www.boot.dev/logo.png']]
])('getURLsFromHTML', ([path, baseURL, expected]) => test_getURLsFromHTML(path as string, baseURL as string, expected as string[]));

function test_getURLsFromHTML(path: string, baseURL: string, expected: string[]) : void {
    const html = fs.readFileSync(`${__dirname}/inputs/getURLsFromHTML/${path}`).toString();
    const urls = getURLsFromHTML(html, baseURL);
    expect(urls.join('\n')).toBe(expected.join('\n'));
}

test("getURLsFromHTML absolute", () => {
    const inputURL = "https://crawler-test.com";
    const inputBody = `<html><body><a href="/path/one"><span>Boot.dev</span></a></body></html>`;

    const actual = getURLsFromHTML(inputBody, inputURL);
    expect(actual).toEqual(["https://crawler-test.com/path/one"]);
});

test("getImagesFromHTML relative", () => {
    const inputURL = "https://crawler-test.com";
    const inputBody = `<html><body><img src="/logo.png" alt="Logo"></body></html>`;

    const actual = getImagesFromHTML(inputBody, inputURL);
    const expected = ["https://crawler-test.com/logo.png"];

    expect(actual).toEqual(expected);
});