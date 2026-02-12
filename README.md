# Smart Traffic Violation & Accident Prediction Platform

## Overview
This project is a real-time smart traffic monitoring system that uses Computer Vision (YOLO) to detect violations and accidents, processes data via Kafka, and displays insights on a React Dashboard.

## Architecture
- **Backend**: Spring Boot 3 (Java 17)
- **Frontend**: React + Vite + TailwindCSS
- **ML Service**: Python + YOLOv8 + OpenCV
- **Infrastructure**: PostgreSQL, Kafka, Zookeeper, MinIO (Docker)

## Prerequisites
> [!IMPORTANT]
> **Docker Desktop is REQUIRED** to run this project. It seems it is not currently installed or configured in your PATH. Please install it from [docker.com](https://www.docker.com/products/docker-desktop/).

- Docker & Docker Compose
- Java 17+ & Maven
- Node.js 18+
- Python 3.9+

## Setup & Running

### 1. Start Infrastructure
Run the following command to start PostgreSQL, Kafka, and MinIO:
```bash
docker-compose up -d
```

### 2. Start Backend (Spring Boot)
```bash
cd backend
mvn spring-boot:run
```
*Server runs on: http://localhost:8080*

### 3. Start Frontend (React)
```bash
cd frontend
npm run dev
```
*Dashboard runs on: http://localhost:5173*

### 4. Start ML Service (Python)
First, ensure you have a video file named `traffic_sample.mp4` in the `ml-service` directory (or update `main.py` to use webcam `0`).

```bash
cd ml-service
pip install -r requirements.txt
python main.py
```

## Features
- **Real-time Violation Detection**: Red light jumping, Wrong-way driving, etc.
- **Accident Prediction**: Heatmaps based on violation frequency.
- **Live Dashboard**: View alerts and analytics in real-time.
