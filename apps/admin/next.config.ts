import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Hides Next.js's own floating "N" dev badge and its Preferences panel. Its Light/Dark setting only restyled that
     panel, which looked like a broken portal theme. The portal has its own theme switch in the top bar. */
  devIndicators: false,
};

export default nextConfig;
