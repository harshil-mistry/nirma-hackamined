import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// GET all orders
export async function GET() {
    try {
        const orders = await prisma.order.findMany({
            orderBy: { createdAt: 'desc' },
        });
        return NextResponse.json(orders);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
    }
}

// POST create new order
export async function POST(request) {
    try {
        const { items, totalAmount } = await request.json();

        if (!items || !totalAmount) {
            return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
        }

        const order = await prisma.order.create({
            data: {
                items: JSON.stringify(items),
                totalAmount: parseFloat(totalAmount),
            },
        });

        return NextResponse.json(order, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
    }
}
