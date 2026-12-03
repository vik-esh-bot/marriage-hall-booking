# Marriage Hall Booking Management System

A full-stack application for managing marriage hall reservations. The Spring Boot backend provides a REST API and stores bookings in MySQL. The frontend is served by Spring Boot and uses Bootstrap and vanilla JavaScript.

## Features

- Create, view, and edit hall bookings
- Cancel bookings while keeping them in the database
- Permanently delete cancelled bookings
- Filter bookings by event date, minimum hall capacity, or status
- Validate booking details
- Prevent two confirmed bookings for the same hall on the same date
- View booking totals and confirmed rent value
- 
### Live deployment

- **Application:** https://YOUR-RAILWAY-DOMAIN.up.railway.app/
- **Bookings API:** https://YOUR-RAILWAY-DOMAIN.up.railway.app/api/v1/hall-bookings

marriage-hall-booking-production-f632d533.up.railway.app

## Screenshots

### Booking dashboard

![Booking dashboard](marriage-hall-booking/screenshots/Screenshot%202026-12-02%20131228.png)

### Booking created successfully

![Booking created successfully](marriage-hall-booking/screenshots/Screenshot%202026-12-02%20131128.png)

### Cancelled bookings and actions

![Cancelled bookings and actions](marriage-hall-booking/screenshots/Screenshot%202026-12-02%20130608.png)

### MySQL booking records

![MySQL booking records](marriage-hall-booking/screenshots/Screenshot%202026-12-02%20132017.png)

## Technologies

- Java 17
- Spring Boot 3.5.7
- Spring Web, Spring Data JPA, and Bean Validation
- MySQL
- HTML, Bootstrap 5, and vanilla JavaScript

## Requirements

- Java 17
- MySQL Server
- IntelliJ IDEA with Maven support, or Maven installed separately

## Run locally

### 1. Create the database

Run this in MySQL:

```sql
CREATE DATABASE marriage_hall_db;
```

Spring Data JPA creates or updates the bookings table when the application starts.

### 2. Configure the database connection

Open `marriage-hall-booking/src/main/resources/application.properties`. Use these settings:

```properties
spring.datasource.url=jdbc:mysql://${MYSQLHOST:localhost}:${MYSQLPORT:3306}/${MYSQLDATABASE:marriage_hall_db}
spring.datasource.username=${MYSQLUSER:root}
spring.datasource.password=${MYSQLPASSWORD:YOUR_MYSQL_PASSWORD}
spring.jpa.hibernate.ddl-auto=update
server.port=${PORT:8080}
```

For local use, replace `YOUR_MYSQL_PASSWORD` with your MySQL password, or set the `MYSQLPASSWORD` environment variable. Do not commit your real database password to GitHub; keep the placeholder in the shared version.

### 3. Start the application

Open the `marriage-hall-booking` folder containing `pom.xml` as a Maven project in IntelliJ IDEA. Let Maven load the dependencies, then run `TheatreTicketBookingApplication`.

Alternatively, run this command from the folder containing `pom.xml`:

```bash
mvn spring-boot:run
```

The application listens on port `8080` locally.

### 4. Open the app

- Frontend: `http://localhost:8080/`
- API: `http://localhost:8080/api/v1/hall-bookings`

Open the frontend through Spring Boot. Do not open `index.html` directly or through another preview server, because its API requests need to reach the same Spring Boot app.

Bootstrap is loaded from a CDN, so the browser needs internet access for Bootstrap styling and scripts.

## Booking fields

| Field | Description |
|---|---|
| `customerName` | Customer name |
| `hallName` | Hall name |
| `eventDate` | Event date in `YYYY-MM-DD` format; must be in the future |
| `hallCapacity` | Hall capacity; must be greater than 50 |
| `rentAmount` | Rent amount; must be greater than zero |
| `bookingStatus` | `CONFIRMED`, `PENDING`, or `CANCELLED` |

The API does not use `customerPhone` or `guestCount`.

## REST API

Base URL: `http://localhost:8080/api/v1/hall-bookings`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/hall-bookings` | List all bookings |
| `POST` | `/api/v1/hall-bookings` | Create a booking |
| `GET` | `/api/v1/hall-bookings/{id}` | Get a booking by ID |
| `PUT` | `/api/v1/hall-bookings/{id}` | Update a booking |
| `DELETE` | `/api/v1/hall-bookings/{id}` | Cancel a booking; the row remains with status `CANCELLED` |
| `DELETE` | `/api/v1/hall-bookings/{id}/permanent` | Permanently delete a cancelled booking |
| `GET` | `/api/v1/hall-bookings/reports/dates?start=YYYY-MM-DD&end=YYYY-MM-DD` | Filter by event date range |
| `GET` | `/api/v1/hall-bookings/reports/capacity?minCapacity=100` | Filter by minimum hall capacity |
| `GET` | `/api/v1/hall-bookings/reports/status?status=CONFIRMED` | Filter by booking status |

### Example: create a booking

Send a `POST` request to `http://localhost:8080/api/v1/hall-bookings`, set `Content-Type: application/json`, and use this body:

```json
{
  "customerName": "Asha Sharma",
  "hallName": "Grand Palace",
  "eventDate": "2027-03-15",
  "hallCapacity": 300,
  "rentAmount": 50000,
  "bookingStatus": "CONFIRMED"
}
```

## Responses

- `201 Created` — booking created
- `200 OK` — booking retrieved or updated
- `204 No Content` — booking cancelled or deleted
- `400 Bad Request` — invalid booking data
- `404 Not Found` — booking ID or API route not found
- `409 Conflict` — the hall already has a confirmed booking on that date

Cancelling changes a booking's status to `CANCELLED`; it does not remove its database row. Permanent deletion is only for cancelled bookings.

## Deploy on Railway

The Maven project is in the `marriage-hall-booking` repository subfolder. Set the Railway app service **Root Directory** to `marriage-hall-booking` so Railway can find `pom.xml`.

Add a Railway MySQL service, then set the app service variables `MYSQLHOST`, `MYSQLPORT`, `MYSQLDATABASE`, `MYSQLUSER`, and `MYSQLPASSWORD` to references from that database service. The `server.port=${PORT:8080}` setting lets Spring Boot use Railway's assigned port.

Keep the real database password in Railway Variables, not in GitHub.


## Project structure

```text
repository/
├── README.md
└── marriage-hall-booking/
    ├── pom.xml
    ├── README.txt
    ├── screenshots/
    └── src/main/
        ├── java/com/example/theatreticketbooking/
        └── resources/
            ├── application.properties
            └── static/
                ├── index.html
                ├── css/style.css
                └── js/app.js
```

## Troubleshooting

- **API returns 404:** Make sure Spring Boot is running and open the frontend at `http://localhost:8080/`.
- **Cannot connect to MySQL:** Confirm MySQL is running, the database exists, and the username and password are correct.
- **Booking rejected:** Use the exact JSON field names above, a future event date, capacity above 50, and rent greater than zero.
- **Confirmed booking conflict:** A hall can have only one `CONFIRMED` booking per event date.
