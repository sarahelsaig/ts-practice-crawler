import {expect, test} from "vitest";
import {normalizeURL} from "../crawl";

test.for([
['https://www.boot.dev/blog/path/'],
['https://www.boot.dev/blog/path'],
['http://www.boot.dev/blog/path/'],
['http://www.boot.dev/blog/path'],
])('normalizeURL should remove URL scheme and trailing slash', ([url]) => {
    expect(normalizeURL(url)).toBe('www.boot.dev/blog/path');
});