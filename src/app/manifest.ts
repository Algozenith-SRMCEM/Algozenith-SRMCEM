import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name:"AlgoZenith SRMCEM Chapter", short_name:"AlgoZenith", description:"Events and private student passes",
    start_url:"/dashboard/passes", scope:"/", display:"standalone",
    theme_color:"#4a6d8e",background_color:"#f3e3d0",
    icons:[192,512].map(size => ({src:`/chapter-${size}.png`,sizes:`${size}x${size}`,type:"image/png"})),
  };
}
