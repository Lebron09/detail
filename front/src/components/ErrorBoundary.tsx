'use client';

import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import Link from 'next/link';
import React, { Component, type ReactNode } from 'react';

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
        console.error('ErrorBoundary caught an error:', error, errorInfo);
    }

    handleRetry = () => {
        this.setState({ hasError: false, error: null });
    };

    render() {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }

            return (
                <div className="min-h-[50vh] flex items-center justify-center p-8">
                    <div className="text-center max-w-md">
                        <div className="w-20 h-20 rounded-full bg-error/10 flex items-center justify-center mx-auto mb-6">
                            <AlertTriangle size={40} className="text-error" />
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-3">Что-то пошло не так</h2>
                        <p className="text-gray-500 mb-6">
                            Произошла непредвиденная ошибка. Попробуйте обновить страницу или вернуться на главную.
                        </p>

                        {process.env.NODE_ENV === 'development' && this.state.error ? <details className="text-left mb-6 p-4 bg-[#1a1a1a] rounded-xl text-sm">
                                <summary className="cursor-pointer font-medium">Техническая информация</summary>
                                <pre className="mt-2 overflow-auto text-xs text-error">{this.state.error.message}</pre>
                                <pre className="mt-2 overflow-auto text-xs text-gray-600">{this.state.error.stack}</pre>
                            </details> : null}

                        <div className="flex gap-3 justify-center">
                            <button
                                onClick={this.handleRetry}
                                className="h-12 px-6 bg-primary text-white rounded-xl font-semibold inline-flex items-center gap-2 transition-all duration-200 hover:bg-primary-hover"
                            >
                                <RefreshCw size={18} />
                                Попробовать снова
                            </button>
                            <Link
                                href="/"
                                className="h-12 px-6 bg-[#1a1a1a] text-gray-300 rounded-xl font-semibold inline-flex items-center gap-2 transition-all duration-200 hover:bg-zinc-700"
                            >
                                <Home size={18} />
                                На главную
                            </Link>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export function withErrorBoundary<P extends object>(
    WrappedComponent: React.ComponentType<P>,
    fallback?: ReactNode
) {
    const WithErrorBoundary = (props: P) => (
        <ErrorBoundary fallback={fallback}>
            <WrappedComponent {...props} />
        </ErrorBoundary>
    );

    WithErrorBoundary.displayName = `WithErrorBoundary(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`;

    return WithErrorBoundary;
}
