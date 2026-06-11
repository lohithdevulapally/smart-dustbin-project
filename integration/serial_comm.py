"""
Serial Communication Module
Handles communication between hardware (Arduino) and software
"""

import serial
import time
import logging
from threading import Thread
from queue import Queue

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


class SerialCommunicator:
    """Handle serial communication with Arduino/hardware"""
    
    def __init__(self, port='COM3', baudrate=9600, timeout=1):
        """
        Initialize serial connection
        
        Args:
            port: Serial port (e.g., 'COM3' on Windows, '/dev/ttyUSB0' on Linux)
            baudrate: Baud rate (default 9600 for Arduino)
            timeout: Read timeout in seconds
        """
        self.port = port
        self.baudrate = baudrate
        self.timeout = timeout
        self.serial_conn = None
        self.data_queue = Queue()
        self.running = False
        self.listener_thread = None
        
    def connect(self):
        """Establish serial connection"""
        try:
            self.serial_conn = serial.Serial(
                port=self.port,
                baudrate=self.baudrate,
                timeout=self.timeout
            )
            time.sleep(2)  # Wait for Arduino to reset
            logger.info(f"Connected to {self.port} at {self.baudrate} baud")
            return True
        except serial.SerialException as e:
            logger.error(f"Connection error: {e}")
            return False
    
    def disconnect(self):
        """Close serial connection"""
        if self.serial_conn and self.serial_conn.is_open:
            self.running = False
            if self.listener_thread:
                self.listener_thread.join(timeout=2)
            self.serial_conn.close()
            logger.info("Serial connection closed")
    
    def send_command(self, command):
        """Send command to Arduino"""
        if not self.serial_conn or not self.serial_conn.is_open:
            logger.error("Serial connection not open")
            return False
        
        try:
            self.serial_conn.write((command + '\n').encode())
            logger.info(f"Sent: {command}")
            return True
        except Exception as e:
            logger.error(f"Send error: {e}")
            return False
    
    def read_data(self):
        """Read single line from serial"""
        if not self.serial_conn or not self.serial_conn.is_open:
            return None
        
        try:
            if self.serial_conn.in_waiting:
                data = self.serial_conn.readline().decode().strip()
                if data:
                    logger.info(f"Received: {data}")
                    return data
        except Exception as e:
            logger.error(f"Read error: {e}")
        
        return None
    
    def start_listening(self):
        """Start background listener thread"""
        if self.running:
            logger.warning("Listener already running")
            return
        
        self.running = True
        self.listener_thread = Thread(target=self._listener_loop, daemon=True)
        self.listener_thread.start()
        logger.info("Serial listener started")
    
    def _listener_loop(self):
        """Background listener loop"""
        while self.running:
            data = self.read_data()
            if data:
                self.data_queue.put(data)
            time.sleep(0.1)
    
    def get_data(self, blocking=True, timeout=None):
        """Get data from queue"""
        try:
            return self.data_queue.get(blocking=blocking, timeout=timeout)
        except:
            return None
    
    def unlock_lid(self):
        """Send unlock command"""
        return self.send_command("UNLOCK")
    
    def lock_lid(self):
        """Send lock command"""
        return self.send_command("LOCK")
    
    def get_status(self):
        """Request status from hardware"""
        self.send_command("STATUS")
        return self.get_data(timeout=2)
    
    def reset_scale(self):
        """Reset weight sensor scale"""
        return self.send_command("RESET")
    
    def get_capacity(self):
        """Get dustbin capacity"""
        # Continuously read until capacity data received
        while True:
            data = self.get_data(timeout=1)
            if data and data.startswith("CAPACITY:"):
                capacity = int(data.split(":")[1])
                return capacity
            if not data:
                break
        return None


# Example usage and integration
def main():
    """Demo usage"""
    
    # Initialize communicator
    comm = SerialCommunicator(port='COM3', baudrate=9600)
    
    # Connect to Arduino
    if not comm.connect():
        logger.error("Failed to connect")
        return
    
    # Start listening to hardware data
    comm.start_listening()
    
    try:
        # Get initial status
        status = comm.get_status()
        logger.info(f"System Status: {status}")
        
        # Unlock dustbin
        comm.unlock_lid()
        time.sleep(3)
        
        # Lock dustbin
        comm.lock_lid()
        
        # Get capacity
        time.sleep(1)
        capacity = comm.get_capacity()
        logger.info(f"Dustbin Capacity: {capacity}%")
        
        # Monitor for 10 seconds
        for _ in range(10):
            data = comm.get_data(timeout=1)
            if data:
                logger.info(f"Data: {data}")
            time.sleep(1)
    
    except Exception as e:
        logger.error(f"Error: {e}")
    
    finally:
        comm.disconnect()


if __name__ == "__main__":
    main()
