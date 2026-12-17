import { outlets, renderNewsPhoto } from "@/lib/news-photo";
import type { Preset } from "@/lib/image-presets";

const variants = new Map<string,Preset>([
  ["preview.jpg","preview"],["mobile.webp","mobile"],["card.webp","card"],
  ["feature.webp","feature"],["article.webp","article"],
]);
const pending=new Map<string,ReturnType<typeof renderNewsPhoto>>();

export async function GET(request:Request,context:RouteContext<"/api/news-photo/[source]/[id]/[file]">) {
  const {source,id,file}=await context.params;
  const size=variants.get(file);
  const outlet=outlets[Number(source)];
  const reject=(status:number)=>new Response(null,{status,headers:{"Cache-Control":"private, no-store"}});
  if (!size || !/^\d$/.test(source) || !outlet || !/^[a-f0-9]{24}$/.test(id) ||
      new URL(request.url).search) return reject(404);
  const key=source+id+file;
  let job=pending.get(key);
  if (!job) {
    if (pending.size>=6) return reject(503);
    job=renderNewsPhoto(outlet,id,size).finally(()=>pending.delete(key));
    pending.set(key,job);
  }
  try {
    const photo=await job;
    if (!photo) return reject(404);
    return new Response(new Uint8Array(photo),{headers:{
      "Content-Type":size==="preview"?"image/jpeg":"image/webp",
      "Cache-Control":"private, max-age=900","X-Content-Type-Options":"nosniff",
    }});
  } catch {return reject(502);}
}
