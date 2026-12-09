export function normalizeURL(url : string) : string {
    const u = new URL(url);
    const path = u.pathname.replace(/\/+$/, '');
    return `${u.host}${path}${u.search}`;
}