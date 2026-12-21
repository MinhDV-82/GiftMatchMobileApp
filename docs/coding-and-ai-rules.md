# Sổ Tay Quy Tắc Code & Sử Dụng AI — GiftMatch Mobile

Tài liệu này là quy ước phát triển chính thức cho dự án **GiftMatchMobileApp** (kết nối **gift-match-back-end**) nhằm đảm bảo 3 mục tiêu cùng lúc:
1. Code gọn gàng, tự nhiên, dễ hiểu, dễ bảo trì (**chuẩn sinh viên thực dụng — không mùi AI**).
2. Vượt qua kiểm duyệt **Apple App Store & Google Play Store** ngay từ v1.
3. Sử dụng **AI / Subagent (`/ak:team`)** hiệu quả, an toàn, không sinh rác kỹ thuật.

---

## Phần 1 — Quy tắc khi viết Code (`DO` vs `DON'T`)

| Hạng mục | ĐƯỢC PHÉP / BẮT BUỘC (`DO`) | KHÔNG ĐƯỢC PHÉP (`DON'T`) |
|---|---|---|
| **Comment trong code** | Code rõ ràng bằng tên biến & luồng thẳng, không cần chú thích. | Tuyệt đối **KHÔNG** viết `//`, `/* */`, JSDoc `/** */`, `{/* */}` trong `.ts`, `.tsx`, `.js` của `GiftMatchMobileApp`. |
| **Đặt tên biến / hàm** | Ngắn gọn, đời thường: `list`, `data`, `item`, `val`, `res`, `err`, `kw`, `cat`, `idx`, `loading`, `getData`, `handleAdd`, `handleDel`. | Cấm tên mỹ miều kiểu AI/over-engineer: `orchestrate`, `initialize`, `sanitizedPayload`, `ManagementContainer`, `ComprehensiveProvider`. |
| **Tổ chức logic** | Viết thẳng `if/else`, `try/catch` rõ ràng dùng `parseApiErr`, chấp nhận lặp nhẹ tự nhiên giữa các màn hình. | Không tách 5–7 file/hook con chỉ cho một thao tác CRUD đơn giản; không viết `catch {}` rỗng nuốt lỗi `4xx`. |
| **Đường dẫn import** | Luôn dùng alias `@/` (`@/theme`, `@/components`, `@/services`, `@/types`, `@/utils`, `@/context`). Chỉ dùng `./` cho file cùng thư mục / barrel. | Không dùng đường dẫn tương đối leo ngược `../` hoặc `../../` trong `src/`. |
| **Design System & UI** | Dùng token 4 tầng trong `@/theme`, **bắt buộc map và tái sử dụng** `@/components` (`TopAppBar`, `SearchBar`, `Input`, `TextArea`, `Card`, `Chip`, `Badge`, `Button`, `TextLink`, `SelectionTile`, `ListRow`, `ProductCard`, `ScoreCard`, `CoinStreakCard`, `BottomSheet`, `SkeletonCard`, `SystemState`). Nếu component chung thiếu prop nhỏ thì thêm prop optional tương thích ngược. Giữ mỗi file `src/screens/` **<= 750 dòng**, dùng `StyleSheet.create`, font `Be Vietnam Pro` (`400/500/600`), `tabularNums`. | Cấm inline JSX style (`style={{ ... }}`), **cấm import `TextInput` trần trong `src/screens/`**, cấm tự viết tay lại card/chip/search/topbar trùng với `@/components`, cấm hardcode hex/số đo lẻ, cấm `fontWeight: '700'/'800'`, cấm tự bịa gradient/đổ bóng/animation cầu kỳ ngoài Figma. |
| **Bảo mật & Secrets** | Mọi API key, JWT secret, Google/Apple client secret chỉ nằm trên `gift-match-back-end`. JWT client lưu trong `react-native-keychain`. | Cấm hardcode bất kỳ API key, token, mật khẩu hay secret nào trong code Mobile; không log token ra `console.log`. |
| **Kiếm tiền v1 (Store)** | Tập trung toàn bộ tính năng miễn phí: GiGi AI, Kho quà + link sàn chính hãng, Người thân, Lịch Âm/Dương, Wishlist, Gift Coin điểm danh & vòng quay miễn phí. | Cấm đưa `VietQR`, `PayOS`, nâng cấp `VIP/PLUS/PRO` trả phí, `Voucher`, đổi thưởng tiền mặt hay `Withdrawal` vào app Mobile v1. |
| **TypeScript** | Kiểu dữ liệu rõ ràng từ `@/types` hoặc `unknown` kèm kiểm tra kiểu. | Cấm dùng `: any` hoặc `as any`. |

