import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    let message = error.message || 'অপ্রত্যাশিত ত্রুটি ঘটেছে।';
    try {
      const parsed = JSON.parse(message);
      if (parsed && typeof parsed.error === 'string') {
        message = parsed.error;
      }
    } catch {
      // Keep original message
    }
    return { hasError: true, errorMessage: message };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('ErrorBoundary caught error:', error, errorInfo);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#050914] text-[#EDF1FA] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#0B1224] border border-[#1B2748] rounded-xl p-8 space-y-5">
            <div className="flex items-center gap-3 text-[#E5C158]">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h2 className="text-xl font-semibold">একটি সমস্যা দেখা দিয়েছে</h2>
            </div>
            <p className="text-sm text-[#9FB0D0] leading-relaxed">
              অ্যাপ্লিকেশনটি রেন্ডার করার সময় একটি ত্রুটি ঘটেছে। অনুগ্রহ করে পৃষ্ঠাটি রিলোড করুন অথবা আবার চেষ্টা করুন।
            </p>
            <p className="text-xs font-mono text-[#FCA5A5] bg-[#070C1B] border border-[#7F1D1D]/50 rounded-lg p-3 break-words">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, errorMessage: '' })}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D4AF37] text-[#050914] font-semibold text-sm hover:bg-[#E5C158] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              পুনরায় চেষ্টা করুন
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
