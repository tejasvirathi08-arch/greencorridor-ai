"""Offline vehicle counting for the local training simulator."""
import argparse
import json
from pathlib import Path
from urllib.request import Request, urlopen
from getpass import getpass


def detect(weights, video):
    import cv2
    from ultralytics import YOLO
    model = YOLO(str(weights))
    stream = cv2.VideoCapture(video if isinstance(video, int) else str(video))
    try:
        index = 0
        while stream.isOpened() and (not isinstance(video, int) or index < 150):
            ok, frame = stream.read()
            if not ok:
                break
            if index % 15 == 0:
                result = model.predict(frame, conf=0.5, verbose=False, device="cpu")[0]
                yield [result.names[int(i)].lower() for i in result.boxes.cls.tolist()]
            index += 1
    finally:
        stream.release()


def publish(junction, density, port):
    def post(path, body, token=""):
        req = Request(f"http://127.0.0.1:{port}/{path}", json.dumps(body).encode(),
                      {"Content-Type": "application/json", "Authorization": "Bearer " + token})
        with urlopen(req, timeout=5) as response:
            return json.load(response)
    token = post("login", {"email": input("Training traffic ID: "), "password": getpass()})["token"]
    try:
        post("density", {"id": junction - 1, "density": density}, token)
    finally:
        post("logout", {}, token)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--video", type=Path)
    p.add_argument("--camera", type=int, help="Local USB camera index, sample 150 frames")
    p.add_argument("--weights", type=Path)
    p.add_argument("--sample", action="store_true")
    p.add_argument("--saturation", type=int, default=20)
    p.add_argument("--publish", type=int, choices=range(1, 9))
    p.add_argument("--port", type=int, default=3001)
    args = p.parse_args()
    if args.saturation <= 0:
        p.error("Saturation must be positive")
    if args.sample:
        frames = [["car", "bus", "person"], ["ambulance", "truck", "car", "bus"]]
    elif args.camera is not None and args.weights and args.weights.is_file():
        frames = detect(args.weights, args.camera)
    elif args.video and args.video.is_file() and args.weights and args.weights.is_file():
        frames = detect(args.weights, args.video)
    else:
        p.error("Provide local --video and trusted --weights or use --sample")
    values = []
    for labels in frames:
        count = sum(name in {"car", "truck", "bus", "motorcycle", "ambulance"} for name in labels)
        density = min(100, round(count * 100 / args.saturation))
        print(json.dumps(dict(vehicles=count, ambulances=labels.count("ambulance"), density=density)))
        values.append(density)
    if not values:
        p.error("No frames sampled")
    density = round(sum(values) / len(values))
    print(f"Mean occupancy proxy {density}%")
    if args.publish:
        publish(args.publish, density, args.port)
