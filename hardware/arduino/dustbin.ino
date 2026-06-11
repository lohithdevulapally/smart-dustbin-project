// Smart Dustbin Arduino Code
// Controls lid movement, sensors, and communication

#include <Wire.h>
#include <Servo.h>
#include <HX711.h> // Load cell library

// Pin definitions
const int SERVO_PIN = 9;
const int MOTION_SENSOR_PIN = 2;
const int BUZZER_PIN = 3;
const int LED_PIN = 13;

// Load cell pins (weight sensor)
const int LOADCELL_DOUT_PIN = 4;
const int LOADCELL_SCK_PIN = 5;

// Initialize components
Servo lidServo;
HX711 scale;

// Variables
boolean dustbinLocked = true;
int capacity = 0;
int maxCapacity = 100;

void setup() {
    // Initialize serial communication
    Serial.begin(9600);
    
    // Initialize servo
    lidServo.attach(SERVO_PIN);
    lockLid(); // Start with locked lid
    
    // Initialize sensors
    pinMode(MOTION_SENSOR_PIN, INPUT);
    pinMode(BUZZER_PIN, OUTPUT);
    pinMode(LED_PIN, OUTPUT);
    
    // Initialize load cell (weight sensor)
    scale.begin(LOADCELL_DOUT_PIN, LOADCELL_SCK_PIN);
    scale.set_scale(2280.f); // Calibration value
    scale.tare(); // Reset scale to zero
    
    // Initialize motion sensor interrupt
    attachInterrupt(digitalPinToInterrupt(MOTION_SENSOR_PIN), motionDetected, RISING);
    
    digitalWrite(LED_PIN, HIGH); // System ready indicator
    Serial.println("Smart Dustbin System Initialized");
}

void loop() {
    // Check weight and update capacity
    updateCapacity();
    
    // Monitor serial commands
    if (Serial.available()) {
        String command = Serial.readStringUntil('\n');
        processCommand(command);
    }
    
    // Check if dustbin is full
    if (capacity >= maxCapacity) {
        alertFull();
    }
    
    delay(1000); // Update every 1 second
}

// Calculate dustbin capacity based on weight
void updateCapacity() {
    if (scale.is_ready()) {
        float weight = scale.get_units(10); // Average 10 readings
        capacity = (weight / maxCapacity) * 100;
        capacity = constrain(capacity, 0, 100);
        
        // Send data to serial
        Serial.print("CAPACITY:");
        Serial.println(capacity);
    }
}

// Unlock the dustbin lid
void unlockLid() {
    lidServo.write(90); // Open position
    dustbinLocked = false;
    digitalWrite(LED_PIN, LOW);
    Serial.println("LID_UNLOCKED");
}

// Lock the dustbin lid
void lockLid() {
    lidServo.write(0); // Closed position
    dustbinLocked = true;
    digitalWrite(LED_PIN, HIGH);
    Serial.println("LID_LOCKED");
}

// Motion sensor interrupt handler
void motionDetected() {
    if (!dustbinLocked) {
        Serial.println("MOTION_DETECTED");
    }
}

// Alert when dustbin is full
void alertFull() {
    tone(BUZZER_PIN, 1000); // 1kHz tone
    delay(500);
    noTone(BUZZER_PIN);
    Serial.println("DUSTBIN_FULL");
}

// Process commands from serial
void processCommand(String command) {
    command.trim();
    
    if (command == "UNLOCK") {
        unlockLid();
    } 
    else if (command == "LOCK") {
        lockLid();
    } 
    else if (command == "STATUS") {
        Serial.print("STATUS:");
        Serial.print(dustbinLocked ? "LOCKED" : "UNLOCKED");
        Serial.print(",CAPACITY:");
        Serial.println(capacity);
    }
    else if (command == "RESET") {
        scale.tare();
        Serial.println("SCALE_RESET");
    }
}
