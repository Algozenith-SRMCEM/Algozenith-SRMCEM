import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { z } from "zod";

export const layoutSchema = z.object({
  y: z.number().min(10).max(85),
  size: z.number().min(12).max(64),
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
  details: z.boolean(),
});
export type Layout = z.infer<typeof layoutSchema>;
export type Snapshot = { name: string; event: string; category: string; date: string; id: string };

export async function renderCertificate(bytes: Uint8Array, jpg: boolean, config: Layout, data: Snapshot) {
  const doc = await PDFDocument.create();
  const background = jpg ? await doc.embedJpg(bytes) : (await doc.embedPdf(bytes,[0]))[0];
  const width = jpg ? 842 : background.width;
  const height = width * background.height / background.width;
  const page = doc.addPage([width,height]);
  if ("scaleToFit" in background) page.drawImage(background,{width,height});
  else page.drawPage(background,{width,height});
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const color = rgb(...([1,3,5].map(i => parseInt(config.color.slice(i,i+2),16)/255) as [number,number,number]));
  function center(text: string, top: number, max: number) {
    const size = Math.min(max,width*0.82/Math.max(1,font.widthOfTextAtSize(text,1)));
    if (size < 7 || top + size > height) throw new Error("Text does not fit");
    page.drawText(text,{x:(width-font.widthOfTextAtSize(text,size))/2,y:height-top-size,font,size,color});
  }
  const top = height*config.y/100;
  center(data.name,top,config.size);
  if (config.details) {
    center(data.event,top+config.size+8,15);
    center(data.category+" · "+data.date,top+config.size+30,12);
  }
  center(data.id,height-22,9);
  return doc.save();
}
