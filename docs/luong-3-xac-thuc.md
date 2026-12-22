# Luồng 3 · Xác thực tài khoản GiftMatch

[Thiết kế 8 trạng thái trên Figma](https://www.figma.com/design/gOIoxxhxVmSNK6EAI8aOkG/Giftmatch-App?node-id=159-762&m=dev) được triển khai thành 6 màn React Navigation. Cả ba trạng thái OTP dùng cùng một màn để giữ email, thời gian chờ và món quà đã chọn.

## 1. Đọc phần giao diện trước

Mở [AuthParts.tsx](../src/screens/auth/AuthParts.tsx). `AuthLayout` dùng [FormScreenTemplate](../src/components/templates/ScreenContainer.tsx) với `variant="auth"` để hiển thị `TopAppBar`, nội dung và chân trang trong cùng vùng cuộn. Khi còn chỗ, chân trang nằm sát dưới. Hình quà và thư lấy từ [các lớp Figma](../src/assets/images/auth/).

- [Input](../src/components/molecules/Inputs.tsx) nhận `preset="email"`, `preset="current-password"` hoặc `preset="new-password"` để chọn bàn phím và gợi ý tự điền. Mỗi ô mật khẩu có `IconButton` riêng để ẩn hoặc hiện nội dung.
- `NewPasswordFields` dùng chung cho đăng ký và đặt lại mật khẩu. Ba `Badge` hiển thị kết quả từ `checkPwRules`, cùng hàm dùng khi gửi biểu mẫu.
- `SocialAuthButton` có sẵn biểu tượng Google và nối trực tiếp `signInWithGoogle` qua `@react-native-google-signin/google-signin` để gửi `idToken` lên `POST /auth/google/login`.

| Bước | Tệp trong src/screens/auth | Cách triển khai |
| --- | --- | --- |
| 08 | [LoginScreen.tsx](../src/screens/auth/LoginScreen.tsx) | Dùng Input cho cả email và mật khẩu, Checkbox để ghi nhớ phiên và Button để gọi handleLogin. |
| 09 | [RegisterScreen.tsx](../src/screens/auth/RegisterScreen.tsx) | Kiểm tra họ tên, email, mật khẩu, xác nhận và đồng ý điều khoản trước khi gọi registerEmail. |
| 10 | [OtpVerifyScreen.tsx](../src/screens/auth/OtpVerifyScreen.tsx) | OtpInput nhận chuỗi 6 chữ số, kể cả khi dán. Nút gửi lại phụ thuộc thời điểm gửi gần nhất. |
| 10B | Cùng màn OTP | Lỗi làm đổi màu các ô. “Thử lại” xóa mã sai và mở bàn phím để tránh tốn thêm một lượt. |
| 11 | Cùng màn OTP | ConfirmModal dùng header và singleAction. Sau khi có phiên đăng nhập, nút chính mở món quà hoặc Trang chủ. |
| 08B | [ForgotPasswordScreen.tsx](../src/screens/auth/ForgotPasswordScreen.tsx) | Gửi email, hiện thông báo và đếm ngược. |
| 08C | [ResetPasswordScreen.tsx](../src/screens/auth/ResetPasswordScreen.tsx) | Dùng lại NewPasswordFields. Gửi hash và mật khẩu mới. |
| 08D | [ResetExpiredScreen.tsx](../src/screens/auth/ResetExpiredScreen.tsx) | Quay lại đăng nhập hoặc yêu cầu email mới qua 08B. |

## 2. Theo dấu một lần đăng ký

1. Trong `handleRegister`, chuẩn hóa email, họ tên và mã giới thiệu. Mật khẩu giữ nguyên. Trường xác nhận và ô đồng ý chỉ dùng trên giao diện. Mã trống được bỏ khỏi request. Backend nhận `referralCode` dài 4–32 ký tự, gồm A–Z, 0–9, dấu gạch ngang hoặc gạch dưới. Kiểm tra định dạng chưa xác nhận mã tồn tại hoặc sẽ được cộng Xu.
2. [authApi.ts](../src/services/authApi.ts) gọi `POST /auth/email/register`. Phản hồi chứa email. Chuyển sang OTP với email, thời điểm gửi và `productId` nếu có. Khi đăng nhập gặp `EMAIL_NOT_VERIFIED`, người dùng cũng vào màn này và có thể yêu cầu gửi lại mã.
3. Backend kiểm tra hiệu lực 5 phút, giới hạn 5 lần gửi trong 15 phút và khóa 15 phút khi nhập sai đến ngưỡng. Bộ đếm trong [authFlow.ts](../src/screens/auth/authFlow.ts) dùng mốc thời gian tuyệt đối. Khi có `retryAfterSeconds`, dùng thời gian server trả về. Nếu API chỉ trả `details.otp`, hiện thông báo từ backend.
4. `POST /auth/email/verify-otp` trả HTTP 204. App dùng thông tin tạm trong `pendingLogin` của [AuthContext](../src/context/AuthContext.tsx) để gọi `POST /auth/email/login`. Thông tin này được xóa khi rời màn OTP hoặc khi bắt đầu đăng nhập lại. Không đưa mật khẩu vào route, Redux, AsyncStorage hay log. Nếu mất thông tin tạm, quay về đăng nhập.
5. `setSession` lưu token vào Keychain khi chọn ghi nhớ. Nếu bỏ chọn, token chỉ tồn tại trong bộ nhớ của tiến trình, kể cả khi làm mới. Đăng ký mới mặc định ghi nhớ phiên.

## 3. Điều hướng từ màn khác

Khi khách chọn một món quà, truyền đúng ID của món đó vào màn đăng nhập. Đường dẫn này đã được hỗ trợ ở Login, Register và OtpVerify. Màn gọi cần cung cấp ID.

```tsx
navigation.navigate('Login', { productId: item.productId });
```

Khi mở app, Splash chờ AuthProvider đọc phiên đã lưu. Nếu có token, app gọi `GET /auth/me`. Khi nhận HTTP 401, app thử làm mới phiên qua `POST /auth/refresh` rồi gọi lại `GET /auth/me` nếu thành công. Chỉ tài khoản đã xác thực mới vào thẳng Trang chủ. Các trường hợp còn lại mở màn Đăng nhập, kể cả lần đầu mở app hoặc đã xem onboarding.

Khi người dùng gửi biểu mẫu, app gọi `POST /auth/email/login`. Sau khi lưu phiên, `openAfterLogin` thay lịch sử xác thực bằng Trang chủ, sau đó mở ProductDetail nếu có ID. Người dùng bấm Quay lại sẽ không trở về ô nhập OTP.

## 4. Thử khôi phục mật khẩu

[RootNavigator](../src/navigation/RootNavigator.tsx) nhận cả `reset-password` và `password-change`. Mailer mặc định gửi đường dẫn thứ hai với `hash` và `expires` tính bằng mili giây. Email là tham số tùy chọn. App kiểm tra thời hạn ở máy, còn backend quyết định hash có hợp lệ và đã dùng chưa. Đặt lại thành công sẽ thu hồi phiên cũ trên backend.

Có thể mở thử màn hết hạn trên Android bằng link mẫu sau. Lệnh này chỉ mở giao diện.

```powershell
adb shell am start -a android.intent.action.VIEW -d "giftmatch://password-change?hash=demo\&expires=1" com.giftmatchmobile
```

Để thử thành công cần liên kết do backend môi trường thử nghiệm cấp. Không đưa mã thật vào lịch sử lệnh. App đã khai báo scheme `giftmatch://`. Việc tự mở liên kết HTTPS từ hộp thư còn phụ thuộc cấu hình App Links và Universal Links hoặc chuyển tiếp từ web.

## 5. Kiểm tra trước khi tích hợp

Chạy `npm test -- --runInBand __tests__/AuthFlow.test.tsx` để xem các tình huống dùng phản hồi API giả lập. Sau đó chạy `npm run verify` cho toàn dự án.

Hai biểu mẫu hỗ trợ cả Google (`POST /auth/google/login` dùng `GOOGLE_WEB_CLIENT_ID`) và email. Trên Android cần khớp SHA-1 keystore và `applicationId` (`com.giftmatchmobile`) trên Google Cloud Console; trên iOS cần bổ sung `iosClientId` và URL scheme `REVERSED_CLIENT_ID` trong `Info.plist`. Các liên kết pháp lý mở route PrivacyTerms hiện có, nội dung chính sách thuộc màn riêng.
