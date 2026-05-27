import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Event from '@/models/Event';
import Payment from '@/models/Payment';
import { verifyToken, getTokenFromRequest } from '@/lib/auth';

export async function GET(request, { params }) {
  try {
    const token = getTokenFromRequest(request);
    if (!token || !verifyToken(token)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const { id } = await params;
    const event = await Event.findById(id);

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    return NextResponse.json(event);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const token = getTokenFromRequest(request);
    if (!token || !verifyToken(token)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const { id } = await params;
    const body = await request.json();

    // Explicitly pick all fields so nothing unexpected slips through
    const updateData = {
      clientName:          body.clientName,
      mobileNumber:        body.mobileNumber,
      occasionType:        body.occasionType,
      eventDate:           body.eventDate,
      eventLocation:       body.eventLocation,
      albumSheets:         Number(body.albumSheets)         || 0,
      albumType:           body.albumType                   || 'Photo Sheet',
      videoCoverageHours:  Number(body.videoCoverageHours)  || 0,
      note:                body.note                        || '',
      isUrgent:            Boolean(body.isUrgent),
      status:              body.status                      || 'Pending',
    };

    const event = await Event.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    // Keep Payment record in sync with latest client info
    await Payment.findOneAndUpdate(
      { eventId: id },
      {
        customerName: event.clientName,
        phoneNumber:  event.mobileNumber || '',
        occasion:     event.occasionType,
      }
    );

    return NextResponse.json(event);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const token = getTokenFromRequest(request);
    if (!token || !verifyToken(token)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const { id } = await params;

    const event = await Event.findByIdAndDelete(id);

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    await Payment.findOneAndDelete({ eventId: id });

    return NextResponse.json({ message: 'Event deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}