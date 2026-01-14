USE waste_management;

-- Seed for addresses table
INSERT INTO addresses (city, district, street, number, lat, lon) VALUES
('Sofia', 'Lozenets', 'Krum Popov', '10', 42.6760, 23.3210),
('Sofia', 'Dianabad', 'Nikola Gabrovski', '45', 42.6575, 23.3402),
('Sofia', 'Mladost 1', 'Andrey Lyapchev Blvd', '7', 42.6489, 23.3785),
('Sofia', 'Ovcha Kupel', 'Naroden Geroy', '15', 42.6832, 23.2597),
('Sofia', 'Student City', 'Akad. Stefan Mladenov', '3', 42.6517, 23.3416),
('Sofia', 'Center', 'Vitosha Blvd', '100', 42.6881, 23.3181),
('Sofia', 'Hadji Dimitar', 'Panayot Volov', '25', 42.7089, 23.3497),
('Sofia', 'Slatina', 'Geo Milev', '60', 42.6807, 23.3694),
('Sofia', 'Reduta', 'Kosta Lulchev', '22', 42.6834, 23.3618),
('Sofia', 'Borovo', 'Todor Kableshkov', '85', 42.6670, 23.2875),
('Sofia', 'Nadezhda', 'Hristo Silyanov', '18', 42.7230, 23.2950),
('Sofia', 'Krasno Selo', 'Tsar Boris III Blvd', '130', 42.6800, 23.2890),
('Sofia', 'Lyulin 5', 'Dobrinova Skala', '12', 42.7142, 23.2675),
('Sofia', 'Banishora', 'Odrin', '50', 42.7115, 23.3120),
('Sofia', 'Vitosha', 'Simeonovsko Shose', '120', 42.6485, 23.3390);

-- Container seed data
INSERT INTO containers (code, type, capacity_liters, address_id, status, fill_level) VALUES
('SOF-001', 'mixed', 1100, 1, 'ok', 20),
('SOF-002', 'paper', 1100, 2, 'ok', 35),
('SOF-003', 'plastic', 1100, 3, 'ok', 10),
('SOF-004', 'glass', 1100, 4, 'damaged', 0),
('SOF-005', 'bio', 1100, 5, 'ok', 15),
('SOF-006', 'mixed', 1100, 6, 'ok', 40),
('SOF-007', 'paper', 1100, 7, 'missing', 0),
('SOF-008', 'plastic', 1100, 8, 'ok', 55),
('SOF-009', 'glass', 1100, 9, 'ok', 30),
('SOF-010', 'bio', 1100, 10, 'ok', 25),
('SOF-011', 'mixed', 1100, 11, 'ok', 45),
('SOF-012', 'paper', 1100, 12, 'ok', 50),
('SOF-013', 'plastic', 1100, 13, 'damaged', 0),
('SOF-014', 'glass', 1100, 14, 'ok', 12),
('SOF-015', 'bio', 1100, 15, 'ok', 18);
