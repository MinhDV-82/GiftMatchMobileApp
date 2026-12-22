# Quy Tắc Tích Hợp API — GiftMatchMobileApp ↔ gift-match-back-end

Tài liệu quy ước bắt buộc khi nối API thật giữa `GiftMatchMobileApp` và `gift-match-back-end` (API Gateway `:8080`). Tham chiếu thêm [coding-and-ai-rules.md](./coding-and-ai-rules.md) và `../AGENTS.md`.

---

## 1. Quy tắc bắt buộc (`DO` vs `DON'T`)

| Hạng mục | BẮT BUỘC (`DO`) | CẤM (`DON'T`) |
| :--- | :--- | :--- |
| **Base URL & Gateway** | Luôn đi qua `apiReq()` / `apiClient` (Axios) trong `src/services/http.ts` với path tương đối `/auth/...`, `/products/...`, `/events/...` (`API_BASE_URL` trỏ `/api/v1` qua cổng `8080`, cấu hình mẫu tại `.env.example`). | Không gọi thẳng port nội bộ microservice (`3001..3005`), không gọi `/api/v1/internal/*`, không hardcode IP LAN hay domain trong screen. |
| **Envelope Thành công** | `apiReq()` tự gỡ `{ success: true, statusCode, message, data }`. Khi backend trả phân trang kiểu `{ items, total, page, limit }` (không có `meta`), **bắt buộc unwrap `items` trong `src/services/*Api.ts`** (hoặc dùng helper riêng cho `meta` như `/wallet/ledger`). | Không kiểm tra `Array.isArray(res)` trực tiếp trong screen rồi bỏ qua dữ liệu `{ items }` khi backend bọc object phân trang. |
| **Envelope Lỗi** | `parseApiErr()` trong `src/utils/format.ts` **phải đọc cả envelope lồng của NestJS**: `{ success: false, statusCode, error: { errorCode, message, details? } }` (kèm `details` / `errors` phẳng của `user-service` 422). | Không để `catch {}` rỗng nuốt lỗi nghiệp vụ `4xx`; không đoán mò `obj.errorCode` ở tầng ngoài cùng khi NestJS bọc trong `obj.error`. |
| **Tầng Adapter (Normalizer)** | Mọi chênh lệch tên field giữa backend DTO và model Mobile (`eventDay`→`day`, `todayCheckedIn`→`checkedInToday`, `ageGroup`→`ageRange`, `birthday`→`birthDate`, `completenessScore`→`completionPercent`, `slots`→`rewards`, `spinLogId`→`spinId`) phải chuẩn hóa **một chỗ duy nhất** trong `src/services/*Api.ts`. | Không viết `item.eventDay ?? item.day` rải rác trong component/screen. |
| **JWT & Optional Auth** | Endpoint yêu cầu đăng nhập dùng mặc định `auth: true`. Endpoint công khai có kiểm tra chặn/ghi nhận user khi đã đăng nhập (`GET /wishlists/public/:token`, `POST /products/:id/affiliate-click`) giữ mặc định `auth: true` (`http.ts` chỉ gắn Bearer khi Keychain có token). Endpoint an toàn công khai (`POST /reports`) bật `optionalAuth: true` để khi token cũ hết hạn vẫn gửi được báo cáo ẩn danh. | Không đặt cứng `auth: false` cho endpoint cần `x-user-id` khi user đang đăng nhập (làm mất kiểm tra block người dùng hoặc mất tracking click). |
| **Truyền `userId` & cô lập dữ liệu** | Khi gọi endpoint của `reminder-service` (`GET /events`, `GET /events/upcoming`, `GET /notifications/holidays`, `GET /notifications/settings`), `matching-service` (`GET /matching/sessions`), hoặc `billing-service` Lucky Spin (`POST /wallet/lucky-spin`, `GET /wallet/lucky-spin/history`), **bắt buộc truyền `userId`** từ `user.id` đang đăng nhập. | Không gọi `getUpcomingEvents()` / `getSessions()` không có `userId` (dễ lộ dữ liệu `DEFAULT_DEMO_USER_ID = 1` hoặc toàn bộ user). |
| **Payload gửi lên (`PATCH/POST/PUT`)** | Bỏ qua hoặc gửi `null` (với field nullable) cho trường rỗng như `phone`, `birthDate`, `gender`, `avatarUrl`; chuyển ngày sinh sang ISO `YYYY-MM-DD`; chuẩn hóa `'XÓA'` → `'XOA'` khi xóa tài khoản social. | Không gửi chuỗi rỗng `""` vào field có regex/`@IsDateString`/`@IsUrl`/`@IsEnum` (backend trả `422`). |
| **Slug & Enum** | Hỗ trợ đồng thời slug tiếng Việt chuẩn (`me`, `bo`, `nguoi-yeu`, `vo-chong`, `ban-be`, `sep`) và alias tiếng Anh cũ (`mother`, `father`, `partner`, `friend`, `boss`) khi lọc cục bộ ở client. Gửi `occasion` đúng field `query.occasion` lên `GET /products`. | Không hardcode so sánh duy nhất slug tiếng Anh hoặc ghi đè `query.q` làm rơi filter dịp khi user đang gõ từ khóa tìm kiếm. |
| **An toàn & Store Compliance** | Chỉ tích hợp API miễn phí thuộc phạm vi v1; không gửi `simulateCatalogFailure`, `simulateCatalogDelayMs` hay `useCoinBoost: true` ngoài ý muốn. | Cấm gọi các API kiếm tiền ngoài Store ở bản v1 (`subscriptions`, `payments`, `vouchers`, `bank-accounts`, `withdrawals`, `PayOS`, `VietQR`, `tingee`). |

