from ultralytics import YOLO
import numpy as np
import cv2

model = YOLO("yolov8n-pose.pt")

def analyze_frame(frame):
    results = model(frame)
    for r in results:
        if r.keypoints is None:
            continue
        kps = np.array(r.keypoints.xy)
        if kps.size == 0:
            continue
        left_shoulder = kps[5] if kps.shape[0] > 5 else None
        right_shoulder = kps[6] if kps.shape[0] > 6 else None
        left_hip = kps[11] if kps.shape[0] > 11 else None
        right_hip = kps[12] if kps.shape[0] > 12 else None
        if None in [left_shoulder, right_shoulder, left_hip, right_hip]:
            return {"ok": False, "reason": "insufficient_keypoints"}
        shoulder_mid = (left_shoulder + right_shoulder) / 2.0
        hip_mid = (left_hip + right_hip) / 2.0
        vec = hip_mid - shoulder_mid
        dx, dy = float(vec[0]), float(vec[1])
        if dx == 0 and dy == 0:
            return {"ok": False, "reason": "invalid_keypoints"}
        angle_rad = np.arctan2(dx, dy)
        angle_deg = abs(np.degrees(angle_rad))
        score = max(0, 100 - angle_deg * 2)
        posture_ok = angle_deg < 15
        suggestions = []
        if not posture_ok:
            suggestions.append("Correct your torso: try to keep shoulders aligned over hips.")
        if score < 60:
            suggestions.append("Take a short break and do posture stretches.")
        return {"ok": posture_ok, "angle_deg": round(angle_deg,2), "score": round(score,1), "suggestions": suggestions}
    return {"ok": False, "reason": "no_person_detected"}

def process_video(path, sample_rate=5, debug=False):
    cap = cv2.VideoCapture(path)
    total = 0
    bad = 0
    frames_checked = []
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        total += 1
        if total % sample_rate != 0:
            continue
        res = analyze_frame(frame)
        frames_checked.append(res)
        if not res.get("ok", False):
            bad += 1
        if debug:
            txt = f"OK:{res.get('ok',False)} angle:{res.get('angle_deg',0)}"
            cv2.putText(frame, txt, (20,30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0,255,0) if res.get("ok",False) else (0,0,255), 2)
            cv2.imshow("Pose Debug", frame)
            if cv2.waitKey(1) & 0xFF == ord('q'):
                break
    cap.release()
    if debug:
        cv2.destroyAllWindows()
    total_checked = len(frames_checked)
    bad_pct = round((bad/total_checked*100) if total_checked else 0,2)
    aggregated = {"total_frames": total, "frames_analyzed": total_checked, "bad_frames": bad, "bad_percentage": bad_pct}
    suggestions = []
    for f in frames_checked:
        s = f.get("suggestions", [])
        for item in s:
            if item not in suggestions:
                suggestions.append(item)
    aggregated["suggestions"] = suggestions
    aggregated["frames"] = frames_checked[:10]
    return aggregated
