# Quy Tắc Phát Triển Code & Sử Dụng AI — GiftMatchMobile (`AGENTS.md`)

Tài liệu chi tiết kèm ví dụ `ĐÚNG / SAI` và mẫu prompt: xem [docs/coding-and-ai-rules.md](./docs/coding-and-ai-rules.md).
Quy tắc tích hợp API thật & envelope NestJS: xem [docs/api-integration-rules.md](./docs/api-integration-rules.md).
Quy tắc Backend (khi sửa API liên quan): xem [../gift-match-back-end/CLAUDE.md](../gift-match-back-end/CLAUDE.md).

---

## 1. Cấu trúc & Công nghệ hiện tại
- **Stack:** React Native `0.89.0` (TypeScript, New Architecture / Fabric), `@react-navigation/native` + `@react-navigation/native-stack`, `@reduxjs/toolkit` + `react-redux`, `@react-native-community/netinfo`, `react-native-svg`, `react-native-safe-area-context`, `react-native-keychain` (JWT), `@react-native-async-storage/async-storage` (flags/drafts), `@react-native-clipboard/clipboard`, font `Be Vietnam Pro` (`400/500/600`).
- **Tầng nền (`src/`):** `theme/` (4 tầng token Figma `0:1`), `components/{atoms,molecules,organisms,templates}/` (Atomic Design + `AppErrorBoundary`), `assets/{fonts,icons,images}/`, `config/`, `types/`, `utils/`, `services/`, `store/` (4 Redux Toolkit slices: `wallet`, `recipients`, `wishlist`, `events` + `resetAppStore`), `context/` (`AuthContext` + `UiContext` Toast/Gates/NetInfo), `navigation/` (`RootNavigator` + `navRef`/`goTo`), `screens/`.
- **Phụ thuộc một chiều bắt buộc:** `theme -> atoms -> molecules -> organisms -> templates -> screens`.

---

## 2. Quy tắc khi viết Code (`GiftMatchMobileApp`)

### ĐƯỢC PHÉP & BẮT BUỘC (DO)
1. **Phong cách code thực dụng, ngắn gọn, tự nhiên:**
   - Đặt tên biến, hàm, state bình dân, dễ đọc (`list`, `data`, `item`, `val`, `res`, `err`, `kw`, `cat`, `idx`, `loading`, `handleAdd`, `handleDel`, `getData`).
   - Viết logic thẳng (`if/else` trực tiếp, `try/catch` rõ ràng qua `parseApiErr`), chấp nhận lặp nhẹ tự nhiên thay vì tách nhiều lớp trừu tượng thừa.
2. **Import & Kiến trúc sạch:**
   - Dùng alias `@/...` (`@/theme`, `@/components`, `@/services`, `@/types`, `@/utils`, `@/context`, `@/config`, `@/assets/...`) cho mọi import khác thư mục; chỉ dùng `./` cho file cùng thư mục hoặc barrel `index.ts`.
   - **Bắt buộc tái sử dụng `@/components` và `@/theme` trước khi viết `View` mới:** luôn đối chiếu khối UI Figma với bộ có sẵn (`TopAppBar`, `SearchBar`, `Input`, `TextArea`, `Card`, `Chip`, `Badge`, `Button`, `TextLink`, `SelectionTile`, `ListRow`, `ProductCard`, `RecipientCard`, `EventCard`, `ScoreCard`, `CoinStreakCard`, `BottomSheet`, `ConfirmModal`, `SkeletonCard`, `SystemState`). Nếu component chung thiếu prop nhỏ, đề xuất/bổ sung prop optional tương thích ngược thay vì tự vẽ tay lại trong màn hình.
   - Giữ mỗi file trong `src/screens/` gọn gàng **không quá 750 dòng** (tách BottomSheet/phần phụ vừa đủ nếu cần, không dồn toàn bộ vào 1 file phình to).
   - Format đúng Prettier (`singleQuote: true`, `trailingComma: 'all'`, `arrowParens: 'avoid'`).
3. **Giao diện chuẩn Figma `0:1` & `4:2` (mộc mạc, gọn gàng):**
   - Light Mode duy nhất theo tỷ lệ `90%` Cream/White (`#FCF9F2`/`#FFFFFF`) · `8%` Coral (`#EF6B5B`) · `2%` Gold (`#F2B544`).
   - Font `Be Vietnam Pro` chỉ dùng weight `400`, `500`, `600`; dùng `tabularNums` cho giá VNĐ, số Xu, đếm ngược ngày.
4. **Tuân thủ Apple App Store & Google Play Store (BẮT BUỘC):**
   - Cho phép **chế độ Khách (`isGuest`)** xem tự do Kho quà, Tiện ích cơ bản và Wishlist công khai, không ép đăng nhập ngay từ đầu.
   - Đăng nhập **Apple Sign-In** phải có song song với Google Sign-In.
   - Bắt buộc hiện modal xin đồng ý xử lý dữ liệu AI (`hasAcceptedAiConsent` — Apple 5.1.2(i)) trước lần đầu chat với GiGi AI.
   - Phải có nút **Báo cáo** (`POST /reports`) cho phản hồi GiGi AI & Wishlist công khai, và **Chặn / Bỏ chặn** (`GET/POST/DELETE /blocks`).
   - Có luồng **tự xóa tài khoản vĩnh viễn** ngay trong app (`DELETE /auth/account`), trang Chính sách bảo mật & EULA rõ ràng, chỉ xin quyền thật sự cần thiết (như Thông báo khi user chủ động bật).

