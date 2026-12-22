<?php

/**
 * Contient toutes les chaînes de traduction des événements du journal d'activité.
 * Elles doivent être regroupées par l'espace de noms ou la valeur principale
 * de l'événement, en mettant le reste du nom en minuscules sous forme de clé.
 */
return [
    'auth' => [
        'fail' => 'Échec de connexion',
        'success' => 'Connexion',
        'password-reset' => 'Mot de passe réinitialisé',
        'reset-password' => 'Demande de réinitialisation du mot de passe',
        'checkpoint' => 'Double authentification demandée',
        'recovery-token' => 'Code de récupération de double authentification utilisé',
        'token' => 'Double authentification validée',
        'ip-blocked' => 'Requête bloquée depuis une adresse IP non autorisée pour :identifier',
        'sftp' => [
            'fail' => 'Échec de connexion SFTP',
        ],
    ],
    'user' => [
        'user' => [
            'create' => 'Nouvel utilisateur :email créé',
        ],
        'account' => [
            'email-changed' => 'E-mail modifié de :old en :new',
            'password-changed' => 'Mot de passe modifié',
        ],
        'api-key' => [
            'create' => 'Nouvelle clé API :identifier créée',
            'delete' => 'Clé API :identifier supprimée',
        ],
        'ssh-key' => [
            'create' => 'Clé SSH :fingerprint ajoutée au compte',
            'delete' => 'Clé SSH :fingerprint retirée du compte',
        ],
        'two-factor' => [
            'create' => 'Double authentification activée',
            'delete' => 'Double authentification désactivée',
        ],
    ],
    'server' => [
        'reinstall' => 'Serveur réinstallé',
        'console' => [
            'command' => 'Commande « :command » exécutée sur le serveur',
        ],
        'power' => [
            'start' => 'Serveur démarré',
            'stop' => 'Serveur arrêté',
            'restart' => 'Serveur redémarré',
            'kill' => 'Processus du serveur tué',
        ],
        'backup' => [
            'download' => 'Sauvegarde :name téléchargée',
            'delete' => 'Sauvegarde :name supprimée',
            'restore' => 'Sauvegarde :name restaurée (fichiers supprimés : :truncate)',
            'restore-complete' => 'Restauration de la sauvegarde :name terminée',
            'restore-failed' => 'Échec de la restauration de la sauvegarde :name',
            'start' => 'Nouvelle sauvegarde :name lancée',
            'complete' => 'Sauvegarde :name marquée comme terminée',
            'fail' => 'Sauvegarde :name marquée comme échouée',
            'lock' => 'Sauvegarde :name verrouillée',
            'unlock' => 'Sauvegarde :name déverrouillée',
        ],
        'database' => [
            'create' => 'Nouvelle base de données :name créée',
            'rotate-password' => 'Mot de passe de la base de données :name changé',
            'delete' => 'Base de données :name supprimée',
        ],
        'file' => [
            'compress_one' => ':directory:files.0 compressé',
            'compress_other' => ':count fichiers compressés dans :directory',
            'read' => 'Contenu de :file consulté',
            'copy' => 'Copie de :file créée',
            'create-directory' => 'Dossier :directory:name créé',
            'decompress' => ':files décompressé dans :directory',
            'delete_one' => ':directory:files.0 supprimé',
            'delete_other' => ':count fichiers supprimés dans :directory',
            'download' => ':file téléchargé',
            'pull' => 'Fichier distant téléchargé depuis :url vers :directory',
            'rename_one' => ':directory:files.0.from renommé en :directory:files.0.to',
            'rename_other' => ':count fichiers renommés dans :directory',
            'write' => 'Nouveau contenu écrit dans :file',
            'upload' => 'Envoi de fichier commencé',
            'uploaded' => ':directory:file envoyé',
        ],
        'sftp' => [
            'denied' => 'Accès SFTP bloqué faute de permissions',
            'create_one' => ':files.0 créé',
            'create_other' => ':count nouveaux fichiers créés',
            'write_one' => 'Contenu de :files.0 modifié',
            'write_other' => 'Contenu de :count fichiers modifié',
            'delete_one' => ':files.0 supprimé',
            'delete_other' => ':count fichiers supprimés',
            'create-directory_one' => 'Dossier :files.0 créé',
            'create-directory_other' => ':count dossiers créés',
            'rename_one' => ':files.0.from renommé en :files.0.to',
            'rename_other' => ':count fichiers renommés ou déplacés',
        ],
        'allocation' => [
            'create' => ':allocation ajoutée au serveur',
            'notes' => 'Notes de :allocation modifiées de « :old » en « :new »',
            'primary' => ':allocation définie comme allocation principale du serveur',
            'delete' => 'Allocation :allocation supprimée',
        ],
        'schedule' => [
            'create' => 'Tâche planifiée :name créée',
            'update' => 'Tâche planifiée :name modifiée',
            'execute' => 'Tâche planifiée :name exécutée manuellement',
            'delete' => 'Tâche planifiée :name supprimée',
        ],
        'task' => [
            'create' => 'Nouvelle action « :action » créée pour la tâche planifiée :name',
            'update' => 'Action « :action » de la tâche planifiée :name modifiée',
            'delete' => 'Action de la tâche planifiée :name supprimée',
        ],
        'settings' => [
            'rename' => 'Serveur renommé de :old en :new',
            'description' => 'Description du serveur modifiée de :old en :new',
        ],
        'startup' => [
            'edit' => 'Variable :variable modifiée de « :old » en « :new »',
            'image' => 'Image Docker du serveur modifiée de :old en :new',
        ],
        'subuser' => [
            'create' => ':email ajouté comme sous-utilisateur',
            'update' => 'Permissions du sous-utilisateur :email modifiées',
            'delete' => ':email retiré des sous-utilisateurs',
        ],
    ],
];
