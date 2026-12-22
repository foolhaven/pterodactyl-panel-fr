<?php

return [
    'email' => [
        'title' => 'Modifier votre e-mail',
        'updated' => 'Votre adresse e-mail a été mise à jour.',
    ],
    'password' => [
        'title' => 'Changer votre mot de passe',
        'requirements' => 'Votre nouveau mot de passe doit contenir au moins 8 caractères.',
        'updated' => 'Votre mot de passe a été mis à jour.',
    ],
    'two_factor' => [
        'button' => 'Configurer la double authentification',
        'disabled' => 'La double authentification a été désactivée sur votre compte. Aucun code ne vous sera plus demandé à la connexion.',
        'enabled' => 'La double authentification est activée sur votre compte ! Désormais, le code généré par votre appareil vous sera demandé à chaque connexion.',
        'invalid' => 'Le code fourni est invalide.',
        'setup' => [
            'title' => 'Configurer la double authentification',
            'help' => 'Impossible de scanner le code ? Saisissez le code ci-dessous dans votre application :',
            'field' => 'Saisir le code',
        ],
        'disable' => [
            'title' => 'Désactiver la double authentification',
            'field' => 'Saisir le code',
        ],
    ],
];
