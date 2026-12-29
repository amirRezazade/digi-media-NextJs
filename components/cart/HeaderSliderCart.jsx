"use client";

import Image from "next/image";
import { useState } from "react";
import { tmdbImage } from "@/lib/tmdb";

export default function HeaderSliderCart({ poster, name }) {
  let [loaded, setLoaded] = useState(false);

  return (
    <Image
      width={160}
      height={240}
      className={`w-full object-cover rounded-md ${!loaded ? "shimmer" : ""}`}
      src={tmdbImage(poster, "w342")}
      alt={name || ""}
      onError={(e) => {
        e.target.src = "/images/default_poster.jpg";
      }}
      onLoad={() => setLoaded(true)}
    />
  );
}
