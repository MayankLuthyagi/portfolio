'use client';

import { useState, useRef, FormEvent, ChangeEvent } from 'react';
import DropBar from "@/src/components/navigation/DropBar";

type ImageFormat = 'webp' | 'jpeg' | 'png' | 'avif' | 'jfif';
type ToastState = {
    show: boolean;
    message: string;
    type: 'success' | 'error';
};

export default function UploadPage() {
    const [selectedFormat, setSelectedFormat] = useState<ImageFormat>('webp');
    const [isUploading, setIsUploading] = useState(false);
    const [fileCount, setFileCount] = useState<number>(0);

    const [toast, setToast] = useState<ToastState>({ show: false, message: '', type: 'success' });
    const toastTimerRef = useRef<NodeJS.Timeout | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const showNotification = (message: string, type: 'success' | 'error') => {
        if (toastTimerRef.current) {
            clearTimeout(toastTimerRef.current);
        }

        setToast({ show: true, message, type });

        toastTimerRef.current = setTimeout(() => {
            setToast((prev) => ({ ...prev, show: false }));
        }, 5000);
    };

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setFileCount(e.target.files.length);
        } else {
            setFileCount(0);
        }
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const files = fileInputRef.current?.files;
        if (!files || files.length === 0) {
            showNotification('Please select files or a folder', 'error');
            return;
        }

        setIsUploading(true);

        try {
            const formData = new FormData();
            formData.append('format', selectedFormat);

            Array.from(files).forEach((file) => {
                formData.append('files[]', file);
            });

            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                let errorMessage = 'Upload failed';
                const contentType = response.headers.get('Content-Type') || '';
                try {
                    if (contentType.includes('application/json')) {
                        const error = await response.json();
                        errorMessage = error?.error || error?.message || JSON.stringify(error) || errorMessage;
                    } else {
                        const text = await response.text();
                        errorMessage = text || response.statusText || errorMessage;
                    }
                } catch (err) {
                    errorMessage = response.statusText || (err instanceof Error ? err.message : String(err)) || errorMessage;
                }

                showNotification(`Error: ${errorMessage}`, 'error');
                return;
            }

            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;

            const contentDisposition = response.headers.get('Content-Disposition');
            let filename = 'converted-images.zip';

            if (contentDisposition) {
                const match = contentDisposition.match(/filename="(.+)"/);
                if (match) {
                    filename = match[1];
                }
            }

            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            showNotification('Images converted and downloaded successfully', 'success');

            setFileCount(0);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }

        } catch (error) {
            console.error('Upload error:', error);
            showNotification(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0f0f10] text-white font-sans selection:bg-blue-500/30">

            {/* Fixed Nav */}
            <div className="fixed top-0 left-0 right-0 w-full z-[100] border-b border-white/10 backdrop-blur-md">
                <DropBar />
            </div>

            <div className="max-w-3xl mx-auto px-4 min-h-screen flex items-center justify-center pt-20 pb-10">

                {/* Card Container */}
                <div className="w-full bg-[#18181b] border border-[#27272a] shadow-2xl rounded-2xl p-6 flex flex-col min-h-[600px] relative">

                    <form onSubmit={handleSubmit} className="flex flex-col flex-grow h-full space-y-6">

                        {/* FILE DROPZONE */}
                        <div className="flex-grow flex flex-col">
                            <input
                                ref={fileInputRef}
                                type="file"
                                id="files"
                                multiple
                                accept="image/*"
                                // @ts-ignore
                                webkitdirectory=""
                                className="hidden"
                                disabled={isUploading}
                                onChange={handleFileChange}
                            />

                            <label
                                htmlFor="files"
                                className={`
                  flex-grow flex flex-col items-center justify-center
                  border-2 border-dashed rounded-xl cursor-pointer transition-all duration-300
                  group relative overflow-hidden
                  ${isUploading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#202023] hover:border-blue-500/50'}
                  ${fileCount > 0 ? 'border-blue-500 bg-[#1c1c2e]' : 'border-[#3f3f46] bg-[#0f0f12]'}
                `}
                            >
                                <div className="p-6 rounded-full bg-[#27272a] mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                                    {fileCount > 0 ? (
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
                                        </svg>
                                    ) : (
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                        </svg>
                                    )}
                                </div>

                                <div className="text-center space-y-2 z-10">
                                    <h3 className="text-xl font-medium text-gray-200">
                                        {fileCount > 0 ? `${fileCount} files selected` : "Choose files or drag & drop"}
                                    </h3>
                                    <p className="text-sm text-gray-500">
                                        Supported: JPG, PNG, WebP, AVIF
                                    </p>
                                </div>
                            </label>
                        </div>

                        {/* CONTROLS */}
                        <div className="grid grid-cols-2 gap-4 h-16">

                            {/* Left: Format Selection */}
                            <div className="relative h-full">
                                <select
                                    id="format"
                                    value={selectedFormat}
                                    onChange={(e) => setSelectedFormat(e.target.value as ImageFormat)}
                                    disabled={isUploading}
                                    className="w-full h-full appearance-none rounded-lg bg-[#27272a] border border-[#3f3f46] 
                           text-white px-4 pl-4 pr-10 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none
                           cursor-pointer hover:bg-[#313135] transition-colors text-center font-medium"
                                >
                                    <option value="webp">to WebP</option>
                                    <option value="jpeg">to JPEG</option>
                                    <option value="png">to PNG</option>
                                    <option value="avif">to AVIF</option>
                                    <option value="jfif">to JFIF</option>
                                </select>
                                <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-gray-400">
                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </div>
                            </div>

                            {/* Right: Convert Button */}
                            <button
                                type="submit"
                                disabled={isUploading || (!fileCount && !fileInputRef.current?.files?.length)}
                                className={`
                  h-full w-full rounded-lg font-semibold text-white shadow-lg
                  flex items-center justify-center gap-2
                  transition-all duration-200
                  ${isUploading
                                        ? 'bg-blue-600/50 cursor-wait'
                                        : 'bg-blue-600 hover:bg-blue-500 hover:shadow-blue-500/20 active:scale-[0.98]'
                                    }
                  disabled:bg-[#27272a] disabled:text-gray-500 disabled:cursor-not-allowed disabled:shadow-none
                `}
                            >
                                {isUploading ? (
                                    <>
                                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        <span>Processing...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Convert Now</span>
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                                        </svg>
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <div
                className={`fixed bottom-10 left-1/2 -translate-x-1/2 z-[200] transition-all duration-500 ease-in-out transform
          ${toast.show ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0 pointer-events-none'}
        `}
            >
                <div className={`
          flex items-center gap-3 px-6 py-4 rounded-full shadow-2xl backdrop-blur-md border
          ${toast.type === 'success'
                        ? 'bg-green-500/10 border-green-500/20 text-green-400'
                        : 'bg-red-500/10 border-red-500/20 text-red-400'
                    }
        `}>
                    {toast.type === 'success' ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    )}
                    <span className="font-medium whitespace-nowrap">{toast.message}</span>
                </div>
            </div>

        </div>
    );
}