---

## 2. Hợp đồng lỗi `errorCode` cần xử lý rõ trên UI
- `EMAIL_NOT_VERIFIED` (`403`): điều hướng sang xác thực OTP.
- `INVALID_OTP` (`422`) / `OTP_TOO_MANY_ATTEMPTS` (`429`): hiện số lượt còn lại / chờ gửi lại.
- `incorrectOldPassword` / `missingOldPassword` (`422` trong `error.details.oldPassword`): báo sai mật khẩu hiện tại ngay tại ô nhập.
- `INVALID_DELETE_CONFIRMATION` (`422`): báo sai mật khẩu hoặc chuỗi xác nhận `XOA` / `DELETE`.
- `WISHLIST_ITEM_ALREADY_EXISTS` / `RECIPIENT_GIFT_ALREADY_SAVED` (`409`): đóng sheet, báo món quà đã lưu.
- `FORBIDDEN_FREE_PLAN_LIMIT` (`403`): báo đã đạt giới hạn hồ sơ người thân.
- `ALREADY_CHECKED_IN_TODAY` (`409`): cập nhật trạng thái đã điểm danh.

---

## 3. Cổng kiểm thử API bắt buộc
1. Mọi test service/screen trong `__tests__/` phải mock **đúng format envelope thật của NestJS**:
   - Thành công: `{ success: true, statusCode: 200, message: 'OK', data: ... }` (và `meta` ở tầng ngoài với `/wallet/ledger`).
   - Lỗi: `{ success: false, statusCode: 4xx, error: { errorCode: '...', message: '...', details: { ... } } }`.
2. Phủ kiểm thử contract normalizer cho từng service sửa đổi (`authApi`, `catalogApi`, `matchingApi`, `recipientApi`, `wishlistApi`, `safetyApi`, `eventApi`, `walletApi`) và `parseApiErr`.
3. Chạy `npm run verify` (`tsc --noEmit && eslint . && node scripts/verify-rules.js && jest --watchAll=false`) đạt `0` lỗi trước khi chốt (tuyệt đối `0` comment trong `.ts`/`.tsx`/`.js`).
4. Khi chạy với backend thật trên máy ảo Android: đảm bảo cổng `:8080` đang bật (nếu dùng `localhost` thì `adb reverse tcp:8080 tcp:8080`; mặc định Android emulator gọi `http://10.0.2.2:8080/api/v1`).

---

## 4. Lưu ý bảo mật phía Backend (đề xuất follow-up riêng, không sửa trong nhánh Mobile)
- `reminder-service` (`events`, `notifications`, `settings`) và `matching-service` (`sessions`, `saved-products`) hiện chưa đọc `@Headers('x-user-id')` / chưa gắn JWT guard (`DEFAULT_DEMO_USER_ID = 1`). Mobile luôn gửi `userId` đúng của phiên đăng nhập, nhưng backend cần bổ sung guard/kiểm tra `x-user-id` trước khi phát hành production.
