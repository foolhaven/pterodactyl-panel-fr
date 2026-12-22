<?php

declare(strict_types=1);

// Traduction française (Pterodactyl Panel 2.0.0) — voir LICENSE.md pour la licence.
return [
    'permissions' => [
        'websocket_*' => 'Donne accès au websocket de ce serveur.',
        'control_console' => 'Permet à l’utilisateur d’envoyer des données à la console du serveur.',
        'control_start' => 'Permet à l’utilisateur de démarrer le serveur.',
        'control_stop' => 'Permet à l’utilisateur d’arrêter le serveur.',
        'control_restart' => 'Permet à l’utilisateur de redémarrer le serveur.',
        'control_kill' => 'Permet à l’utilisateur de tuer le processus du serveur.',
        'user_create' => 'Permet à l’utilisateur de créer des comptes utilisateurs pour le serveur.',
        'user_read' => 'Permet à l’utilisateur de voir les utilisateurs associés à ce serveur.',
        'user_update' => 'Permet à l’utilisateur de modifier les autres utilisateurs associés à ce serveur.',
        'user_delete' => 'Permet à l’utilisateur de supprimer les autres utilisateurs associés à ce serveur.',
        'file_create' => 'Permet à l’utilisateur de créer des fichiers et des dossiers.',
        'file_read' => 'Permet à l’utilisateur de voir les fichiers et dossiers de ce serveur, ainsi que leur contenu.',
        'file_update' => 'Permet à l’utilisateur de modifier les fichiers et dossiers du serveur.',
        'file_delete' => 'Permet à l’utilisateur de supprimer des fichiers et des dossiers.',
        'file_archive' => 'Permet à l’utilisateur de créer des archives et de décompresser les archives existantes.',
        'file_sftp' => 'Permet à l’utilisateur d’effectuer les actions ci-dessus sur les fichiers avec un client SFTP.',
        'allocation_read' => 'Donne accès aux pages de gestion des allocations du serveur.',
        'allocation_update' => 'Permet à l’utilisateur de modifier les allocations du serveur.',
        'database_create' => 'Permet à l’utilisateur de créer une base de données pour le serveur.',
        'database_read' => 'Permet à l’utilisateur de voir les bases de données du serveur.',
        'database_update' => 'Permet à l’utilisateur de modifier une base de données. Sans la permission « Voir le mot de passe », il ne pourra pas modifier le mot de passe.',
        'database_delete' => 'Permet à l’utilisateur de supprimer une base de données.',
        'database_view_password' => 'Permet à l’utilisateur de voir le mot de passe d’une base de données.',
        'schedule_create' => 'Permet à l’utilisateur de créer une tâche planifiée pour le serveur.',
        'schedule_read' => 'Permet à l’utilisateur de voir les tâches planifiées d’un serveur.',
        'schedule_update' => 'Permet à l’utilisateur de modifier une tâche planifiée existante.',
        'schedule_delete' => 'Permet à l’utilisateur de supprimer une tâche planifiée du serveur.',
    ],
];