### Ví dụ nhanh: `SAI` (mùi AI / vi phạm) vs `ĐÚNG` (chuẩn dự án)

**SAI (vi phạm 0 comment, tên hoa mỹ, inline style, import `../../`):**
```tsx
// Helper to orchestrate fetching and sanitizing recipient catalog items
import { colors } from '../../theme';

export function RecipientManagementContainer() {
  const [sanitizedPayload, setSanitizedPayload] = useState<any[]>([]);
  return <View style={{ backgroundColor: '#FCF9F2', padding: 16 }} />;
}
```

**ĐÚNG (gọn, 0 comment, `@/` alias, dùng token & `StyleSheet`):**
```tsx
import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, ScreenContainer } from '@/components';
import { getRecipients } from '@/services';
import { colors, spacing } from '@/theme';
import type { Recipient } from '@/types';
import { parseApiErr } from '@/utils';

export function RecipientsListView() {
  const [list, setList] = useState<Recipient[]>([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    getRecipients()
      .then(res => setList(res))
      .catch(e => setErr(parseApiErr(e).message));
  }, []);

  return (
    <ScreenContainer scroll>
      <View style={styles.box}>
        <AppText variant="body">{err || `Có ${list.length} người thân`}</AppText>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.canvas,
    padding: spacing[16],
  },
});
```

---

## Phần 2 — Quy tắc khi sử dụng AI để phát triển Code (`DO` vs `DON'T`)

### ĐƯỢC PHÉP & NÊN LÀM (`DO`)
1. **Đưa đúng ngữ cảnh trước khi yêu cầu AI viết code:**
   - Trỏ rõ file quy tắc (`AGENTS.md`), link/node Figma cần bám (`0:1` cho Design System, `4:2` cho màn hình) và controller/DTO thật bên `gift-match-back-end`.
2. **Chia nhỏ nhiệm vụ & khóa phạm vi file (`File Ownership`):**
   - Mỗi yêu cầu làm trọn 1 luồng (ví dụ: Luồng 1 Onboarding + Luồng 3 Auth) hoặc 1 cụm tính năng độc lập.
   - Khi bật nhiều subagent (`/ak:team`), **mỗi subagent chỉ được phép sửa danh sách file riêng**, không chồng lấn; phải thống nhất trước kiểu dữ liệu (contract) giữa các nhánh.
3. **Dùng AI để tăng tốc những việc mang lại giá trị thật:**
   - Ghép màn hình từ bộ Atomic Components sẵn có.
   - Nối service khớp đúng DTO và mã lỗi (`errorCode`) từ backend.
   - Viết unit test Jest phủ các nhánh thành công & lỗi nghiệp vụ `4xx`.
   - Kiểm tra tự động yêu cầu duyệt App Store / Google Play.
4. **Bắt buộc kiểm chứng độc lập sau mỗi lượt AI làm:**
   - Không bao giờ chấp nhận kết quả chỉ dựa trên lời AI báo "đã pass". Luôn chạy lại lệnh kiểm tra thật (`tsc`, `eslint`, `jest`, quét AST 0 comment).
5. **Đọc hiểu toàn bộ code trước khi giữ lại:**
   - Mọi hàm AI sinh ra phải ngắn gọn đến mức bạn đọc lướt 1–2 phút là hiểu rõ luồng chạy, sửa tay được ngay và tự tin giải thích khi bảo vệ hoặc review.

### KHÔNG ĐƯỢC PHÉP (`DON'T` / `MUST NOT`)
1. **Cấm để sót "mùi AI" trong codebase:**
   - Không duyệt code còn comment dài dòng, tên biến tiếng Anh học thuật, kiến trúc over-engineer hoặc UI tự chế khác Figma.
2. **Cấm gửi dữ liệu nhạy cảm cho AI:**
   - Tuyệt đối không dán `.env` thật, mật khẩu PostgreSQL, JWT secret, khóa riêng Apple/Google OAuth, hay thông tin cá nhân người dùng thật vào khung chat.
3. **Cấm để AI tự ý mở rộng phạm vi:**
   - Không để AI tự cài thêm thư viện npm/native mới, tự sửa `android/`, `ios/`, `tsconfig.json`, `babel.config.js` hoặc sửa file của module khác nếu bạn chưa yêu cầu/xác nhận.
