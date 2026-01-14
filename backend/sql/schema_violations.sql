--- Schema for tracking violations related to containers and subscribers
CREATE TABLE IF NOT EXISTS violations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  container_id INT NULL,
  subscriber_id INT NULL,
  type VARCHAR(80) NOT NULL,
  status ENUM('open','in_review','closed') NOT NULL DEFAULT 'open',
  severity ENUM('low','medium','high') NOT NULL DEFAULT 'medium',
  notes TEXT,
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP NULL,
  FOREIGN KEY (container_id) REFERENCES containers(id) ON DELETE SET NULL,
  FOREIGN KEY (subscriber_id) REFERENCES subscribers(id) ON DELETE SET NULL
);

-- sample for violations
INSERT INTO violations (container_id, type, status, severity, notes)
VALUES
(1, 'overflow', 'open', 'high', 'Контейнерът прелива.'),
(4, 'damage', 'in_review', 'medium', 'Счупен капак'),
(7, 'missing', 'open', 'high', 'Контейнерът е липсващ.');
