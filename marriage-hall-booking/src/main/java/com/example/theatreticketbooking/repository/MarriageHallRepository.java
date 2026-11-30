package com.example.theatreticketbooking.repository;

import com.example.theatreticketbooking.entity.MarriageHallBooking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface MarriageHallRepository extends JpaRepository<MarriageHallBooking, Integer> {
    List<MarriageHallBooking> findByEventDateBetween(LocalDate start, LocalDate end);
    List<MarriageHallBooking> findByHallCapacityGreaterThanEqual(Integer capacity);
    List<MarriageHallBooking> findByBookingStatusIgnoreCase(String status);
    boolean existsByHallNameIgnoreCaseAndEventDateAndBookingStatusIgnoreCase(
            String hallName, LocalDate eventDate, String bookingStatus);
    boolean existsByHallNameIgnoreCaseAndEventDateAndBookingStatusIgnoreCaseAndBookingIDNot(
            String hallName, LocalDate eventDate, String bookingStatus, Integer bookingID);
}
