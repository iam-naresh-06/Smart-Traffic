import cv2
from ultralytics import YOLO
from kafka import KafkaProducer
import json
import time
import os
import boto3
from botocore.exceptions import NoCredentialsError
from dotenv import load_dotenv
import numpy as np
import datetime

# Load environment variables
load_dotenv()

# Configuration
KAFKA_BOOTSTRAP_SERVER = os.getenv('KAFKA_BOOTSTRAP_SERVER', 'localhost:9092')
TOPIC_NAME = 'traffic-violations'
VIDEO_SOURCE = os.getenv('VIDEO_SOURCE', 'traffic_sample.mp4')

# MinIO Configuration
MINIO_ENDPOINT = os.getenv('MINIO_ENDPOINT', 'http://localhost:9000')
MINIO_ACCESS_KEY = os.getenv('MINIO_ACCESS_KEY', 'minioadmin')
MINIO_SECRET_KEY = os.getenv('MINIO_SECRET_KEY', 'minioadmin')
BUCKET_NAME = 'violations'

# Initialize MinIO Client
s3_client = boto3.client(
    's3',
    endpoint_url=MINIO_ENDPOINT,
    aws_access_key_id=MINIO_ACCESS_KEY,
    aws_secret_access_key=MINIO_SECRET_KEY
)

def ensure_bucket_exists():
    try:
        s3_client.head_bucket(Bucket=BUCKET_NAME)
        print(f"Bucket '{BUCKET_NAME}' exists.")
    except:
        try:
            s3_client.create_bucket(Bucket=BUCKET_NAME)
            print(f"Bucket '{BUCKET_NAME}' created.")
        except Exception as e:
            print(f"Error creating bucket: {e}")

# Check if video file exists, else use Webcam
if not os.path.exists(str(VIDEO_SOURCE)) and str(VIDEO_SOURCE) != '0':
    print(f"File '{VIDEO_SOURCE}' not found. Switching to Webcam (0).")
    VIDEO_SOURCE = 0

# Initialize Kafka Producer
producer = None
try:
    producer = KafkaProducer(
        bootstrap_servers=KAFKA_BOOTSTRAP_SERVER,
        value_serializer=lambda v: json.dumps(v).encode('utf-8')
    )
    print("Kafka Connected")
except Exception as e:
    print(f"Warning: Kafka not connected: {e}")

# Load YOLO Model
print("Loading YOLO Model...")
model = YOLO('yolov8n.pt') 

# Cooldown Tracker to avoid spamming the same vehicle
last_violation_time = {}
COOLDOWN_SECONDS = 5

def upload_frame_to_minio(frame, filename):
    try:
        _, buffer = cv2.imencode('.jpg', frame)
        s3_client.put_object(
            Bucket=BUCKET_NAME,
            Key=filename,
            Body=buffer.tobytes(),
            ContentType='image/jpeg'
        )
        # Construct URL (accessible from outside)
        # Note: If running entirely in docker, localhost might need to be resolved to host IP for other containers, 
        # but for browser viewing localhost is fine.
        return f"{MINIO_ENDPOINT}/{BUCKET_NAME}/{filename}"
    except Exception as e:
        print(f"Failed to upload to MinIO: {e}")
        return None

def detect_violations():
    ensure_bucket_exists()
    
    cap = cv2.VideoCapture(VIDEO_SOURCE)
    
    if not cap.isOpened():
        print(f"Error: Could not open video source {VIDEO_SOURCE}")
        return

    frame_count = 0

    while True:
        ret, frame = cap.read()
        if not ret:
            # Loop video for demo purposes
            if isinstance(VIDEO_SOURCE, str):
                cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
                continue
            else:
                break

        frame_count += 1
        # Skip frames for performance (process every 3rd frame)
        if frame_count % 3 != 0:
            continue

        # Run Inference
        results = model(frame, stream=True)

        for r in results:
            boxes = r.boxes
            for box in boxes:
                cls = int(box.cls[0])
                conf = float(box.conf[0])
                
                # Demo Logic: Treat 'car' (2) or 'motorcycle' (3) with high confidence as potential violators
                # In a real scenario, we'd check if they are in a "red light zone" etc.
                if conf > 0.6 and cls in [2, 3]: 
                    
                    # Generate a consistent ID for tracking (mocking LPR here)
                    # For demo: just pick a mock plate based on position to simulate tracking
                    x1, y1, x2, y2 = map(int, box.xyxy[0])
                    center_x = (x1 + x2) // 2
                    mock_plate = f"TN-01-AB-{center_x % 1000:04d}" 

                    # Check Cooldown
                    current_time = time.time()
                    if mock_plate in last_violation_time:
                        if current_time - last_violation_time[mock_plate] < COOLDOWN_SECONDS:
                            continue # Skip if recently reported
                    
                    last_violation_time[mock_plate] = current_time

                    # Draw Bounding Box
                    cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 0, 255), 2)
                    cv2.putText(frame, f"VIOLATION: {mock_plate}", (x1, y1-10), 
                                cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0,0,255), 2)

                    # Simulating a specific violation type randomly
                    violation_type = "RED_LIGHT_JUMP" if center_x % 2 == 0 else "NO_HELMET"

                    # Upload Evidence
                    timestamp_str = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
                    image_filename = f"{violation_type}_{mock_plate}_{timestamp_str}.jpg"
                    image_url = upload_frame_to_minio(frame, image_filename)

                    # Prepare Violation Data
                    violation_data = {
                        "type": violation_type,
                        "vehicleNumber": mock_plate,
                        "confidenceScore": conf,
                        "latitude": 12.9716 + (np.random.rand() - 0.5) * 0.01, # Jitter location
                        "longitude": 77.5946 + (np.random.rand() - 0.5) * 0.01,
                        "imageUrl": image_url,
                        "timestamp": datetime.datetime.now().isoformat()
                    }
                    
                    if producer:
                        try:
                            producer.send(TOPIC_NAME, violation_data)
                            print(f"Sent: {violation_type} for {mock_plate} | Image: {image_url}")
                        except Exception as e:
                            print(f"Error sending to Kafka: {e}")

        # Display (Optional, for local debugging)
        cv2.imshow("Smart Traffic Monitoring", frame)
        
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    cap.release()
    cv2.destroyAllWindows()

if __name__ == "__main__":
    detect_violations()

