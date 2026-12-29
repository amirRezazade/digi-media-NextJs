// app/api/tmdb/[...slug]/route.js
// پروکسی محدودشده TMDB: کلید API فقط سمت سرور خونده می‌شود و فقط اندپوینت‌ها و
// پارامترهای مورد استفاده واقعی برنامه اجازه دارند (جلوگیری از open proxy و پر شدن کش).

import { NextResponse } from "next/server";
import { MOVIE_SORTS, TV_SORTS, sanitizeGenre, sanitizePage, sanitizeQuery } from "@/lib/tmdb";

const ALLOWED_PATHS = [
  /^discover\/(movie|tv)$/,
  /^search\/(multi|movie|tv|person)$/,
  /^person\/popular$/,
  /^(movie|tv)\/\d{1,10}$/,
  /^(movie|tv)\/\d{1,10}\/videos$/,
];

const ALLOWED_PARAMS = new Set([
  "page",
  "query",
  "include_adult",
  "with_genres",
  "with_origin_country",
  "sort_by",
  "vote_count.gte",
  "vote_average.gte",
  "vote_average.lte",
  "popularity.gte",
  "primary_release_date.gte",
  "primary_release_date.lte",
  "first_air_date.gte",
  "first_air_date.lte",
]);

export async function GET(request, { params }) {
  const { slug } = await params;
  const path = slug.join("/");

  if (!ALLOWED_PATHS.some((pattern) => pattern.test(path))) {
    return NextResponse.json({ status_message: "Endpoint not allowed" }, { status: 403 });
  }

  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ status_message: "API key not configured" }, { status: 500 });
  }

  const searchParams = new URL(request.url).searchParams;

  // پارامترهای ناشناخته رو دور می‌ریزیم تا هر URL تصادفی یک کلید کش جدا نسازد
  for (const key of [...searchParams.keys()]) {
    if (!ALLOWED_PARAMS.has(key)) searchParams.delete(key);
  }

  if (searchParams.has("page")) {
    searchParams.set("page", String(sanitizePage(searchParams.get("page"))));
  }
  if (searchParams.has("query")) {
    const query = sanitizeQuery(searchParams.get("query"));
    if (query) searchParams.set("query", query);
    else searchParams.delete("query");
  }
  if (searchParams.has("with_genres")) {
    const genre = sanitizeGenre(searchParams.get("with_genres"));
    if (genre) searchParams.set("with_genres", genre);
    else searchParams.delete("with_genres");
  }
  if (searchParams.has("sort_by")) {
    const validSorts = path === "discover/tv" ? TV_SORTS : MOVIE_SORTS;
    if (!validSorts.has(searchParams.get("sort_by"))) {
      searchParams.set("sort_by", "popularity.desc");
    }
  }
  for (const [key, value] of [...searchParams.entries()]) {
    if (value.length > 60) searchParams.set(key, value.slice(0, 60));
  }

  searchParams.set("api_key", apiKey);

  // بدون کش روی سرور: درخواست‌های عمومی نباید Data Cache را پر کنند
  try {
    const res = await fetch(`https://api.themoviedb.org/3/${path}?${searchParams.toString()}`, {
      cache: "no-store",
    });
    if (!res.ok) {
      return NextResponse.json({ status_message: "Upstream error" }, { status: res.status });
    }
    return NextResponse.json(await res.json());
  } catch {
    return NextResponse.json({ status_message: "Upstream unavailable" }, { status: 502 });
  }
}
