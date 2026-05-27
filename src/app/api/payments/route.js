import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Payment from '@/models/Payment';
import Event from '@/models/Event';
import { verifyToken, getTokenFromRequest } from '@/lib/auth';

export async function GET(request) {
  try {
    const token = getTokenFromRequest(request);
    if (!token || !verifyToken(token)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';

    const query = {};
    if (search) query.customerName = { $regex: search, $options: 'i' };
    if (status) query.paymentStatus = status;

    const payments = await Payment.find(query).sort({ createdAt: -1 });

    // Auto-fill phone number from linked Event for older records
    const updatedPayments = await Promise.all(
      payments.map(async (p) => {
        if (!p.phoneNumber && p.eventId) {
          const event = await Event.findById(p.eventId);
          if (event?.mobileNumber) {
            p.phoneNumber = event.mobileNumber;
            await p.save();
          }
        }
        return p;
      })
    );

    return NextResponse.json(updatedPayments);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}