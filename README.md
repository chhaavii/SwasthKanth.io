# Oral Pre-Cancer Screening System

A real-time AI-powered web application for oral pre-cancer screening using laptop webcam. This application provides a user-friendly interface for capturing oral cavity images and analyzing them for potential abnormalities.

## Features

### Core Functionality
- **Patient Details Form**: Collect basic patient information (name, age, tobacco use)
- **Live Camera Feed**: Real-time webcam access with mouth-shaped overlay guide
- **AI Analysis**: Simulated detection of oral lesions with confidence scores
- **Risk Classification**: Color-coded risk levels (Green/Yellow/Red)
- **PDF Reports**: Generate comprehensive screening reports

### Camera Features
- Webcam integration with browser permissions
- Semi-transparent mouth-shaped overlay guide for proper alignment
- Image capture functionality
- Real-time video display

### AI Integration
- Placeholder AI model simulation (TensorFlow.js/ONNX.js ready)
- Detection of white/red patches and lesions
- Bounding box visualization on captured images
- Confidence scoring for each detection

### Risk Classification
- **GREEN (Healthy)**: No visible abnormalities
- **YELLOW (Pre-cancer)**: Possible pre-cancerous lesion detected  
- **RED (High Risk)**: High-risk lesion detected

### Demo Mode
- Sample oral cavity images for testing
- Image upload functionality
- Three demo scenarios (Normal, Mild Lesion, Severe Lesion)

### Additional Features
- Tobacco user warning popup for high-risk cases
- Responsive medical-style UI
- High contrast colors for accessibility
- Large buttons for ease of use

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **UI Framework**: Tailwind CSS
- **PDF Generation**: jsPDF
- **Icons**: Font Awesome
- **Camera API**: WebRTC getUserMedia
- **Canvas**: HTML5 Canvas for overlays and annotations

## Installation & Setup

### Prerequisites
- Modern web browser with JavaScript enabled
- Webcam access (for live capture mode)
- Local web server (recommended)

### Quick Start

1. **Download/Clone the files**
   ```bash
   # If using git
   git clone <repository-url>
   cd oral-cancer-screening
   ```

2. **Start a local server**
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using Node.js
   npx http-server
   
   # Or use any local server of your choice
   ```

3. **Open in browser**
   ```
   http://localhost:8000
   ```

### File Structure
```
oral-cancer-screening/
|-- index.html          # Main application HTML
|-- app.js              # JavaScript application logic
|-- README.md           # Documentation
```

## Usage Instructions

### 1. Patient Registration
- Enter patient name and age
- Select tobacco use status (Yes/No)
- All fields are required before image capture

### 2. Image Capture Options

#### Option A: Live Camera
- Click "Start Camera" to activate webcam
- Position oral cavity within the blue guide overlay
- Click "Capture Image" when properly aligned

#### Option B: Demo Mode
- Click "Use Sample Images" to show demo options
- Select from three sample scenarios:
  - Normal Oral Cavity
  - Mild Lesion (Yellow risk)
  - Severe Lesion (Red risk)

#### Option C: Image Upload
- Click "Upload Image" to select a local image file
- Supported formats: JPG, PNG, GIF

### 3. Analysis Process
- Image is automatically analyzed after capture
- Loading modal shows during processing
- Results display with:
  - Risk level (color-coded)
  - Confidence percentage
  - Detected abnormalities
  - Medical recommendations

### 4. Report Generation
- Click "Generate PDF Report" after analysis
- Report includes:
  - Patient information
  - Analysis results
  - Captured image with annotations
  - Medical recommendations
  - Timestamp

### 5. New Screening
- Click "New Screening" to reset the application
- Clears all data and prepares for next patient

## Risk Classification Details

### GREEN - Healthy
- **Confidence**: 90-100%
- **Message**: "No visible abnormalities"
- **Recommendation**: Continue regular oral hygiene and routine check-ups

### YELLOW - Pre-cancer
- **Confidence**: 60-89%
- **Message**: "Possible pre-cancerous lesion detected"
- **Recommendation**: Consult healthcare professional for further evaluation

### RED - High Risk
- **Confidence**: 70-95%
- **Message**: "High-risk lesion detected"
- **Recommendation**: Immediate medical consultation recommended

## Browser Compatibility

- **Chrome**: Full support
- **Firefox**: Full support
- **Safari**: Full support (iOS 11+)
- **Edge**: Full support

## Security & Privacy

- **Local Processing**: All image processing happens in the browser
- **No Data Transmission**: No images or patient data sent to external servers
- **Temporary Storage**: Data exists only during session
- **HIPAA Considerations**: Not for clinical use - demonstration purposes only

## Technical Implementation

### Camera Integration
```javascript
// WebRTC getUserMedia API
navigator.mediaDevices.getUserMedia({ 
    video: { 
        width: { ideal: 640 },
        height: { ideal: 480 }
    } 
});
```

### Canvas Overlay System
- Dynamic mouth-shaped guide rendering
- Real-time coordinate alignment
- Semi-transparent visual feedback

### AI Model Integration (Ready for Real Models)
```javascript
// Placeholder for TensorFlow.js integration
// async function loadModel() {
//     const model = await tf.loadLayersModel('model.json');
//     return model;
// }
```

### PDF Report Generation
- jsPDF library integration
- Dynamic content insertion
- Image embedding capabilities

## Future Enhancements

### AI Model Integration
- Real TensorFlow.js/ONNX.js model loading
- Custom trained oral lesion detection models
- Improved accuracy and confidence scoring

### Advanced Features
- Multi-angle image capture
- Historical comparison tracking
- Telemedicine integration
- Multi-language support

### Clinical Integration
- EMR system connectivity
- DICOM image support
- Clinical validation workflows

## Disclaimer

**IMPORTANT**: This application is for demonstration and educational purposes only. It is NOT a certified medical device and should NOT be used for actual medical diagnosis. Always consult qualified healthcare professionals for medical diagnosis and treatment.

## License

This project is provided as-is for educational and demonstration purposes.

## Support

For technical issues or questions:
- Check browser console for error messages
- Ensure webcam permissions are granted
- Verify local server is running properly
- Test with different browsers if needed

---

**Version**: 1.0.0  
**Last Updated**: 2025  
**Platform**: Web Browser (Desktop/Laptop)
