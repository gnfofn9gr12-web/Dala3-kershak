import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const raw = error instanceof Error ? error.message : String(error);
    let friendly = 'حدث خطأ غير متوقع أثناء تحميل البيانات.';
    if (raw.includes('Quota exceeded')) {
      friendly = 'تم الوصول للحد اليومي لقاعدة البيانات، يرجى المحاولة لاحقاً.';
    } else if (raw.includes('Missing or insufficient permissions')) {
      friendly = 'لا تملك صلاحية تنفيذ هذا الإجراء حالياً.';
    }
    return { hasError: true, message: friendly };
  }

  componentDidCatch(error: unknown) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="wood-bg min-h-screen flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full rounded-3xl bg-[#FFF2D9] text-[#21120D] p-8 shadow-2xl border-2 border-[#FFC928] text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#C91D16] text-white flex items-center justify-center">
              <AlertTriangle className="w-7 h-7" aria-hidden="true" />
            </div>
            <h1 className="font-display font-black text-2xl text-[#21120D]">
              عذراً، حدث خطأ مؤقت
            </h1>
            <p className="text-sm text-[#32130D]/80 leading-relaxed">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#FFC928] hover:bg-[#F5BA14] text-[#21120D] font-display font-black text-sm cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>إعادة تحميل الصفحة</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
