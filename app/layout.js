import './globals.css';

export const metadata = {
    title: 'VoiceEats – AI Voice Ordering',
    description: 'Restaurant AI Voice Ordering System powered by Deepgram and Groq',
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body className="bg-gray-950 text-white antialiased">
                {children}
            </body>
        </html>
    );
}
