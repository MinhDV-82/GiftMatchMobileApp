# GiftMatchMobileApp

Ứng dụng di động **GiftMatch** xây dựng bằng **React Native 0.89** (TypeScript 6, New Architecture / Fabric), chuẩn bị cho phát hành **Apple App Store** và **Google Play Store**.

- **Thiết kế Figma:** Page `0:1` (Design System 4 tầng token) & Page `4:2` (53 màn hình thuộc 12 luồng).
- **Quản lý state:** Redux Toolkit (4 starter slice trong `src/store/`) + `AuthContext` (Keychain JWT, Guest mode, AI consent) + `UiContext` (NetInfo offline banner, Toast, Guest gate, Apple 5.1.2 AI consent modal).
- **UI Kit:** Atomic Design System đầy đủ tại `src/components/{atoms,molecules,organisms,templates}/` + token tại `src/theme/`.
- **Backend API Gateway:** `../gift-match-back-end` chạy trên cổng `:8080` (`/api/v1`).

---

## 1. Yêu cầu môi trường

- **Node.js** `>= 22.11.0`
- **Android:** JDK 17 + Android Studio (Android SDK & Emulator hoặc điện thoại Android bật USB Debugging)
- **iOS (chỉ trên macOS):** Xcode + Ruby Bundler + CocoaPods
- **Backend:** Chạy stack Docker tại `../gift-match-back-end` sao cho API Gateway lắng nghe cổng `8080`.

---

## 2. Cài đặt & Chạy ứng dụng

```bash
npm install --legacy-peer-deps
```

Khởi động Metro Bundler ở terminal 1:

```bash
npm start
```

Ở terminal 2, chạy trên nền tảng tương ứng:

```bash
# Android
npm run android

# iOS (macOS - lần đầu hoặc sau khi thêm thư viện native)
cd ios && bundle exec pod install && cd ..
npm run ios
```

---

## 3. Biến môi trường (`.env.example`), Axios & Kết nối Backend `:8080`

1. Sao chép file mẫu cấu hình môi trường:

```bash
cp .env.example .env
```

2. File `.env.example` khai báo sẵn các biến kết nối Backend (`API_BASE_URL`, `DEV_API_HOST`, `API_PORT`, `API_TIMEOUT_MS`), Deep Link (`WEB_BASE_URL`, `APP_SCHEME`) và **Client ID công khai** cho Google Sign-In (`GOOGLE_WEB_CLIENT_ID`, `GOOGLE_IOS_CLIENT_ID`, `GOOGLE_ANDROID_CLIENT_ID`, `GOOGLE_IOS_URL_SCHEME`, `GOOGLE_REDIRECT_URI`). Tuyệt đối **không đặt `GOOGLE_CLIENT_SECRET`** hay bất kỳ secret nào trong mobile app.
3. Lưu ý: React Native `0.89` chưa tự đọc file `.env` mặc định (chưa cài `react-native-config` / `react-native-dotenv`). Khi cần ghi đè cục bộ để test, sửa tạm giá trị tại `src/config/api.ts` (**không commit IP cá nhân**), hoặc cài plugin đọc `.env` khi tích hợp Google Sign-In SDK.
4. Lớp HTTP (`src/services/http.ts`) dùng **`axios`** (`apiClient` + helper `apiReq` / `apiReqWithMeta`), tự gắn Bearer JWT từ Keychain, tự refresh token khi `401` và hỗ trợ `optionalAuth`.

Cơ chế tự nhận URL của `resolveApiBaseUrl` trong `src/config/api.ts`:

| Thiết bị test | Cách hoạt động |
|---|---|
| **Android Emulator** | Tự dùng `http://10.0.2.2:8080/api/v1` |
| **iOS Simulator** | Tự dùng `http://localhost:8080/api/v1` |
| **Điện thoại thật (cùng Wi-Fi với máy chạy Metro + Backend)** | Tự lấy IP LAN từ Metro `scriptURL` -> `http://<IP_LAN>:8080/api/v1` (không cần sửa code) |
| **Android thật cắm cáp USB** | Chạy `adb reverse tcp:8080 tcp:8080` (nếu cần trỏ về `localhost`) |
| **Backend chạy ở máy khác trong nhóm** | Tạm điền IP vào `DEV_API_HOST` trong `src/config/api.ts` (không commit IP cá nhân lên Git) |

---

## 4. Phân chia thư mục làm việc nhóm (Chống đụng Git Merge Conflict)

Mọi tuyến điều hướng trong `src/navigation/RootNavigator.tsx` và `src/navigation/MainTabNavigator.tsx` đã được nối sẵn tới đúng file màn hình. Khi làm tính năng, thành viên **chỉ cần sửa trong thư mục màn hình và slice mình phụ trách**:

| Nhóm tính năng | Thư mục màn hình (`src/screens/...`) | Redux Slice (`src/store/...`) |
|---|---|---|
| Trang chủ & Kho quà | `src/screens/home/`, `src/screens/catalog/` | — |
| Xác thực & Chào mừng | `src/screens/auth/` | — (`AuthContext`) |
| Trợ lý GiGi AI | `src/screens/gigi/` | — |
| Hồ sơ Người nhận (CRM) | `src/screens/recipients/` | `src/store/recipientSlice.ts` |
| Wishlist & Chia sẻ công khai | `src/screens/wishlist/` | `src/store/wishlistSlice.ts` |
| Lịch nhắc (Dương / Âm lịch) | `src/screens/events/` | `src/store/eventSlice.ts` |
| Tiện ích, Gift Coin, Điểm danh, Vòng quay | `src/screens/wallet/` | `src/store/walletSlice.ts` |
| Tài khoản, Bảo mật, Chặn, Xóa tài khoản | `src/screens/profile/` | — (`AuthContext`) |

---

## 5. Quy tắc code & Cổng kiểm tra trước khi Push

Đọc đầy đủ tại [AGENTS.md](./AGENTS.md) và [docs/coding-and-ai-rules.md](./docs/coding-and-ai-rules.md). Tóm tắt nhanh:

1. **0 comment** trong toàn bộ file `.ts`, `.tsx`, `.js`.
2. **Dùng alias `@/...`** cho mọi import khác thư mục trong `src/` (cấm `../`).
3. **Dùng `@/components` và `@/theme`**, cấm inline JSX style (`style={{ ... }}`), chỉ dùng font `Be Vietnam Pro` weight `400 / 500 / 600`.
4. **Không đặt API key / secret trong code mobile** và **không đưa `VietQR`, `PayOS`, `VIP/PLUS/PRO`, `Voucher`, `Withdrawal`** vào bản v1.
5. **Chạy 1 lệnh duy nhất trước khi commit / mở PR:**

```bash
npm run verify
```

Lệnh trên chạy tuần tự: `tsc --noEmit` -> `eslint .` -> `node scripts/verify-rules.js` (quét AST 0 comment + 0 import `../`) -> `jest --watchAll=false`.
