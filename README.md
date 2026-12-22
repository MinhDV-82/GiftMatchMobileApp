# GiftMatchMobileApp

Ứng dụng di động **GiftMatch** xây dựng bằng **React Native 0.89** (TypeScript 6, New Architecture / Fabric), chuẩn bị cho phát hành **Apple App Store** và **Google Play Store**.

- **Thiết kế Figma:** Page `0:1` (Design System 4 tầng token) & Page `4:2` (53 màn hình thuộc 12 luồng).
- **Quản lý state:** Redux Toolkit (4 starter slice trong `src/store/`) + `AuthContext` (Keychain JWT, Guest mode, AI consent) + `UiContext` (NetInfo offline banner, Toast, Guest gate, Apple 5.1.2 AI consent modal).
- **UI Kit:** Atomic Design System đầy đủ tại `src/components/{atoms,molecules,organisms,templates}/` + token tại `src/theme/`.
- Ứng dụng gọi API qua `https://gateway.giftmatch.io.vn/api/v1`.

---

## 1. Yêu cầu môi trường

- **Node.js** `>= 22.11.0`
- **Android:** JDK 17 + Android Studio (Android SDK & Emulator hoặc điện thoại Android bật USB Debugging)
- **iOS (chỉ trên macOS):** Xcode + Ruby Bundler + CocoaPods
- Thiết bị cần kết nối Internet để gọi API.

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

## 3. Kết nối backend

Bản dev và bản phát hành trên Android và iOS đều dùng `API_BASE_URL` trong [src/config/api.ts](src/config/api.ts). Máy ảo và điện thoại thật cùng gọi gateway chính thức. Các thao tác ghi dữ liệu khi chạy bản dev cũng tác động đến hệ thống chính thức.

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
