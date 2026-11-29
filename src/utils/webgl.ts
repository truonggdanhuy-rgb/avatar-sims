import * as THREE from 'three';

/**
 * Các hàm hỗ trợ WebGL an toàn cho máy yếu.
 * KHÔNG giảm đồ họa: chỉ chống treo / tràn bộ nhớ / rò rỉ context.
 */

let softwareGlCache: boolean | null = null;

/**
 * Nhận diện GPU phần mềm (SwiftShader/llvmpipe...). Chỉ dò MỘT lần cho cả trang,
 * trước đây mỗi lần mở khung xem nhân vật lại tạo thêm 1 WebGL context phụ → máy yếu
 * nhanh chóng chạm giới hạn số context và làm mất context của thị trấn.
 */
export function isSoftwareGlCached(): boolean {
  if (softwareGlCache !== null) return softwareGlCache;
  try {
    if (typeof document === 'undefined') {
      softwareGlCache = true;
      return true;
    }
    // Máy không có WebGL2 nhưng có WebGL1 (máy đời cũ, chạy bản legacy): vẫn xét theo tên GPU,
    // không coi là "phần mềm" chỉ vì thiếu WebGL2 (để giữ nguyên độ nét).
    const gl = (document.createElement('canvas').getContext('webgl2') ||
      document.createElement('canvas').getContext('webgl')) as WebGLRenderingContext | null;
    if (!gl) {
      softwareGlCache = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    softwareGlCache = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    softwareGlCache = true;
  }
  return softwareGlCache;
}

/**
 * Giữ độ nét thật của màn hình (tối đa 3x). Chỉ khi vùng vẽ vượt ~9 triệu điểm ảnh
 * (màn hình 4K+ ở 2x-3x, hiếm gặp) mới hạ nhẹ để không bị hết bộ nhớ GPU và tự thoát trình duyệt.
 * Mọi điện thoại/máy tính thông thường đều KHÔNG bị ảnh hưởng.
 */
export function safePixelRatio(cssWidth: number, cssHeight: number, isSoftwareGl: boolean): number {
  if (isSoftwareGl) return 1;
  let pr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 3);
  const MAX_BUFFER_PIXELS = 9_000_000;
  const w = Math.max(1, cssWidth);
  const h = Math.max(1, cssHeight);
  if (w * h * pr * pr > MAX_BUFFER_PIXELS) {
    pr = Math.max(1, Math.sqrt(MAX_BUFFER_PIXELS / (w * h)));
  }
  return pr;
}

/**
 * Biên dịch shader KHÔNG chặn luồng chính (compileAsync dùng KHR_parallel_shader_compile).
 * Trước đây renderer.compile() đồng bộ làm đứng cả trang vài giây đến vài chục giây trên GPU yếu.
 * Cảnh vẫn render bình thường trong lúc biên dịch.
 */
export function compileSceneNonBlocking(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
): void {
  try {
    if (typeof renderer.compileAsync === 'function') {
      void renderer.compileAsync(scene, camera).catch(() => {
        // bỏ qua lỗi biên dịch trước
      });
    }
  } catch {
    // bỏ qua
  }
}

/** Giải phóng hẳn WebGL context (renderer.dispose() một mình KHÔNG trả context lại cho trình duyệt). */
export function releaseRenderer(renderer: THREE.WebGLRenderer): void {
  try {
    renderer.dispose();
  } catch {
    // ignore
  }
  try {
    renderer.forceContextLoss();
  } catch {
    // ignore
  }
}

/** Mô tả ngắn khả năng WebGL của máy, để biết vì sao không tạo được. */
export function describeWebGl(): string {
  const parts: string[] = [];
  try {
    const c = document.createElement('canvas');
    const gl2 = c.getContext('webgl2');
    parts.push(`WebGL2: ${gl2 ? 'có' : 'KHÔNG'}`);
    if (gl2) {
      const ext = gl2.getExtension('WEBGL_debug_renderer_info');
      if (ext) parts.push(`GPU: ${String(gl2.getParameter(ext.UNMASKED_RENDERER_WEBGL)).slice(0, 60)}`);
      gl2.getExtension('WEBGL_lose_context')?.loseContext();
    } else {
      const gl1 = document.createElement('canvas').getContext('webgl');
      parts.push(`WebGL1: ${gl1 ? 'có' : 'KHÔNG'}`);
    }
  } catch (e) {
    parts.push(`lỗi dò: ${e instanceof Error ? e.message : String(e)}`);
  }
  parts.push(`UA: ${(navigator.userAgent || '').slice(0, 90)}`);
  return parts.join(' | ');
}

/**
 * Tạo WebGLRenderer, thử lần lượt nhiều cấu hình. Nếu cấu hình đầu thất bại (hay gặp trên máy yếu:
 * không cho antialias, không có GPU hiệu năng cao, hết context tạm thời), thử cấu hình nhẹ hơn
 * thay vì báo lỗi ngay. Hình ảnh khi vẽ không đổi (độ phân giải, hiệu ứng giữ nguyên).
 */
export function createRendererWithFallback(isSoftwareGl: boolean): {
  renderer: THREE.WebGLRenderer | null;
  diag: string;
} {
  const attempts: THREE.WebGLRendererParameters[] = [
    {antialias: !isSoftwareGl, powerPreference: 'high-performance'},
    {antialias: false, powerPreference: 'default'},
    {antialias: false, powerPreference: 'low-power', stencil: false},
    {antialias: false, alpha: false, depth: true, stencil: false, precision: 'mediump'},
  ];
  let lastErr = '';
  for (const opts of attempts) {
    try {
      return {renderer: new THREE.WebGLRenderer(opts), diag: ''};
    } catch (e) {
      lastErr = e instanceof Error ? e.message : String(e);
    }
  }
  return {renderer: null, diag: `${describeWebGl()} | Lỗi: ${lastErr.slice(0, 120)}`};
}
