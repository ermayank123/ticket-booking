import { Event } from '../models/Event';
import { Booking } from '../models/Booking';
import { badRequest, forbidden, notFound, conflict } from '../errors';
import { assertId } from './eventService';

const round2 = (n: number) => Math.round(n * 100) / 100;

export class BookingService {
  async book(userId: string, eventId: string, tickets: number) {
    assertId(eventId);
    const event = await Event.findById(eventId);
    if (!event) throw notFound('Event not found');

    const now = new Date();
    if (event.date <= now) throw badRequest('This event has already started or finished');
    if (tickets > event.seatsAvailable) {
      throw badRequest(`Only ${event.seatsAvailable} seat(s) available`);
    }

    // Atomic decrement guards against two users grabbing the last seats at once.
    const updated = await Event.findOneAndUpdate(
      { _id: eventId, date: { $gt: now }, seatsAvailable: { $gte: tickets } },
      { $inc: { seatsAvailable: -tickets } },
      { new: true }
    );
    if (!updated) throw conflict('Seats are no longer available, please try again');

    try {
      return await Booking.create({
        user: userId,
        event: eventId,
        tickets,
        totalPrice: round2(event.price * tickets),
        bookedAt: now,
        status: 'confirmed',
      });
    } catch (err) {
      await Event.updateOne({ _id: eventId }, { $inc: { seatsAvailable: tickets } });
      throw err;
    }
  }

  async listForUser(userId: string) {
    return Booking.find({ user: userId }).sort({ bookedAt: -1 }).populate('event');
  }

  async cancel(userId: string, bookingId: string) {
    assertId(bookingId, 'Booking');
    const booking = await Booking.findById(bookingId);
    if (!booking) throw notFound('Booking not found');
    if (booking.user.toString() !== userId) throw forbidden('You can only cancel your own bookings');
    if (booking.status === 'cancelled') throw conflict('Booking is already cancelled');

    const event = await Event.findById(booking.event);
    if (event && event.date <= new Date()) throw badRequest('Cannot cancel after the event has started');

    // Flip status only if still confirmed, so double-cancel can never return seats twice.
    const flipped = await Booking.findOneAndUpdate(
      { _id: bookingId, status: 'confirmed' },
      { status: 'cancelled' },
      { new: true }
    );
    if (!flipped) throw conflict('Booking is already cancelled');
    if (event) await Event.updateOne({ _id: event._id }, { $inc: { seatsAvailable: booking.tickets } });
    return flipped;
  }
}
