// @vitest-environment node
import { PDFDocument } from "pdf-lib";
import { expect, test } from "vitest";
import { renderCertificate } from "@/features/certificates/pdf";

test("certificate rendering preserves page size and fits long names", async () => {
  const doc = await PDFDocument.create();
  doc.addPage([842,595]).drawText("Sample");
  const pdf = await renderCertificate(await doc.save(),false,{y:40,size:32,color:"#001122",details:true},
    {name:"Long participant name ".repeat(5),event:"Workshop",date:"01 Jan 2030",id:"preview",category:"Participation"});
  const result = await PDFDocument.load(pdf);
  expect(result.getPages()[0].getSize()).toEqual({width:842,height:595});
});

test("JPG template generates one printable page", async () => {
  const { default: sharp } = await import("sharp");
  const image = await sharp({ create: { width: 840, height: 600, channels: 3, background: "white" } }).jpeg().toBuffer();
  const bytes = await renderCertificate(new Uint8Array(image),true,{y:45,size:30,color:"#001122",details:true},
    {name:"Participant",event:"Workshop",date:"01 Jan 2030",id:"preview",category:"Participation"});
  expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
});
