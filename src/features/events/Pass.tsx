import Image from "next/image";

export function Pass({ image }: { image: string }) {
  return (
    <div className="space-y-3">
      <Image unoptimized src={image} alt="Private check-in QR code" width={224} height={224} />
      <a className="inline-block border border-ink bg-brand px-4 py-3 font-bold" download="chapter-pass.png" href={image}>Download QR pass</a>
      <p className="text-sm">Keep this code private. Show it at check-in.</p>
    </div>
  );
}
