# GiftMatchMobileApp

Ứng dụng di động **GiftMatch** xây dựng bằng **React Native 0.89** (TypeScript 6, New Architecture / Fabric).

- **Thiết kế Figma:** Page `0:1` (Design System) & Page `4:2` (màn hình ứng dụng).
- **Quản lý state:** Redux Toolkit (`recipients`, `wishlist` trong `src/store/`) + `AuthContext` (Keychain JWT, Guest mode, AI consent) + `UiContext` (Toast, Guest gate, AI consent modal).
- **UI Kit:** `src/components/{atoms,molecules,organisms,templates}/` + `src/theme/{colors.ts,theme.ts}`.
- **Types theo tính năng:** `src/types/{auth,catalog,events,gigi,home,profile,recipients,wishlist,api,navigation}.ts`.
- **Backend API Gateway:** `../gift-match-back-end` chạy cổng `:8080` (`/api/v1`).

## Cài đặt & Chạy

```bash
npm install
npm start
npm run android
```

## Kết nối Backend (`src/config/api.ts`)

- Android Emulator mặc định gọi `http://10.0.2.2:8080/api/v1`.
- iOS Simulator mặc định gọi `http://localhost:8080/api/v1`.
- Điện thoại Android thật cắm USB: chạy `adb reverse tcp:8080 tcp:8080` và đổi tạm `DEV_HOST = 'localhost'` trong `src/config/api.ts` (không commit IP cá nhân).

## Kiểm tra trước khi Commit

```bash
npm run verify
```

Chạy `tsc --noEmit` và `eslint .`.
