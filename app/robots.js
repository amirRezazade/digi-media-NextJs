// سایت نمونه‌کار است و نیازی به ایندکس شدن توسط کرولرها و ربات‌های AI ندارد؛
// جلوگیری از کرول صفحات dynamic و اندپوینت‌های API بدون بازدیدکننده انسانی.
export default function robots() {
  return {
    rules: [{ userAgent: "*", disallow: "/" }],
  };
}
