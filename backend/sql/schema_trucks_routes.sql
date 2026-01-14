-- Schema for trucks and routes management

CREATE TABLE IF NOT EXISTS trucks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  plate VARCHAR(32) NOT NULL,
  capacity_kg INT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS routes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  route_date DATE NOT NULL,
  truck_id INT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'planned',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (truck_id) REFERENCES trucks(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS route_stops (
  id INT AUTO_INCREMENT PRIMARY KEY,
  route_id INT NOT NULL,
  container_id INT NOT NULL,
  sequence INT NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'planned',
  planned_time DATETIME NULL,
  completed_time DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE,
  FOREIGN KEY (container_id) REFERENCES containers(id) ON DELETE CASCADE
);

-- sample data for trucks and routes
INSERT INTO trucks (name, plate, capacity_kg, status) VALUES
('Truck 1', 'CA1234AB', 5000, 'active'),
('Truck 2', 'CB9876CD', 7000, 'active');

INSERT INTO routes (name, route_date, truck_id, status) VALUES
('Route Monday', CURDATE(), 1, 'planned'),
('Route Backup', CURDATE(), 2, 'planned');

INSERT INTO route_stops (route_id, container_id, sequence, status)
VALUES
(1, 1, 1, 'planned'),
(1, 2, 2, 'planned'),
(1, 3, 3, 'planned');
