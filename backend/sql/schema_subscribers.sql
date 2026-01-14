-- Registry for households/businesses (subscribers)
CREATE TABLE IF NOT EXISTS subscribers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  type ENUM('household','business') NOT NULL,
  name VARCHAR(200) NOT NULL,
  contact_person VARCHAR(120),
  contact_phone VARCHAR(64),
  contact_email VARCHAR(160),
  address_id INT NOT NULL,
  container_id INT NULL,
  contract_volume_liters INT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (address_id) REFERENCES addresses(id) ON DELETE CASCADE,
  FOREIGN KEY (container_id) REFERENCES containers(id) ON DELETE SET NULL
);
-- Sample data for subscribers
INSERT INTO subscribers (type, name, contact_person, contact_phone, contact_email, address_id, container_id, contract_volume_liters, notes) VALUES
('household', 'Сем. Иванови', 'Иван Иванов', '+359888111222', 'ivanovi@example.com', 1, 1, 240, 'Стандартен абонамент'),
('business', 'Cafe Central', 'Мария Петрова', '+359888333444', 'cafe@example.com', 6, 6, 1100, 'Повишен обем през уикенда'),
('business', 'IT Hub Ltd', 'Д. Георгиев', '+359888555666', 'office@ithub.bg', 3, 3, 660, 'Смесени отпадъци, разделно събиране');
