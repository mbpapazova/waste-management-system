-- Schema for tracking container status history
CREATE TABLE IF NOT EXISTS container_status_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  container_id INT NOT NULL,
  status ENUM('ok','damaged','missing','maintenance') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (container_id) REFERENCES containers(id) ON DELETE CASCADE
);
