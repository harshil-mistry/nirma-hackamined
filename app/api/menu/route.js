import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// GET all menu items
export async function GET() {
    try {
        const items = await prisma.menuItem.findMany({
            orderBy: { createdAt: 'asc' },
        });
        return NextResponse.json(items);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch menu' }, { status: 500 });
    }
}

// POST create new menu item
export async function POST(request) {
    try {
        const { name, price, category } = await request.json();

        if (!name || !price || !category) {
            return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
        }

        const item = await prisma.menuItem.create({
            data: { name, price: parseFloat(price), category },
        });

        return NextResponse.json(item, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create item' }, { status: 500 });
    }
}

// PUT update menu item
export async function PUT(request) {
    try {
        const { id, name, price, category } = await request.json();
        const item = await prisma.menuItem.update({
            where: { id: parseInt(id) },
            data: { name, price: parseFloat(price), category },
        });
        return NextResponse.json(item);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update item' }, { status: 500 });
    }
}

// DELETE menu item
export async function DELETE(request) {
    try {
        const { id } = await request.json();
        await prisma.menuItem.delete({ where: { id: parseInt(id) } });
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete item' }, { status: 500 });
    }
}
