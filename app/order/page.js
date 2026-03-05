'use client';
import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';

const STATUS = {
    IDLE: 'idle',
    RECORDING: 'recording',
    PROCESSING: 'processing',
    RESULT: 'result',
    CONFIRMED: 'confirmed',
};

export default function OrderPage() {
    const [status, setStatus] = useState(STATUS.IDLE);
    const [transcript, setTranscript] = useState('');
    const [orderItems, setOrderItems] = useState([]);
    const [error, setError] = useState('');
    const [toast, setToast] = useState('');
    const [recordingSeconds, setRecordingSeconds] = useState(0);
    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);
    const timerRef = useRef(null);

    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(''), 4000);
    };

    // Cleanup timer on unmount
    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, []);

    const startRecording = async () => {
        if (status !== STATUS.IDLE) return;
        setError('');
        setRecordingSeconds(0);

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            // Pick a supported MIME type
            const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
                ? 'audio/webm;codecs=opus'
                : MediaRecorder.isTypeSupported('audio/webm')
                    ? 'audio/webm'
                    : MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')
                        ? 'audio/ogg;codecs=opus'
                        : '';

            const options = mimeType ? { mimeType } : {};
            const mediaRecorder = new MediaRecorder(stream, options);
            mediaRecorderRef.current = mediaRecorder;
            chunksRef.current = [];

            mediaRecorder.ondataavailable = (e) => {
                if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
            };

            mediaRecorder.onstop = async () => {
                stream.getTracks().forEach((t) => t.stop());
                clearInterval(timerRef.current);
                setStatus(STATUS.PROCESSING);
                await processAudio(mimeType || 'audio/webm');
            };

            // Collect data every 250ms so we always get chunks
            mediaRecorder.start(250);
            setStatus(STATUS.RECORDING);

            // Timer counter
            timerRef.current = setInterval(() => {
                setRecordingSeconds((s) => s + 1);
            }, 1000);
        } catch (err) {
            setError('Microphone access denied. Please allow microphone access and try again.');
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
        }
    };

    const processAudio = async (mimeType) => {
        try {
            const audioBlob = new Blob(chunksRef.current, { type: mimeType || 'audio/webm' });
            console.log('Sending audio blob:', audioBlob.size, 'bytes, type:', audioBlob.type);

            if (audioBlob.size < 500) {
                setError('Recording was too short. Please hold the button and speak for at least 2 seconds.');
                setStatus(STATUS.IDLE);
                return;
            }

            const formData = new FormData();
            formData.append('audio', audioBlob, 'recording.webm');

            const res = await fetch('/api/process-audio', {
                method: 'POST',
                body: formData,
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || 'Failed to process audio');
                setStatus(STATUS.IDLE);
                return;
            }

            setTranscript(data.transcript);
            setOrderItems(data.order?.items || []);
            setStatus(STATUS.RESULT);
        } catch (err) {
            setError('Network error. Please try again.');
            setStatus(STATUS.IDLE);
        }
    };

    const confirmOrder = async () => {
        if (orderItems.length === 0) return;

        const totalAmount = orderItems.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );

        const res = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ items: orderItems, totalAmount }),
        });

        if (res.ok) {
            setStatus(STATUS.CONFIRMED);
            showToast('🎉 Order Placed Successfully!');
        } else {
            setError('Failed to place order. Try again.');
        }
    };

    const resetOrder = () => {
        if (timerRef.current) clearInterval(timerRef.current);
        setStatus(STATUS.IDLE);
        setTranscript('');
        setOrderItems([]);
        setError('');
        setRecordingSeconds(0);
    };

    const handleMicClick = () => {
        if (status === STATUS.IDLE) {
            startRecording();
        } else if (status === STATUS.RECORDING) {
            stopRecording();
        }
    };

    const totalAmount = orderItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    return (
        <main className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-orange-950 flex flex-col items-center justify-start px-4 py-12">
            {toast && (
                <div className="fixed top-6 right-6 z-50 bg-green-500 text-white px-5 py-3 rounded-xl shadow-xl text-sm font-bold">
                    {toast}
                </div>
            )}

            {/* Header */}
            <div className="w-full max-w-lg mb-10 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-black text-white">
                        Voice<span className="text-orange-400">Eats</span>
                    </h1>
                    <p className="text-gray-500 text-xs">AI-Powered Ordering</p>
                </div>
                <Link href="/" className="text-gray-500 hover:text-white text-sm transition-colors">
                    ← Home
                </Link>
            </div>

            <div className="w-full max-w-lg space-y-6">
                {/* Mic Section */}
                {(status === STATUS.IDLE || status === STATUS.RECORDING || status === STATUS.PROCESSING) && (
                    <div className="bg-white/5 backdrop-blur border border-white/10 rounded-3xl p-8 text-center">
                        <h2 className="text-xl font-bold text-white mb-2">
                            {status === STATUS.IDLE && 'Tap to Start'}
                            {status === STATUS.RECORDING && `Recording... ${recordingSeconds}s`}
                            {status === STATUS.PROCESSING && 'Processing your order...'}
                        </h2>
                        <p className="text-gray-400 text-sm mb-8">
                            {status === STATUS.IDLE && 'Tap the mic, speak your order, then tap again to stop.'}
                            {status === STATUS.RECORDING && 'Speak clearly, then tap the mic again to stop.'}
                            {status === STATUS.PROCESSING && 'Transcribing and analyzing your order with AI...'}
                        </p>

                        {/* Big Mic Button */}
                        <div className="flex justify-center mb-6">
                            <button
                                id="mic-btn"
                                onClick={handleMicClick}
                                disabled={status === STATUS.PROCESSING}
                                className={`relative w-36 h-36 rounded-full flex items-center justify-center text-5xl transition-all duration-200 shadow-2xl select-none
                  ${status === STATUS.IDLE
                                        ? 'bg-orange-500 hover:bg-orange-400 hover:scale-105 shadow-orange-500/40 active:scale-95'
                                        : ''}
                  ${status === STATUS.RECORDING
                                        ? 'bg-red-500 shadow-red-500/40 scale-110'
                                        : ''}
                  ${status === STATUS.PROCESSING
                                        ? 'bg-gray-700 cursor-not-allowed opacity-60'
                                        : ''}
                `}
                            >
                                {status === STATUS.RECORDING && (
                                    <>
                                        <span className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-25" />
                                        <span className="absolute inset-[-12px] rounded-full border-2 border-red-400/40 animate-pulse" />
                                    </>
                                )}
                                <span className="relative z-10">
                                    {status === STATUS.PROCESSING ? '⏳' : status === STATUS.RECORDING ? '⏹️' : '🎤'}
                                </span>
                            </button>
                        </div>

                        <p className="text-xs text-gray-600 mt-2">
                            {status === STATUS.IDLE && '👆 Tap once to start · Tap again to stop'}
                            {status === STATUS.RECORDING && '🔴 Recording — tap to stop when done'}
                        </p>

                        {/* Recording duration warning */}
                        {status === STATUS.RECORDING && recordingSeconds > 0 && (
                            <div className="mt-4 flex justify-center gap-1.5">
                                {[...Array(Math.min(recordingSeconds, 10))].map((_, i) => (
                                    <div
                                        key={i}
                                        className="w-1.5 bg-red-400 rounded-full animate-pulse"
                                        style={{ height: `${8 + Math.random() * 16}px` }}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-2xl px-5 py-4">
                        ⚠️ {error}
                        <button
                            onClick={resetOrder}
                            className="ml-3 text-red-300 underline hover:text-red-200"
                        >
                            Try again
                        </button>
                    </div>
                )}

                {/* Order Result */}
                {(status === STATUS.RESULT || status === STATUS.CONFIRMED) && (
                    <div className="bg-white/5 backdrop-blur border border-white/10 rounded-3xl p-6 space-y-5">
                        {transcript && (
                            <div className="bg-black/20 rounded-2xl p-4">
                                <p className="text-xs text-gray-500 mb-1">📝 You said:</p>
                                <p className="text-gray-300 text-sm italic">"{transcript}"</p>
                            </div>
                        )}

                        <div>
                            <h3 className="text-white font-bold mb-3">
                                {status === STATUS.CONFIRMED ? '✅ Order Confirmed!' : '🛒 Your Order'}
                            </h3>
                            {orderItems.length === 0 ? (
                                <p className="text-gray-500 text-sm">
                                    Could not detect any menu items. Please try again.
                                </p>
                            ) : (
                                <div className="space-y-2">
                                    {orderItems.map((item, i) => (
                                        <div
                                            key={i}
                                            className="flex items-center justify-between bg-black/20 rounded-xl px-4 py-3"
                                        >
                                            <div>
                                                <p className="text-white text-sm font-medium">{item.dishName}</p>
                                                <p className="text-gray-500 text-xs">Qty: {item.quantity}</p>
                                            </div>
                                            <p className="text-green-400 font-semibold text-sm">
                                                ₹{(item.price * item.quantity).toFixed(0)}
                                            </p>
                                        </div>
                                    ))}
                                    <div className="flex items-center justify-between pt-2 border-t border-white/10">
                                        <p className="text-gray-400 font-semibold text-sm">Total</p>
                                        <p className="text-orange-400 font-black text-lg">₹{totalAmount.toFixed(0)}</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {status === STATUS.RESULT && (
                            <div className="flex gap-3 pt-2">
                                <button
                                    id="confirm-order-btn"
                                    onClick={confirmOrder}
                                    disabled={orderItems.length === 0}
                                    className="flex-1 bg-orange-500 hover:bg-orange-400 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-all text-sm"
                                >
                                    Confirm Order →
                                </button>
                                <button
                                    id="retry-order-btn"
                                    onClick={resetOrder}
                                    className="px-4 py-3 bg-white/5 hover:bg-white/10 text-gray-400 rounded-xl transition-all text-sm"
                                >
                                    Retry
                                </button>
                            </div>
                        )}

                        {status === STATUS.CONFIRMED && (
                            <button
                                id="new-order-btn"
                                onClick={resetOrder}
                                className="w-full bg-white/5 hover:bg-white/10 text-white font-semibold py-3 rounded-xl transition-all text-sm"
                            >
                                Place Another Order
                            </button>
                        )}
                    </div>
                )}
            </div>
        </main>
    );
}
