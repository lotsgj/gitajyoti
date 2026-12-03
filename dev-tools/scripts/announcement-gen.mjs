import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot=resolve(dirname(fileURLToPath(import.meta.url)),"../..");
const checkOnly=process.argv.includes("--check");
const sourcePath=resolve(repositoryRoot,"announcement.json");
const pagePaths=[
  resolve(repositoryRoot,"index.html"),
  resolve(repositoryRoot,"mygita.html")
];
const startMarker="<!-- announcement:start -->";
const endMarker="<!-- announcement:end -->";

const escapeHtml=value=>String(value).replace(/[&<>"']/g,character=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[character]);
const requireText=(value,name)=>{
  if(typeof value!=="string"||!value.trim())throw new Error(`${name} must be a non-empty string.`);
  return value.trim();
};
const optionalDate=(value,name)=>{
  if(value==null||value==="")return "";
  if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)||Number.isNaN(Date.parse(value)))throw new Error(`${name} must be an ISO date-time with a timezone.`);
  return value;
};
const safeHref=value=>{
  const href=requireText(value,"link.href");
  if(/^(?:javascript|data|vbscript):/i.test(href)||(!/^(?:https:\/\/|\.?\.\/|\/|#|[a-z0-9])/i.test(href)))throw new Error("link.href must be a safe relative path or HTTPS URL.");
  return href;
};
const replaceRegion=(source,generated,path)=>{
  const starts=source.split(startMarker).length-1;
  const ends=source.split(endMarker).length-1;
  if(starts!==1||ends!==1)throw new Error(`${path} must contain exactly one announcement marker pair.`);
  const start=source.indexOf(startMarker);
  const end=source.indexOf(endMarker,start);
  if(end<start)throw new Error("Announcement markers are out of order.");
  return `${source.slice(0,start)}${startMarker}\n${generated}\n${source.slice(end)}`;
};

const raw=JSON.parse(await readFile(sourcePath,"utf8"));
if(typeof raw.enabled!=="boolean")throw new Error("enabled must be true or false.");
const announcement={
  id:requireText(raw.id,"id"),
  enabled:raw.enabled,
  label:requireText(raw.label,"label"),
  message:requireText(raw.message,"message"),
  linkText:requireText(raw.link?.text,"link.text"),
  href:safeHref(raw.link?.href),
  startsAt:optionalDate(raw.startsAt,"startsAt"),
  expiresAt:optionalDate(raw.expiresAt,"expiresAt")
};
if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(announcement.id))throw new Error("id must be a lowercase slug.");
if(announcement.startsAt&&announcement.expiresAt&&Date.parse(announcement.expiresAt)<=Date.parse(announcement.startsAt))throw new Error("expiresAt must be later than startsAt.");

const homeMarkup=announcement.enabled?`<aside class="announcement-banner" aria-label="Announcement" data-announcement-id="${escapeHtml(announcement.id)}"${announcement.startsAt?` data-starts-at="${escapeHtml(announcement.startsAt)}"`:""}${announcement.expiresAt?` data-expires-at="${escapeHtml(announcement.expiresAt)}"`:""}>
  <div class="wrap announcement-inner"><span class="announcement-spark" aria-hidden="true">✦</span><p><strong>${escapeHtml(announcement.label)}</strong><span>${escapeHtml(announcement.message)}</span></p><a href="${escapeHtml(announcement.href)}">${escapeHtml(announcement.linkText)} <span aria-hidden="true">→</span></a></div>
</aside>`:"";

const pages=await Promise.all(pagePaths.map(async path=>{
  const current=await readFile(path,"utf8");
  return {path,current,next:replaceRegion(current,homeMarkup,path)};
}));
const stale=pages.some(page=>page.current!==page.next);
if(checkOnly){
  if(stale)throw new Error("Generated announcement output is stale. Run pnpm run generate:announcement.");
  console.log("Verified generated announcement output.");
}else{
  await Promise.all(pages.map(page=>writeFile(page.path,page.next)));
  console.log(`Generated announcement ${announcement.id} for Home and MyGita overview.`);
}
