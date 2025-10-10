from ultralytics import YOLO
import cv2

model = YOLO("yolov8n-pose.pt")

def detect_fall(frame, debug=False):
    results = model(frame)
    for r in results:
        if r.keypoints is not None:
            keypoints = r.keypoints.xy
            if len(keypoints) > 5:
                x_coords = [kp[0] for kp in keypoints]
                y_coords = [kp[1] for kp in keypoints]
                width = max(x_coords) - min(x_coords)
                height = max(y_coords) - min(y_coords)
                if width == 0:
                    continue
                if height / width < 0.5:
                    if debug:
                        print("Fall detected!")
                    return True
    return False

def process_video(video_path):
    cap = cv2.VideoCapture(video_path)
    fall_detected = False
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        if detect_fall(frame):
            fall_detected = True
            break
    cap.release()
    return fall_detected

def process_webcam(gui=True, debug=False):
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        return False
    fall_detected = False
    while True:
        ret, frame = cap.read()
        if not ret:
            break
        if detect_fall(frame, debug=debug):
            fall_detected = True
            if gui:
                print("⚠️ Fall detected!")
        if gui:
            cv2.imshow("Webcam Fall Detection", frame)
            if cv2.waitKey(1) & 0xFF == ord('q'):
                break
        else:
            if fall_detected:
                break
    cap.release()
    if gui:
        cv2.destroyAllWindows()
    return fall_detected
