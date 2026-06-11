# Smart Dustbin Project

A comprehensive biometric-enabled smart dustbin system that integrates hardware sensors, web interface, and backend services.

## Project Structure

### frontend/
Website UI for the smart dustbin system
- `index.html` - Main HTML file
- `style.css` - Styling
- `script.js` - Frontend logic
- `assets/` - Images, icons, and other media

### backend/
Server and API (Node.js)
- `server.js` - Main server file
- `routes/` - API endpoints
- `models/` - Database models
- `database/` - Database configuration

### hardware/
Dustbin system hardware code
- `arduino/` - Arduino microcontroller code
- `raspberry_pi/` - Raspberry Pi implementation (if applicable)
- `sensors/` - Weight sensor and related sensor code
- `biometric/` - Fingerprint sensor and biometric authentication

### integration/
Integration layer connecting hardware and software
- `api_calls.js` - JavaScript API calls
- `serial_comm.py` - Serial communication with hardware

### docs/
Documentation and presentation files
- `report.docx` - Project report
- `ppt.pptx` - Presentation
- `diagrams/` - Architecture and design diagrams

## Getting Started

1. Set up the frontend in the `frontend/` directory
2. Configure the backend server in the `backend/` directory
3. Upload hardware code to Arduino/Raspberry Pi from `hardware/`
4. Implement integration between hardware and web services
5. Refer to documentation in `docs/` for detailed guides

## Features

- Biometric authentication (fingerprint sensor)
- Weight-based capacity monitoring
- Real-time data display
- API integration for hardware communication
- Web-based dashboard

---

**Last Updated:** April 2026
