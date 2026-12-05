import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CGAMS Member App",
    short_name: "CGAMS",
    description: "FWDP concept demonstration",
    start_url: "/member",
    scope: "/",
    display: "standalone",
    background_color: "#f3f6f9",
    theme_color: "#13273b",
    icons: [
      {
        src: "/cgams-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/cgams-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
