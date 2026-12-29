// اعتبارسنجی و محدودسازی ورودی‌ها تا آدرس‌های تصادفی ربات‌ها
// نتوانند کلید کش نامحدود بسازند یا درخواست بی‌مورد به TMDB بفرستند.

export const MOVIE_SORTS = new Set([
  "popularity.desc",
  "popularity.asc",
  "vote_average.desc",
  "vote_average.asc",
  "release_date.desc",
  "release_date.asc",
]);

export const TV_SORTS = new Set([
  "popularity.desc",
  "popularity.asc",
  "vote_average.desc",
  "vote_average.asc",
  "first_air_date.desc",
  "first_air_date.asc",
]);

export const isValidId = (value) => /^\d{1,10}$/.test(String(value ?? ""));

export const sanitizeGenre = (value) =>
  typeof value === "string" && /^(\d+,?){1,10}$/.test(value) ? value : "";

export const sanitizeQuery = (value) =>
  typeof value === "string" ? value.trim().slice(0, 100) : "";

export const sanitizePage = (value) => {
  const page = Number(value);
  return Number.isInteger(page) && page >= 1 && page <= 500 ? page : 1;
};

export function tmdbFetch(path, params = {}, revalidate = 86400) {
  const searchParams = new URLSearchParams({ api_key: process.env.TMDB_API_KEY || "" });
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, String(value));
    }
  }
  return fetch(`https://api.themoviedb.org/3/${path}?${searchParams.toString()}`, {
    next: { revalidate },
  });
}
