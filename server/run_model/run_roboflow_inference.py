from traceback import print_tb
import requests
import cv2
import numpy as np
import os
import sys
import json

# Roboflow API details
API_KEY = "Ors1go2jZE9GzqB5JNKw"
ENDPOINT = "the_pilot_2/1"
BASE_URL = f"https://detect.roboflow.com/{ENDPOINT}"
# the_pilot_2-xbyjk/4  my model
# the_pilot_2-xbyjk/1
# Ors1go2jZE9GzqB5JNKw -> api key

# the_pilot_2-3eczl/5 -> good
# kGlJ3fEB5YNBJG1blSrg -> api_key

# the_pilot_2/1 ->  online
# Ors1go2jZE9GzqB5JNKw online -> api key

# Accept input and output image paths as arguments
if len(sys.argv) >= 3:
    INPUT_IMAGE = sys.argv[1]
    OUTPUT_IMAGE = sys.argv[2]
else:
    INPUT_IMAGE = "uploads/input.jpg"
    # Generate output image name by adding '_output' before the extension
    input_base = os.path.basename(INPUT_IMAGE)
    input_name, input_ext = os.path.splitext(input_base)
    OUTPUT_IMAGE = f"results/{input_name}_output{input_ext}"

# Read the image
image = cv2.imread(INPUT_IMAGE)
if image is None:
    raise FileNotFoundError(f"Input image {INPUT_IMAGE} not found.")
_, img_encoded = cv2.imencode(".jpg", image)

# Send image to Roboflow
response = requests.post(
    BASE_URL,
    params={"api_key": API_KEY},
    files={"file": img_encoded.tobytes()},
)
response.raise_for_status()
data = response.json()

# Draw bounding boxes and masks
for pred in data.get("predictions", []):
    # Draw bounding box
    x1, y1 = int(pred["x"] - pred["width"] / 2), int(pred["y"] - pred["height"] / 2)
    x2, y2 = int(pred["x"] + pred["width"] / 2), int(pred["y"] + pred["height"] / 2)
    label = pred.get("class", "")
    # Set color based on label
    if label.lower() == "floor":
        box_color = (0, 0, 255)  # Red in BGR
    elif label.lower() == "wall":
        box_color = (0, 255, 0)  # Green in BGR
    else:
        box_color = (0, 255, 0)  # Default to green
    cv2.rectangle(image, (x1, y1), (x2, y2), box_color, 2)
    conf = pred.get("confidence", 0)
    cv2.putText(
        image,
        f"{label} {conf:.2f}",
        (x1, y1 - 10),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.5,
        box_color,
        2,
    )
    # Draw mask if available
    if "mask" in pred and pred["mask"]:
        mask_url = pred["mask"]
        mask_resp = requests.get(mask_url)
        mask_arr = np.frombuffer(mask_resp.content, np.uint8)
        mask_img = cv2.imdecode(mask_arr, cv2.IMREAD_GRAYSCALE)
        if mask_img is not None:
            mask_img = cv2.resize(mask_img, (x2 - x1, y2 - y1))
            colored_mask = np.zeros_like(image[y1:y2, x1:x2])
            colored_mask[mask_img > 127] = [0, 0, 255]  # Red overlay
            overlay = image[y1:y2, x1:x2]
            cv2.addWeighted(colored_mask, 0.5, overlay, 0.5, 0, overlay)

# Save the output image
cv2.imwrite(OUTPUT_IMAGE, image)
# print(data)
print(json.dumps(data), flush=True)
