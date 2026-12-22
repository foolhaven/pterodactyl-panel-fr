<?php

declare(strict_types=1);

// Traduction française (Pterodactyl Panel 2.0.0) — voir LICENSE.md pour la licence.
return [
    'location' => [
        'no_location_found' => 'Aucun enregistrement ne correspond au code court indiqué.',
        'ask_short' => 'Code court de l’emplacement',
        'ask_long' => 'Description de l’emplacement',
        'created' => 'Nouvel emplacement (:name) créé avec l’ID :id.',
        'deleted' => 'L’emplacement demandé a bien été supprimé.',
    ],
    'user' => [
        'search_users' => 'Saisissez un nom d’utilisateur, un ID d’utilisateur ou une adresse e-mail',
        'select_search_user' => 'ID de l’utilisateur à supprimer (saisissez « 0 » pour relancer la recherche)',
        'deleted' => 'L’utilisateur a bien été supprimé du Panel.',
        'confirm_delete' => 'Voulez-vous vraiment supprimer cet utilisateur du Panel ?',
        'no_users_found' => 'Aucun utilisateur ne correspond au terme recherché.',
        'multiple_found' => 'Plusieurs comptes correspondent à l’utilisateur indiqué : suppression impossible à cause de l’option --no-interaction.',
        'ask_admin' => 'Cet utilisateur est-il administrateur ?',
        'ask_email' => 'Adresse e-mail',
        'ask_username' => 'Nom d’utilisateur',
        'ask_name_first' => 'Prénom',
        'ask_name_last' => 'Nom',
        'ask_password' => 'Mot de passe',
        'ask_password_tip' => 'Pour créer un compte avec un mot de passe aléatoire envoyé par e-mail à l’utilisateur, relancez cette commande (CTRL+C) en ajoutant l’option `--no-password`.',
        'ask_password_help' => 'Le mot de passe doit contenir au moins 8 caractères.',
        '2fa_help_text' => [
            'Cette commande désactive la double authentification du compte d’un utilisateur, si elle est activée. Elle ne doit servir qu’à récupérer un compte dont l’utilisateur est verrouillé.',
            'Si ce n’est pas ce que vous vouliez faire, appuyez sur CTRL+C pour quitter.',
        ],
        '2fa_disabled' => 'La double authentification a été désactivée pour :email.',
    ],
    'schedule' => [
        'output_line' => 'Lancement de la première action de la tâche planifiée `:schedule` (:hash).',
    ],
    'maintenance' => [
        'deleting_service_backup' => 'Suppression du fichier de sauvegarde de service :file.',
    ],
    'server' => [
        'rebuild_failed' => 'La demande de reconstruction de « :name » (#:id) sur le nœud « :node » a échoué : :message',
        'reinstall' => [
            'failed' => 'La demande de réinstallation de « :name » (#:id) sur le nœud « :node » a échoué : :message',
            'confirm' => 'Vous allez réinstaller un groupe de serveurs. Voulez-vous continuer ?',
        ],
        'power' => [
            'confirm' => 'Vous allez effectuer l’action « :action » sur :count serveurs. Voulez-vous continuer ?',
            'action_failed' => 'La demande d’action d’alimentation pour « :name » (#:id) sur le nœud « :node » a échoué : :message',
        ],
    ],
    'environment' => [
        'mail' => [
            'ask_smtp_host' => 'Hôte SMTP (par ex. smtp.gmail.com)',
            'ask_smtp_port' => 'Port SMTP',
            'ask_smtp_username' => 'Nom d’utilisateur SMTP',
            'ask_smtp_password' => 'Mot de passe SMTP',
            'ask_mailgun_domain' => 'Domaine Mailgun',
            'ask_mailgun_endpoint' => 'Point d’accès Mailgun',
            'ask_mailgun_secret' => 'Secret Mailgun',
            'ask_mandrill_secret' => 'Secret Mandrill',
            'ask_postmark_username' => 'Clé API Postmark',
            'ask_driver' => 'Quel pilote utiliser pour l’envoi des e-mails ?',
            'ask_mail_from' => 'Adresse e-mail d’expédition des e-mails',
            'ask_mail_name' => 'Nom d’expéditeur affiché dans les e-mails',
            'ask_encryption' => 'Méthode de chiffrement à utiliser',
        ],
    ],
];
