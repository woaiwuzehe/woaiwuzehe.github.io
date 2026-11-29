// Keep route data root-relative; apply the deployment prefix only at the edge.
export const siteBase = import.meta.env.BASE_URL || '/';
export function siteUrl(path: string) {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(path)) return path;
  if (siteBase !== '/' && (path === siteBase.slice(0,-1) || path.startsWith(siteBase))) return path;
  return siteBase + path.replace(/^\/+/, '');
}
export function currentRoute() {
  const pathname=location.pathname;
  if(pathname===siteBase || pathname===siteBase.slice(0,-1)) return '/';
  if(!pathname.startsWith(siteBase)) return '/outside-site';
  return ('/' + pathname.slice(siteBase.length)).replace(/\/+$/, '') || '/';
}
