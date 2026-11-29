/**
 * Nhận diện thiết bị Apple (iPhone / iPad kể cả iPad ở chế độ "trang web máy tính").
 * Safari trên iOS/iPadOS KHÔNG hỗ trợ Fullscreen API đúng cách cho trang web:
 * ép toàn màn hình sẽ bị thoát khi vuốt và hiện cảnh báo "nhập liệu ở chế độ toàn màn hình".
 * Cách đúng trên iOS là "Thêm vào Màn hình chính" (chạy như app, không còn thanh Safari).
 */
export function isIOSLike(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  if (/iPhone|iPad|iPod/i.test(ua)) return true;
  return /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1;
}

/** Đang chạy như app độc lập (đã Thêm vào Màn hình chính) hay chưa. */
export function isStandaloneDisplay(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = navigator as Navigator & {standalone?: boolean};
  if (nav.standalone) return true;
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches
  );
}
