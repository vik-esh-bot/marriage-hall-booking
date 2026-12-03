package com.example.theatreticketbooking.controller;

import com.example.theatreticketbooking.dto.HallBookingDTO;
import com.example.theatreticketbooking.service.MarriageHallService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/hall-bookings")
public class MarriageHallController {
    private final MarriageHallService service;

    public MarriageHallController(MarriageHallService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<HallBookingDTO> addBooking(@Valid @RequestBody HallBookingDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.addBooking(dto));
    }

    @GetMapping
    public List<HallBookingDTO> getAllBookings() {
        return service.getAllBookings();
    }

    @GetMapping("/{id}")
    public HallBookingDTO getBookingById(@PathVariable Integer id) {
        return service.getBookingById(id);
    }

    @PutMapping("/{id}")
    public HallBookingDTO updateBooking(@PathVariable Integer id,
                                        @Valid @RequestBody HallBookingDTO dto) {
        return service.updateBooking(id, dto);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> cancelBooking(@PathVariable Integer id) {
        service.cancelBooking(id);
        return ResponseEntity.noContent().build();
    }
    @DeleteMapping("/{id}/permanent")
    public ResponseEntity<Void> deleteCancelledBooking(@PathVariable Integer id) {
        service.deleteCancelledBooking(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/reports/dates")
    public List<HallBookingDTO> reportByDates(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return service.getBookingsByDates(start, end);
    }

    @GetMapping("/reports/capacity")
    public List<HallBookingDTO> reportByCapacity(@RequestParam Integer minCapacity) {
        return service.getBookingsByCapacity(minCapacity);
    }

    @GetMapping("/reports/status")
    public List<HallBookingDTO> reportByStatus(@RequestParam String status) {
        return service.getBookingsByStatus(status);
    }
}
