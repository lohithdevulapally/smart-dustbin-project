// Fingerprint Sensor Code
// Biometric authentication for dustbin access control

#include <Adafruit_Fingerprint.h>
#include <SoftwareSerial.h>

// Software serial pins (RX, TX)
const int RX_PIN = 10;
const int TX_PIN = 11;

// Create software serial for fingerprint sensor
SoftwareSerial fingerSerial(RX_PIN, TX_PIN);

// Initialize fingerprint sensor
Adafruit_Fingerprint finger = Adafruit_Fingerprint(&fingerSerial);

// Access control pins
const int UNLOCK_PIN = 8;
const int BUZZER_PIN = 3;
const int LED_GRANTED = 12;
const int LED_DENIED = 5;

// Variables
uint8_t id;
uint8_t accessAttempts = 0;
const uint8_t MAX_ATTEMPTS = 3;
const uint16_t UNLOCK_DURATION = 5000; // 5 seconds

void setup() {
    Serial.begin(9600);
    fingerSerial.begin(57600); // Fingerprint sensor baud rate
    
    // Initialize pins
    pinMode(UNLOCK_PIN, OUTPUT);
    pinMode(BUZZER_PIN, OUTPUT);
    pinMode(LED_GRANTED, OUTPUT);
    pinMode(LED_DENIED, OUTPUT);
    
    // Test connection
    if (finger.verifyPassword()) {
        Serial.println("Fingerprint sensor initialized successfully");
    } else {
        Serial.println("ERROR: Could not connect to fingerprint sensor");
        while (1);
    }
    
    printMenu();
}

void loop() {
    // If serial input available, process command
    if (Serial.available()) {
        String command = Serial.readStringUntil('\n');
        processSerialCommand(command);
    }
    
    // Main authentication loop
    Serial.println("Waiting for fingerprint...");
    id = getFingerprintID();
    
    if (id != 0xFFFFFFFF) {
        authenticateUser(id);
    }
    
    delay(50);
}

// Get fingerprint ID
uint8_t getFingerprintID() {
    uint8_t p = finger.getImage();
    
    switch (p) {
        case FINGERPRINT_OK:
            Serial.println("Image captured");
            break;
        case FINGERPRINT_NOFINGER:
            return 0xFFFFFFFF; // No finger detected
        default:
            Serial.println("Error capturing image");
            return 0xFFFFFFFF;
    }
    
    p = finger.image2Tz(1);
    if (p != FINGERPRINT_OK) {
        Serial.println("Error converting image");
        return 0xFFFFFFFF;
    }
    
    p = finger.fingerFastSearch();
    if (p != FINGERPRINT_OK) {
        Serial.println("Fingerprint not found in database");
        return 0xFFFFFFFF;
    }
    
    Serial.print("Fingerprint ID: ");
    Serial.println(finger.fingerID);
    return finger.fingerID;
}

// Authenticate user
void authenticateUser(uint8_t fingerprintID) {
    Serial.print("User ID ");
    Serial.print(fingerprintID);
    Serial.println(" detected");
    
    // Check if authorized (IDs 1-10 authorized for demo)
    if (fingerprintID >= 1 && fingerprintID <= 10) {
        grantAccess(fingerprintID);
    } else {
        denyAccess(fingerprintID);
    }
    
    delay(1000);
}

// Grant access
void grantAccess(uint8_t userID) {
    Serial.println("ACCESS GRANTED");
    digitalWrite(LED_GRANTED, HIGH);
    digitalWrite(UNLOCK_PIN, HIGH);
    
    // Unlock tone
    tone(BUZZER_PIN, 2000, 100);
    delay(100);
    tone(BUZZER_PIN, 2500, 100);
    
    // Keep unlocked for duration
    delay(UNLOCK_DURATION);
    
    // Lock dustbin
    digitalWrite(UNLOCK_PIN, LOW);
    digitalWrite(LED_GRANTED, LOW);
    
    Serial.println("Dustbin locked");
    accessAttempts = 0; // Reset attempts
}

// Deny access
void denyAccess(uint8_t userID) {
    Serial.println("ACCESS DENIED");
    digitalWrite(LED_DENIED, HIGH);
    
    // Denial tone
    tone(BUZZER_PIN, 500);
    delay(500);
    noTone(BUZZER_PIN);
    delay(100);
    tone(BUZZER_PIN, 500);
    delay(500);
    noTone(BUZZER_PIN);
    
    digitalWrite(LED_DENIED, LOW);
    
    accessAttempts++;
    if (accessAttempts >= MAX_ATTEMPTS) {
        Serial.println("Too many failed attempts. System locked.");
        delay(10000); // Lock system for 10 seconds
        accessAttempts = 0;
    }
}

// Enroll new fingerprint
void enrollFinger(uint8_t id) {
    Serial.print("Enrolling ID ");
    Serial.println(id);
    Serial.println("Place finger...");
    
    while (finger.getImage() != FINGERPRINT_OK);
    finger.image2Tz(1);
    
    Serial.println("Place same finger again...");
    while (finger.getImage() != FINGERPRINT_OK);
    finger.image2Tz(2);
    
    if (finger.createModel() == FINGERPRINT_OK) {
        finger.storeModel(id);
        Serial.print("Fingerprint enrolled as ID ");
        Serial.println(id);
    }
}

// Process serial commands
void processSerialCommand(String command) {
    command.trim();
    
    if (command.startsWith("ENROLL:")) {
        uint8_t id = command.substring(7).toInt();
        enrollFinger(id);
    } 
    else if (command == "COUNT") {
        Serial.print("Total enrolled: ");
        Serial.println(finger.templateCount);
    }
    else if (command == "DELETE_ALL") {
        finger.emptyDatabase();
        Serial.println("Database cleared");
    }
    else if (command == "HELP" || command == "MENU") {
        printMenu();
    }
}

// Print menu
void printMenu() {
    Serial.println("\n=== Fingerprint Authentication System ===");
    Serial.println("Commands:");
    Serial.println("  ENROLL:<ID> - Enroll new fingerprint");
    Serial.println("  COUNT - Show enrolled fingerprints");
    Serial.println("  DELETE_ALL - Clear database");
    Serial.println("  MENU - Show this menu");
    Serial.println("=========================================\n");
}
