-- Script pour créer un utilisateur test
-- Password: "password123" (hash bcrypt)

USE e_constat_db;

-- Créer un utilisateur test
INSERT INTO users (
    id, 
    matricule, 
    full_name, 
    email,
    password_hash, 
    role, 
    is_active,
    created_at,
    updated_at
) VALUES (
    UUID(),
    'TEST123',
    'Agent Test',
    'test@securite-routiere.ci',
    '$2b$10$0eObn5TSD/UTyiJWttHLxfPcCJvzl03HOflk8WHOhq.6Rt',
    'OFFICER',
    TRUE,
    NOW(),
    NOW()
);

-- Vérifier la création
SELECT matricule, full_name, role FROM users WHERE matricule = 'TEST123';
