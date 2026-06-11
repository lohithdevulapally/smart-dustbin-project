// Weight Sensor Code (HX711 Load Cell)
// Measures dustbin weight and calculates fill level

#include <HX711.h>

// HX711 Load Cell Amplifier pins
const int LOADCELL_DOUT_PIN = 6;  // Data Out
const int LOADCELL_SCK_PIN = 7;   // Serial Clock

// Calibration constant (adjust based on your load cell)
const float CALIBRATION_FACTOR = 2280.0; // Change this value during calibration
const float MAX_WEIGHT = 5000.0; // Maximum weight in grams

HX711 scale;
float currentWeight = 0.0;
float fillPercentage = 0.0;

void setup() {
    Serial.begin(9600);
    
    // Initialize load cell
    scale.begin(LOADCELL_DOUT_PIN, LOADCELL_SCK_PIN);
    
    // Set calibration factor
    scale.set_scale(CALIBRATION_FACTOR);
    
    // Tare (zero) the scale
    Serial.println("Taring scale...");
    scale.tare();
    delay(100);
    
    Serial.println("Weight Sensor Ready");
    printCalibrationInstructions();
}

void loop() {
    // Check if data is available
    if (scale.is_ready()) {
        // Read average of 10 measurements
        currentWeight = scale.get_units(10);
        
        // Ensure weight is not negative
        if (currentWeight < 0) {
            currentWeight = 0;
        }
        
        // Calculate fill percentage
        fillPercentage = (currentWeight / MAX_WEIGHT) * 100.0;
        if (fillPercentage > 100.0) {
            fillPercentage = 100.0;
        }
        
        // Print data
        Serial.print("Weight: ");
        Serial.print(currentWeight);
        Serial.print(" g | Fill Level: ");
        Serial.print(fillPercentage);
        Serial.println(" %");
        
        // Alert if full
        if (fillPercentage >= 90.0) {
            Serial.println("WARNING: Dustbin nearly full!");
        }
    } 
    else {
        Serial.println("HX711 not found.");
    }
    
    delay(1000); // Update every second
}

// Print calibration instructions
void printCalibrationInstructions() {
    Serial.println("\n=== Calibration Instructions ===");
    Serial.println("1. Place known weight on scale");
    Serial.println("2. Send weight value via serial");
    Serial.println("3. Formula: CALIBRATION_FACTOR = reading / known_weight");
    Serial.println("================================\n");
}

// Receive calibration data via serial
void serialEvent() {
    if (Serial.available() > 0) {
        String input = Serial.readStringUntil('\n');
        input.trim();
        
        if (input == "TARE") {
            scale.tare();
            Serial.println("Scale tared successfully");
        } 
        else if (input == "READ") {
            if (scale.is_ready()) {
                float reading = scale.read();
                Serial.print("Raw reading: ");
                Serial.println(reading);
            }
        }
        else if (input.startsWith("CALIBRATE:")) {
            float knownWeight = input.substring(10).toFloat();
            float reading = scale.read();
            float newCalibration = reading / knownWeight;
            Serial.print("New calibration factor: ");
            Serial.println(newCalibration);
        }
    }
}