4. **Cấm để AI đoán mò API Backend:**
   - Nếu backend chưa có endpoint (như trước đây thiếu Apple login, xóa tài khoản vĩnh viễn, reports/blocks), phải kiểm tra controller thật trước rồi mới bổ sung bài bản theo `gift-match-back-end/CLAUDE.md`.
5. **Cấm dùng quy tắc Mobile áp sang Backend (và ngược lại):**
   - `GiftMatchMobileApp`: 0 comment, tên biến ngắn gọn thực dụng, không có VIP/PayOS/VietQR/Voucher/Withdrawal.
   - `gift-match-back-end`: tuân thủ `gift-match-back-end/CLAUDE.md` (cô lập `Database-per-Service`, `ResilientHttpService`, `{ infer: true }`, tên test `it('should ...')`, `api-gateway` không chứa logic/DB).

### Mẫu Prompt chuẩn khi giao việc cho AI dựng màn hình mới
```text
Dựng [Tên Luồng / Màn hình] trong GiftMatchMobileApp dựa đúng theo Figma node [node-id] và API thật trong gift-match-back-end.
Phạm vi file được sửa: [liệt kê đường dẫn cụ thể].
Bắt buộc tuân thủ GiftMatchMobileApp/AGENTS.md:
- 0 comment trong code, tên biến ngắn gọn bình dân, không inline style.
- Chỉ dùng token @/theme, bắt buộc tái sử dụng component @/components (map trước từng khối Figma, cấm TextInput trần trong src/screens/, giữ mỗi file screen <= 750 dòng), service @/services và alias @/.
- Không cài thêm thư viện ngoài khi chưa hỏi, không có luồng VIP/PayOS/VietQR/Voucher/Withdrawal.
- Xong chạy kiểm tra: npx tsc --noEmit, npm run lint, npm test -- --watchAll=false và quét AST 0 comment.
```

---

## Phần 3 — Checklist Tuân Thủ Apple App Store & Google Play (Kiểm tra theo từng Luồng)
- **Không ép đăng nhập đầu luồng:** khách (`isGuest`) xem được Kho quà, Tiện ích và Wishlist công khai (`LUỒNG 1, 2, 5, 6, 9`).
- **Đăng nhập công bằng:** màn Login/Register luôn có **Sign in with Apple** ngang hàng **Google** và link Chính sách bảo mật + EULA (`LUỒNG 3`).
- **Minh bạch AI (Apple 5.1.2(i)):** lần đầu dùng GiGi AI phải hiện `S4_02_GiGi_AI_Consent_Modal` và lưu `hasAcceptedAiConsent` (`LUỒNG 2, 8, 12`).
- **An toàn UGC & AI:** câu trả lời GiGi AI có nút **Báo cáo**; màn Wishlist công khai có nút **Báo cáo** và **Chặn người dùng**; Hồ sơ có mục **Người dùng đã chặn** để bỏ chặn (`LUỒNG 2, 8, 9, 12`).
- **Xóa tài khoản vĩnh viễn:** có trong Hồ sơ → Cài đặt tài khoản, xác nhận mật khẩu (hoặc `XOA` với Apple/Google), gọi `DELETE /api/v1/auth/account`, xóa sạch token và đưa về chế độ Khách (`LUỒNG 11, 12`).
- **Quyền tối thiểu:** chỉ hỏi quyền Thông báo khi người dùng bấm bật nhắc lịch; không xin GPS, Micro hay Danh bạ (`LUỒNG 12`).

---

## Phần 4 — Lệnh Kiểm Tra Bắt Buộc Trước Khi Commit (Windows PowerShell 5.1)

### Kiểm tra Mobile (`GiftMatchMobileApp`)
```powershell
Set-Location d:\Workspace\gift-match\GiftMatchMobileApp
npx tsc --noEmit; npm run lint; npm test -- --watchAll=false
```
Kiểm tra không còn import `../` trong `src/`:
```powershell
Get-ChildItem -Path src -Recurse -Include *.ts,*.tsx | Select-String -Pattern "from '\.\./"
```

### Kiểm tra Backend (`gift-match-back-end`, khi có sửa API)
```powershell
Set-Location d:\Workspace\gift-match\gift-match-back-end
npm run lint -- --fix; npm run build:gateway; npm run build:user; npx jest apps/user-service apps/api-gateway
```
