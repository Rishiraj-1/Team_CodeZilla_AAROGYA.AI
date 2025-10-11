from utils.pose_estimator import process_video, analyze_frame, model
import cv2

def run_webcam():
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("cannot open camera")
        return
    print("webcam posture monitor running - press q to quit")
    while True:
        ret, frame = cap.read()
        if not ret:
            break
        res = analyze_frame(frame)
        if res.get("ok", False):
            text = f"Good posture score {res.get('score',0)}"
            color = (0,255,0)
        else:
            text = f"Issue: {res.get('reason','bad posture')} angle:{res.get('angle_deg',0)}"
            color = (0,0,255)
        cv2.putText(frame, text, (20,30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, color, 2)
        cv2.imshow("Posture Monitor", frame)
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break
    cap.release()
    cv2.destroyAllWindows()

if __name__ == "__main__":
    run_webcam()
