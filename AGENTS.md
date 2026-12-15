# GiftMatchMobile Workspace Rules (`AGENTS.md`)

## Tech Stack
- **React Native:** `0.89.0` (TypeScript, New Architecture / Fabric enabled)
- **Icons / Vectors:** `react-native-svg` (`SvgXml` with local SVG assets in `src/assets/icons/`)
- **Safe Area:** `react-native-safe-area-context`
- **Fonts:** `Be Vietnam Pro` (`BeVietnamPro-Regular`, `BeVietnamPro-Medium`, `BeVietnamPro-SemiBold`) in `src/assets/fonts/`

## Design System & Styling Rules (v4.0 — Light Mode Only)
- **90 / 8 / 2 Color Rule:** 90% Canvas Cream (`#FCF9F2`) & Surface White (`#FFFFFF`), 8% Crisp Coral (`#EF6B5B`), 2% Warm Gold (`#F2B544`).
- **Always use theme tokens** from `src/theme` (`colors`, `typography`, `spacing`, `sizing`, `radius`, `shadows`, `baseStyles`) instead of hardcoded hex values or magic spacing numbers.
- **Typography:** Never use Bold (`700`) or ExtraBold (`800`); use `AppText` with `typography` variants (`400`, `500`, `600`). Use `tabularNums` for VNĐ prices.
- **UI Primitives:** Reuse `src/components` (`AppText`, `Button`, `Card`, `ScreenContainer`, `Input`, `TopAppBar`, `Chip`, `Badge`, `Avatar`, `Divider`, `BottomTabBar`) before creating custom raw views.

## Project Structure
- `src/theme/`: Color, typography, spacing, shadow tokens, and `baseStyles`.
- `src/components/`: Reusable UI primitives and `BottomTabBar`.
- `src/screens/`: Screen components (`HomeScreen`, `RecipientsScreen`, `EventsScreen`, `DiscoverScreen`, `GiGiModal`).
- `src/navigation/`: Navigation shell (`MainTabNavigator`).
- `src/assets/`: Local fonts (`fonts/`) and Figma SVG icons (`icons/`).

## Verification
- Before finishing any change, run:
  `npx tsc --noEmit && npm run lint && npm test -- --watchAll=false`
- If a native dependency or font asset is added, rebuild Android (`npx react-native run-android --no-packager`) or iOS (`cd ios && pod install`).
