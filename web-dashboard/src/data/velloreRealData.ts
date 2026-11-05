/**
 * VELLORE DEMO DATA
 * REAL_USER_LOCATIONS: map beacons used when Supabase isn't configured.
 * REAL_USER_PROFILES: details shown in MapView's right-click user popup.
 * PATROL_ROUTES: patrol lines MapView draws on the map.
 */

// Real-time user locations (4 active users for clean display - like Google Maps)
export const REAL_USER_LOCATIONS = [
    {
        user_id: '70c2662c-3850-42d8-9a4f-0114099b244d',
        latitude: 12.9724,
        longitude: 79.1551,
        speed: 0.5,
        heading: 45,
        accuracy: 10,
        updated_at: new Date().toISOString(),
        battery_level: 85,
        is_sos_active: true,
        zone_status: 'danger'
    },
    {
        user_id: 'a8f3c2d1-4b5e-6c7d-8e9f-0a1b2c3d4e5f',
        latitude: 12.9692,
        longitude: 79.1559,
        speed: 1.2,
        heading: 120,
        accuracy: 8,
        updated_at: new Date().toISOString(),
        battery_level: 45,
        is_sos_active: false,
        zone_status: 'warning'
    },
    {
        user_id: 'b9e4d3c2-5c6d-7e8f-9a0b-1c2d3e4f5a6b',
        latitude: 12.9680,
        longitude: 79.1570,
        speed: 0.8,
        heading: 90,
        accuracy: 12,
        updated_at: new Date().toISOString(),
        battery_level: 92,
        is_sos_active: false,
        zone_status: 'danger'
    },
    {
        user_id: 'c0f5e4d3-6d7e-8f9a-0b1c-2d3e4f5a6b7c',
        latitude: 12.9700,
        longitude: 79.1545,
        speed: 2.5,
        heading: 180,
        accuracy: 15,
        updated_at: new Date().toISOString(),
        battery_level: 68,
        is_sos_active: false,
        zone_status: 'safe'
    }
];

// User profiles with real data (4 users)
export const REAL_USER_PROFILES = [
    {
        user_id: '70c2662c-3850-42d8-9a4f-0114099b244d',
        name: 'Priya Sharma',
        phone: '+91 98765 12345',
        email: 'priya.sharma@vit.ac.in',
        emergencyContact: '+91 98765 54321',
        registeredAt: '2024-01-01',
        totalAlerts: 3,
        sosActivations: 1
    },
    {
        user_id: 'a8f3c2d1-4b5e-6c7d-8e9f-0a1b2c3d4e5f',
        name: 'Anjali Reddy',
        phone: '+91 98765 12346',
        email: 'anjali.reddy@vit.ac.in',
        emergencyContact: '+91 98765 54322',
        registeredAt: '2024-01-05',
        totalAlerts: 2,
        sosActivations: 1
    },
    {
        user_id: 'b9e4d3c2-5c6d-7e8f-9a0b-1c2d3e4f5a6b',
        name: 'Sneha Patel',
        phone: '+91 98765 12347',
        email: 'sneha.patel@vit.ac.in',
        emergencyContact: '+91 98765 54323',
        registeredAt: '2024-01-10',
        totalAlerts: 1,
        sosActivations: 0
    },
    {
        user_id: 'c0f5e4d3-6d7e-8f9a-0b1c-2d3e4f5a6b7c',
        name: 'Divya Kumar',
        phone: '+91 98765 12348',
        email: 'divya.kumar@vit.ac.in',
        emergencyContact: '+91 98765 54324',
        registeredAt: '2024-01-12',
        totalAlerts: 1,
        sosActivations: 0
    }
];

// Mock Patrol Routes (Lines on Map)
export const PATROL_ROUTES = [
    {
        id: 'route-001',
        name: 'Katpadi Station Patrol',
        officer: 'Officer Nikhil Kumar',
        color: '#06B6D4', // Cyan
        coordinates: [
            [79.1551, 12.9724], // Start at Katpadi Station
            [79.1559, 12.9700],
            [79.1570, 12.9680],
            [79.1545, 12.9692],
            [79.1551, 12.9724]  // Back to start
        ]
    },
    {
        id: 'route-002',
        name: 'VIT Campus Patrol',
        officer: 'Officer Ravi Singh',
        color: '#8B5CF6', // Purple
        coordinates: [
            [79.1559, 12.9692], // VIT Main Gate
            [79.1580, 12.9700],
            [79.1600, 12.9680],
            [79.1580, 12.9660],
            [79.1559, 12.9692]  // Back to start
        ]
    },
    {
        id: 'route-003',
        name: 'Green Circle Patrol',
        officer: 'Officer Priya Menon',
        color: '#F59E0B', // Amber
        coordinates: [
            [79.1570, 12.9680], // Green Circle
            [79.1550, 12.9660],
            [79.1530, 12.9680],
            [79.1550, 12.9700],
            [79.1570, 12.9680]  // Back to start
        ]
    }
];
