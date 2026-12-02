# Marriage Hall Booking Management System

A full-stack application for managing marriage hall reservations. The Spring Boot backend provides a REST API and stores bookings in MySQL. The frontend is served by Spring Boot and uses Bootstrap and vanilla JavaScript.

## Features

- Create, view, and edit hall bookings
- Cancel bookings while keeping them in the database
- Filter bookings by event date, minimum hall capacity, or status
- Validate booking details
- Prevent two confirmed bookings for the same hall on the same date
- View booking totals and confirmed rent value

## Technologies

- Java 17
- Spring Boot 3.5.7
- Spring Web, Spring Data JPA, and Bean Validation
- MySQL
- HTML, Bootstrap 5, and vanilla JavaScript

## Requirements

Install or have access to:

- Java 17
- MySQL Server
- IntelliJ IDEA with Maven support, or Maven installed separately

## Setup

### 1. Create the database

Run this in MySQL:

```sql
CREATE DATABASE marriage_hall_db;
