# Nhân Tướng Ứng Dụng V4.0

Một file `index.html` duy nhất, chạy trên GitHub Pages.

## Cài đặt (làm một lần)
1. Supabase → SQL Editor → chạy `supabase/setup.sql`.
2. Triển khai Edge Function:
   `supabase functions deploy gemini-proxy --no-verify-jwt`
   Secrets: `GEMINI_API_KEY`, `ALLOWED_ORIGIN` (địa chỉ trang GitHub Pages),
   tùy chọn `OPEN_ACCESS=true` (cho khách không cần đăng nhập), `DAILY_CAP`, `IP_PER_MIN`, `ALLOWED_EMAILS`.
3. Mở app → ☁️ Kết nối → dán URL Supabase, khóa publishable, URL Edge Function → "Copy link cấu hình" gửi sang thiết bị khác.
