import { NextResponse } from 'next/server';
import { createClient } from '@deepgram/sdk';
import Groq from 'groq-sdk';
import prisma from '@/lib/prisma';

export async function POST(request) {
    try {
        const formData = await request.formData();
        const audioFile = formData.get('audio');

        if (!audioFile) {
            return NextResponse.json({ error: 'No audio file provided' }, { status: 400 });
        }

        const audioBuffer = Buffer.from(await audioFile.arrayBuffer());
        const detectedMime = audioFile.type || 'audio/webm';

        console.log('[process-audio] Audio size:', audioBuffer.length, 'bytes | MIME:', detectedMime);

        // Step 1: Transcribe with Deepgram
        const deepgram = createClient(process.env.DEEPGRAM_API_KEY);

        const { result: dgResult, error: dgError } = await deepgram.listen.prerecorded.transcribeFile(
            audioBuffer,
            {
                model: 'nova-2',        // nova-2 is stable and widely available
                smart_format: true,
                mimetype: detectedMime, // Deepgram SDK v3 uses lowercase 'mimetype'
            }
        );

        if (dgError) {
            console.error('[process-audio] Deepgram error:', JSON.stringify(dgError));
            return NextResponse.json({ error: `Transcription failed: ${JSON.stringify(dgError)}` }, { status: 500 });
        }

        console.log('[process-audio] Deepgram raw result:', JSON.stringify(dgResult?.results?.channels?.[0]?.alternatives?.[0]));

        const transcript =
            dgResult?.results?.channels?.[0]?.alternatives?.[0]?.transcript || '';

        console.log('[process-audio] Transcript:', transcript);

        if (!transcript || transcript.trim() === '') {
            return NextResponse.json({
                error: 'Could not understand audio — transcript was empty. Speak clearly and try again.',
                debug: {
                    audioBytes: audioBuffer.length,
                    mime: detectedMime,
                    deepgramResponse: dgResult?.results?.channels?.[0]?.alternatives?.[0] || null,
                },
            }, { status: 400 });
        }

        // Step 2: Fetch menu from DB
        const menuItems = await prisma.menuItem.findMany();
        const menuText = menuItems.length > 0
            ? menuItems.map((item) => `${item.name} (₹${item.price}, ${item.category})`).join(', ')
            : 'No menu items available';

        console.log('[process-audio] Menu:', menuText);

        // Step 3: Parse order with Groq
        const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

        const systemPrompt = `You are an AI order assistant for a restaurant. Here is our current menu: ${menuText}. Your task is to read the user's spoken transcript and extract the items the user wants to order. If no quantity is specified for an item, assume the default is 1. Match items by name as closely as possible. Output ONLY a valid JSON object in this exact format, with no markdown formatting or extra text: { "items": [ { "dishName": "Item 1", "quantity": 2, "price": 150 } ] }`;

        const chatCompletion = await groq.chat.completions.create({
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: transcript },
            ],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.1,
            max_tokens: 512,
        });

        const rawJson = chatCompletion.choices[0]?.message?.content || '{"items":[]}';
        console.log('[process-audio] Groq raw response:', rawJson);

        let parsedOrder;
        try {
            parsedOrder = JSON.parse(rawJson);
        } catch {
            const match = rawJson.match(/\{[\s\S]*\}/);
            parsedOrder = match ? JSON.parse(match[0]) : { items: [] };
        }

        return NextResponse.json({ transcript, order: parsedOrder });
    } catch (error) {
        console.error('[process-audio] Unexpected error:', error);
        return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
    }
}
