# run_fall_webcam.py
from utils.detect_fall import process_webcam

if __name__ == "__main__":
    process_webcam(gui=True, debug=True)
