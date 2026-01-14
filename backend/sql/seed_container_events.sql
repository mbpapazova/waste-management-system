USE waste_management;
-- Seed for container_events table
INSERT INTO container_events (container_id, event_type, value, notes, created_at, created_by) VALUES
(1,  'emptied',      82, 'Morning route',        NOW() - INTERVAL 1 DAY, NULL),
(2,  'emptied',      67, 'Regular pickup',       NOW() - INTERVAL 1 DAY, NULL),
(3,  'emptied',      90, 'Full bin',             NOW() - INTERVAL 2 DAY, NULL),
(4,  'emptied',      55, 'Light load',           NOW() - INTERVAL 2 DAY, NULL),
(5,  'emptied',      73, 'Regular pickup',       NOW() - INTERVAL 3 DAY, NULL),
(6,  'emptied',      88, 'Peak day',             NOW() - INTERVAL 3 DAY, NULL),
(7,  'emptied',      64, 'Regular pickup',       NOW() - INTERVAL 4 DAY, NULL),
(8,  'emptied',      79, 'Regular pickup',       NOW() - INTERVAL 4 DAY, NULL),
(9,  'emptied',      92, 'Overflow risk',        NOW() - INTERVAL 5 DAY, NULL),
(10, 'emptied',      58, 'Light load',           NOW() - INTERVAL 5 DAY, NULL),
(11, 'emptied',      84, 'Morning route',        NOW() - INTERVAL 6 DAY, NULL),
(12, 'emptied',      71, 'Regular pickup',       NOW() - INTERVAL 6 DAY, NULL),
(13, 'emptied',      87, 'High usage',           NOW() - INTERVAL 7 DAY, NULL),
(14, 'emptied',      63, 'Regular pickup',       NOW() - INTERVAL 7 DAY, NULL),
(15, 'emptied',      76, 'Regular pickup',       NOW() - INTERVAL 7 DAY, NULL);

-- Some maintenance and moved events
INSERT INTO container_events (container_id, event_type, value, notes, created_at, created_by) VALUES
(4,  'maintenance',  NULL, 'Wheel repair',       NOW() - INTERVAL 8 DAY, NULL),
(7,  'moved',        NULL, 'Moved near school',  NOW() - INTERVAL 9 DAY, NULL),
(13, 'maintenance',  NULL, 'Lid replaced',       NOW() - INTERVAL 10 DAY, NULL),
(2,  'moved',        NULL, 'Optimized position', NOW() - INTERVAL 12 DAY, NULL);

-- Some fill level updates
INSERT INTO container_events (container_id, event_type, value, notes, created_at, created_by) VALUES
(1,  'fill_update',  45, 'No pickup yet',        NOW() - INTERVAL 2 DAY + INTERVAL 3 HOUR, NULL),
(1,  'fill_update',  70, 'Afternoon check',      NOW() - INTERVAL 1 DAY + INTERVAL 5 HOUR, NULL),
(3,  'fill_update',  60, 'No pickup yet',        NOW() - INTERVAL 2 DAY + INTERVAL 2 HOUR, NULL),
(6,  'fill_update',  50, 'Steady usage',         NOW() - INTERVAL 3 DAY + INTERVAL 4 HOUR, NULL),
(9,  'fill_update',  85, 'Nearly full',          NOW() - INTERVAL 5 DAY + INTERVAL 6 HOUR, NULL),
(10, 'fill_update',  35, 'Low usage',            NOW() - INTERVAL 5 DAY + INTERVAL 3 HOUR, NULL);
