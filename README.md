# HoloMedAI

## AI-Powered Anatomy and Radiology Learning Platform

HoloMedAI is a production-ready medical education platform that combines interactive 3D anatomy visualization with advanced AI-driven X-ray analysis and a context-aware medical tutor.

### Features

- **Interactive 3D Skeleton**: Explore anatomy in 3D using React Three Fiber.
- **X-Ray Intelligence**: Upload X-rays and receive detailed educational analysis from Gemini 2.0 Flash.
- **AI Medical Tutor**: A context-aware chat system that understands your current study and provides clinical insights.
- **Medical HUD Dashboard**: Futuristic dashboard for tracking studies and learning progress.
- **PDF Export**: Generate polished medical reports for your analyses.

### Prerequisites

- **Python 3.11, 3.12, or 3.13**: **Mandatory.** The project requires a stable Python version. Python 3.11 is highly recommended for best compatibility.
- **Node.js 18+**: Required for the React frontend.
- **Gemini API Key**: Required for AI diagnostic features. Add this to your `.env` file.

### Setup & Startup

To launch the entire platform from a clean state, simply run:

```bash
scripts\start_all.bat
```

This automated script performs the following steps:
1.  Verifies Python 3.12 installation.
2.  Creates a clean virtual environment.
3.  Installs all Backend dependencies (FastAPI, Gemini, etc.).
4.  Installs all Frontend dependencies (React, Three.js, etc.).
5.  Starts the Backend and waits for a health check.
6.  Starts the Frontend and waits for accessibility.
7.  Automatically opens the application in your default browser at `http://localhost:5173`.

### Troubleshooting

- **Python 3.14 Error**: If you see an error regarding Python 3.14, delete the `backend\venv` folder and run `scripts\start_all.bat` again. The script is now designed to detect and use `py -3.12` specifically.
- **Port Conflicts**: Ensure ports 8000 (Backend) and 5173 (Frontend) are available.

### Technology Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Framer Motion, React Three Fiber.
- **Backend**: FastAPI, Python, Uvicorn.
- **AI**: Google Gemini API (2.0-flash).
- **Computer Vision**: OpenCV, Pillow, NumPy.
- **Reporting**: ReportLab.

### Troubleshooting

- **Missing API Key**: Ensure `.env` contains a valid `GEMINI_API_KEY`.
- **Port Conflicts**: Ensure ports 8000 and 5173 are not in use.
- **Python/Node**: Ensure you have Python 3.9+ and Node.js 18+ installed.

---

Built with precision for the next generation of medical professionals.
