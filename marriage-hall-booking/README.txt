MARRIAGE HALL BOOKING MANAGEMENT SYSTEM

Requirements:
- Java 17
- Maven
- MySQL Server

IMPORTANT:
1. Create the database in MySQL:
   CREATE DATABASE marriage_hall_db;

2. Open src/main/resources/application.properties.
3. Replace YOUR_MYSQL_PASSWORD with your actual MySQL password.
4. Open this folder in IntelliJ as a Maven project.
5. Allow Maven to load dependencies.
6. Run TheatreTicketBookingApplication.

6. Open the web UI in your browser:
   http://localhost:8080/
   (served from src/main/resources/static: index.html, css/style.css, js/app.js)

Frontend notes:
- Bootstrap 5.3 is loaded from the jsDelivr CDN, so the browser needs internet
  access the first time the page is opened.
- Features: summary cards, bookings table with status badges, create/edit modal
  with client-side validation (server errors are shown on the form), cancel
  confirmation dialog, and report filters (date range, minimum capacity, status).
- The "Cancel" button calls DELETE, which sets the status to CANCELLED.

API base path:
http://localhost:8080/api/v1/hall-bookings

Endpoints:
POST   /api/v1/hall-bookings
GET    /api/v1/hall-bookings
GET    /api/v1/hall-bookings/{id}
PUT    /api/v1/hall-bookings/{id}
DELETE /api/v1/hall-bookings/{id}
GET    /api/v1/hall-bookings/reports/dates?start=YYYY-MM-DD&end=YYYY-MM-DD
GET    /api/v1/hall-bookings/reports/capacity?minCapacity=100
GET    /api/v1/hall-bookings/reports/status?status=CONFIRMED

Error responses (JSON):
400 Bad Request   field->message map (validation) or {"error": "..."}
404 Not Found     {"error": "Booking not found with ID: n"}
409 Conflict      {"error": "This hall is already booked for the selected date"}

Notes:
- The Java package path intentionally follows the package tree shown in your
  existing IntelliJ project: com.example.theatreticketbooking.
- The DELETE endpoint cancels a booking by setting status to CANCELLED; it
  does not physically delete the database row.
- Double-booking prevention checks for an existing CONFIRMED booking for the
  same hall and date. Use CONFIRMED as the status for active reservations.
