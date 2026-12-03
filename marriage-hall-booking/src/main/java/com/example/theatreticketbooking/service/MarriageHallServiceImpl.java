package com.example.theatreticketbooking.service;

import com.example.theatreticketbooking.dto.HallBookingDTO;
import com.example.theatreticketbooking.entity.MarriageHallBooking;
import com.example.theatreticketbooking.exception.BookingConflictException;
import com.example.theatreticketbooking.exception.ResourceNotFoundException;
import com.example.theatreticketbooking.repository.MarriageHallRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class MarriageHallServiceImpl implements MarriageHallService {
    private final MarriageHallRepository repository;

    public MarriageHallServiceImpl(MarriageHallRepository repository) {
        this.repository = repository;
    }

    @Override
    public HallBookingDTO addBooking(HallBookingDTO dto) {
        checkDate(dto.getEventDate());
        checkConflict(dto.getHallName(), dto.getEventDate(), null, dto.getBookingStatus());
        MarriageHallBooking entity = toEntity(dto);
        return toDTO(repository.save(entity));
    }

    @Override
    @Transactional(readOnly = true)
    public List<HallBookingDTO> getAllBookings() {
        return repository.findAll().stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public HallBookingDTO getBookingById(Integer id) {
        return toDTO(findBooking(id));
    }

    @Override
    public HallBookingDTO updateBooking(Integer id, HallBookingDTO dto) {
        MarriageHallBooking existing = findBooking(id);
        checkDate(dto.getEventDate());
        checkConflict(dto.getHallName(), dto.getEventDate(), id, dto.getBookingStatus());

        existing.setCustomerName(dto.getCustomerName());
        existing.setHallName(dto.getHallName());
        existing.setEventDate(dto.getEventDate());
        existing.setHallCapacity(dto.getHallCapacity());
        existing.setRentAmount(dto.getRentAmount());
        existing.setBookingStatus(dto.getBookingStatus());
        return toDTO(repository.save(existing));
    }

    @Override
    public void cancelBooking(Integer id) {

        MarriageHallBooking booking = findBooking(id);
        booking.setBookingStatus("CANCELLED");
        repository.save(booking);
    }
    @Override
    public void deleteCancelledBooking(Integer id) {
        MarriageHallBooking booking = findBooking(id);

        if (!"CANCELLED".equalsIgnoreCase(booking.getBookingStatus())) {
            throw new BookingConflictException(
                    "Only cancelled bookings can be permanently deleted");
        }

        repository.delete(booking);
    }

    @Override
    @Transactional(readOnly = true)
    public List<HallBookingDTO> getBookingsByDates(LocalDate start, LocalDate end) {
        if (start == null || end == null || end.isBefore(start)) {
            throw new IllegalArgumentException("Provide a valid date range (start must be on or before end)");
        }
        return repository.findByEventDateBetween(start, end).stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<HallBookingDTO> getBookingsByCapacity(Integer minCapacity) {
        return repository.findByHallCapacityGreaterThanEqual(minCapacity).stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<HallBookingDTO> getBookingsByStatus(String status) {
        return repository.findByBookingStatusIgnoreCase(status).stream().map(this::toDTO).toList();
    }

    private MarriageHallBooking findBooking(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + id));
    }

    private void checkDate(LocalDate date) {
        if (date == null || !date.isAfter(LocalDate.now())) {
            throw new IllegalArgumentException("Event date must be in the future");
        }
    }

    private void checkConflict(String hallName, LocalDate date, Integer currentId, String status) {
        if (!"CANCELLED".equalsIgnoreCase(status)) {
            boolean conflict = currentId == null
                    ? repository.existsByHallNameIgnoreCaseAndEventDateAndBookingStatusIgnoreCase(
                        hallName, date, "CONFIRMED")
                    : repository.existsByHallNameIgnoreCaseAndEventDateAndBookingStatusIgnoreCaseAndBookingIDNot(
                        hallName, date, "CONFIRMED", currentId);
            if (conflict) {
                throw new BookingConflictException("This hall is already booked for the selected date");
            }
        }
    }

    private MarriageHallBooking toEntity(HallBookingDTO dto) {
        MarriageHallBooking e = new MarriageHallBooking();
        e.setCustomerName(dto.getCustomerName());
        e.setHallName(dto.getHallName());
        e.setEventDate(dto.getEventDate());
        e.setHallCapacity(dto.getHallCapacity());
        e.setRentAmount(dto.getRentAmount());
        e.setBookingStatus(dto.getBookingStatus());
        return e;
    }

    private HallBookingDTO toDTO(MarriageHallBooking e) {
        HallBookingDTO d = new HallBookingDTO();
        d.setBookingID(e.getBookingID());
        d.setCustomerName(e.getCustomerName());
        d.setHallName(e.getHallName());
        d.setEventDate(e.getEventDate());
        d.setHallCapacity(e.getHallCapacity());
        d.setRentAmount(e.getRentAmount());
        d.setBookingStatus(e.getBookingStatus());
        return d;
    }
}
