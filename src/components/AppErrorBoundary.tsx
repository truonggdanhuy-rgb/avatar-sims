import React from 'react';

interface State {
  error: Error | null;
}

/**
 * Lớp chặn lỗi toàn game: nếu có lỗi bất ngờ (thường gặp ở máy yếu: thiếu bộ nhớ, WebGL lỗi...),
 * thay vì treo trắng/đứng mãi ở màn hình chờ, người chơi thấy thông báo và nút thử lại.
 * Dữ liệu tài khoản/nhân vật KHÔNG bị xóa.
 */
export class AppErrorBoundary extends React.Component<{children: React.ReactNode}, State> {
  state: State = {error: null};

  static getDerivedStateFromError(error: Error): State {
    return {error};
  }

  componentDidCatch(error: Error) {
    try {
      console.error('[Thị Trấn Mây] Lỗi không mong muốn:', error);
    } catch {
      // ignore
    }
  }

  private handleRetry = () => {
    this.setState({error: null});
  };

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-4 bg-[#BFE6F7] px-6 text-center text-[#0B3B60]">
        <h2 className="text-xl font-extrabold">Game gặp sự cố nhỏ</h2>
        <p className="max-w-sm text-sm font-semibold leading-relaxed">
          Có thể máy đang thiếu bộ nhớ. Dữ liệu của bạn vẫn an toàn. Hãy thử lại, nếu vẫn chưa được
          hãy đóng bớt ứng dụng khác rồi tải lại game.
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={this.handleRetry}
            className="rounded-2xl bg-white px-5 py-2.5 text-sm font-bold text-[#0B3B60] shadow-md active:scale-95"
          >
            Thử lại
          </button>
          <button
            type="button"
            onClick={this.handleReload}
            className="rounded-2xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-white shadow-md active:scale-95"
          >
            Tải lại game
          </button>
        </div>
      </div>
    );
  }
}
