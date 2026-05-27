import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Payment from '@/models/Payment';
import { verifyToken, getTokenFromRequest } from '@/lib/auth';

export async function PUT(request, { params }) {
  try {
    const token = getTokenFromRequest(request);
    if (!token || !verifyToken(token)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const { id } = await params;
    const body = await request.json();

    const totalAmount  = Number(body.totalAmount)  || 0;
    const advancePaid  = Number(body.advancePaid)  || 0;
    const remainingAmount = totalAmount - advancePaid;

    // Respect the status chosen by the user in the UI
    // but auto-complete if fully paid
    let paymentStatus = body.paymentStatus || 'Pending';
    if (totalAmount > 0 && advancePaid >= totalAmount) {
      paymentStatus = 'Completed';
    }

    const payment = await Payment.findByIdAndUpdate(
      id,
      {
        totalAmount,
        advancePaid,
        remainingAmount,
        paymentStatus,
      },
      { new: true }
    );

    if (!payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
    }

    return NextResponse.json(payment);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}