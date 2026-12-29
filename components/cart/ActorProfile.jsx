"use client";
import Image from "next/image";
import { useState } from "react";
import { tmdbImage } from "@/lib/tmdb";

export default function ActorProfile({ profile, name, gender = 0 }) {
  let [loaded, setLoaded] = useState(false);
  return (
    <div className="w-full xs:min-w-20 xs:max-w-50 max-h-75 sm:max-w-80 sm:max-h-80 sm:w-full overflow-hidden">
      <Image
        width={300}
        height={330}
        className={`aspect-square object-cover h-full sm:h-82.5 w-full ${!loaded ? "shimmer" : ""}`}
        src={tmdbImage(profile, "w500", gender == 1 ? "/images/default-person-women.jpg" : "/images/default-person.jpg")}
        alt={name}
        onError={(e) => {
          e.target.src = gender == 1 ? "/images/default-person-women.jpg" : "/images/default-person.jpg";
        }}
        onLoad={() => setLoaded(true)}
      />
      ;
    </div>
  );
}
