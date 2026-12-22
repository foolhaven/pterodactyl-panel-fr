<?php

return [
    'sign_in' => 'Se connecter',
    'go_to_login' => 'Aller à la connexion',
    'failed' => 'Aucun compte ne correspond à ces identifiants.',

    'forgot_password' => [
        'label' => 'Mot de passe oublié ?',
        'label_help' => 'Saisissez l’adresse e-mail de votre compte pour recevoir les instructions de réinitialisation du mot de passe.',
        'button' => 'Récupérer le compte',
    ],

    'reset_password' => [
        'button' => 'Réinitialiser et se connecter',
    ],

    'two_factor' => [
        'label' => 'Code de double authentification',
        'label_help' => 'Ce compte exige une seconde étape d’authentification. Saisissez le code généré par votre appareil pour terminer la connexion.',
        'checkpoint_failed' => 'Le code de double authentification est invalide.',
    ],

    'throttle' => 'Trop de tentatives de connexion. Réessayez dans :seconds secondes.',
    'password_requirements' => 'Le mot de passe doit contenir au moins 8 caractères et être propre à ce site.',
    '2fa_must_be_enabled' => 'L’administrateur exige que la double authentification soit activée sur votre compte pour utiliser le Panel.',
];
