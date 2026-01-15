# 🎮 GMetri Dash – Hand Control

**GMetri Dash – Hand Control** is a browser-based endless runner game inspired by Geometry Dash, but with a twist:  
🖐️ **You control the game using real hand gestures via your webcam.**

Jump, dodge obstacles, and restart the game using simple hand movements powered by **MediaPipe Hands**.

---

## 🚀 Features

- 🏃 Endless runner gameplay
- 🖐️ Real-time hand gesture control
- 📷 Webcam-based hand tracking
- 🎯 Dynamic obstacle spawning
- 💀 Game Over & Restart with gestures
- 🖥️ Responsive fullscreen canvas

---

## 🕹️ Controls (Hand Gestures)

| Gesture                   | Action                    |
| ------------------------- | ------------------------- |
| ✋ Open hand (3+ fingers) | Jump                      |
| 👍 Thumb up (only thumb)  | Restart (after Game Over) |
| ❌ No hand detected       | No action                 |

---

## 🛠️ Technologies Used

- HTML
- avaScript
- CSS
- MediaPipe Hands
- Webcam API

---

## 🧠 How It Works

- MediaPipe detects 21 hand landmarks
- Finger states are calculated using landmark positions
- Gestures are mapped to game actions:
  - Jump (using at least 3 open fingers)
  - Restart (thumb)
- The game loop runs using `requestAnimationFrame`

---

## 🌱 Future Improvements

- Difficulty scaling
- Gesture calibration
- Mobile support
- Sound effects & music
- High score system

---

## 📜 License

This project is open-source and free to use for learning and personal projects.

---

## 🙌 Credits

- MediaPipe by Google
- Inspired by Geometry Dash