### KHÔNG ĐƯỢC PHÉP / CẤM TUYỆT ĐỐI (DON'T / MUST NOT)
1. **CẤM 100% comment trong code** (`.ts`, `.tsx`, `.js`): không `//`, không `/* */`, không JSDoc `/** */`, không `{/* */}` trong JSX.
2. **CẤM từ vựng mỹ miều đậm "mùi AI" / over-engineer:** cấm `orchestrate`, `initialize`, `sanitizedPayload`, `ManagementContainer`, `ComprehensiveProvider`, `executeStrategy`...
3. **CẤM chia nhỏ quá mức:** không tạo hàng loạt custom hook / wrapper / factory chỉ để bọc 1 lệnh `fetch` hay 1 `useState` đơn giản.
4. **CẤM inline JSX style (`style={{ ... }}`)**, cấm dùng `TextInput` trần từ `react-native` trong `src/screens/` (phải dùng `Input`, `TextArea` hoặc `SearchBar` từ `@/components`), cấm hardcode màu hex hoặc số đo lẻ ngoài `@/theme`, cấm `fontWeight: '700' | '800'`, cấm tự thêm gradient lòe loẹt, đổ bóng cầu kỳ, animation thừa hay icon/emoji ngoài Figma.
5. **CẤM hardcode API key, secret, JWT key hoặc mật khẩu trong code mobile** (mọi khóa bí mật chỉ đặt trên backend).
6. **CẤM đưa các luồng kiếm tiền / thanh toán ngoài Store vào bản v1:** tuyệt đối không code `VietQR`, `PayOS`, gói `VIP/PLUS/PRO` trả phí, `Voucher`, đổi thưởng hay rút tiền (`Withdrawal`).
7. **CẤM dùng kiểu `any`**, cấm import tương đối leo ngược `../` trong `src/`, cấm `catch {}` nuốt lỗi nghiệp vụ `4xx`.

---

## 3. Quy tắc khi sử dụng AI để phát triển Code (Cho Developer & AI Agent)

### ĐƯỢC PHÉP & NÊN LÀM (DO)
1. **Nạp ngữ cảnh thật & Map `@/components` trước khi viết code:** đọc `AGENTS.md`, soi đúng frame trên Figma (`0:1` / `4:2`), liệt kê rõ từng khối UI sẽ dùng component nào trong `@/components` (và prop optional cần mở rộng nếu có), đồng thời kiểm tra DTO/endpoint thực tế bên `gift-match-back-end` trước khi nối API.
2. **Khoanh vùng rõ ràng & Phân quyền file độc quyền (File Ownership):** giao từng luồng/màn nhỏ rõ đầu vào – đầu ra; khi chạy `/ak:team` hoặc nhiều subagent song song, **mỗi agent sở hữu danh sách file riêng biệt**, tuyệt đối không sửa trùng file.
3. **Dùng AI đúng thế mạnh:** ghép màn hình từ Atomic Design System, viết lớp gọi API khớp DTO backend, viết Jest unit test, rà lỗi bảo mật/Store compliance, sửa lỗi TypeScript/ESLint.
4. **Kiểm chứng độc lập bằng lệnh thật:** lời báo "đã xong" của AI/subagent **không phải bằng chứng**; luôn chạy lại lệnh kiểm thử trên máy trước khi chốt.
5. **Làm chủ 100% code của mình:** đọc hiểu toàn bộ diff AI tạo ra trước khi giữ lại, đảm bảo tự giải thích và tự sửa tay được khi bảo vệ đồ án hoặc xử lý review từ Apple/Google.

### KHÔNG ĐƯỢC PHÉP (DON'T / MUST NOT)
1. **CẤM giữ nguyên "mùi AI":** không để sót comment giải thích từng dòng, tên hàm hoa mỹ, cấu trúc rườm rà hay UI tự chế sai Figma.
2. **CẤM dán bí mật vào prompt AI:** không gửi file `.env` thật, mật khẩu DB, JWT secret, API key thật hoặc dữ liệu cá nhân người dùng thật.
3. **CẤM để AI tự ý vượt phạm vi:** không tự cài thêm package npm/native mới, không tự sửa cấu hình gốc (`ios/`, `android/`, `babel.config.js`, `tsconfig.json`) hay chạm sang module ngoài yêu cầu nếu chưa được duyệt.
4. **CẤM để AI tự bịa API hoặc field JSON:** mọi endpoint và `errorCode` (`EMAIL_NOT_VERIFIED`, `FORBIDDEN_FREE_PLAN_LIMIT`, `ALREADY_CHECKED_IN_TODAY`, `INVALID_DELETE_CONFIRMATION`...) phải đối chiếu có thật trong `gift-match-back-end`.
5. **CẤM lẫn lộn quy tắc giữa Mobile và Backend:** khi AI sửa `gift-match-back-end`, bắt buộc tuân thủ `gift-match-back-end/CLAUDE.md` (cô lập `Database-per-Service`, dùng `ResilientHttpService`, `{ infer: true }`, tên test `it('should ...')`, không viết logic/DB trong `api-gateway`).

---

## 4. Cổng kiểm tra bắt buộc (Definition of Done)
Trước khi báo xong hoặc commit bất kỳ thay đổi nào trên `GiftMatchMobileApp`, bắt buộc chạy `npm run verify` đạt `0` lỗi (gồm đủ 4 bước):
1. `npm run typecheck` (`tsc --noEmit` — 0 lỗi TypeScript)
2. `npm run lint` (`eslint .` — 0 lỗi, 0 cảnh báo ESLint / inline-style)
3. `npm run check:rules` (`node scripts/verify-rules.js` — không còn import `../` trong `src/`, **0 comment** toàn bộ `.ts`/`.tsx`/`.js`, cấm `TextInput` trần trong `src/screens/` và mọi file trong `src/screens/` <= 750 dòng)
4. `npm test -- --watchAll=false` (100% Jest test PASS)
