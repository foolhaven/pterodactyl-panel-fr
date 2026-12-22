<?php

declare(strict_types=1);

namespace Foolhaven\TraductionFr;

use Pterodactyl\Contracts\Users\CreatesUsers;
use Pterodactyl\Models\User;

/**
 * Décorateur de la création de comptes : un compte créé sans langue (API application,
 * « php artisan p:user:make ») prend la langue par défaut du Panel (APP_LOCALE) au lieu de
 * l'anglais fixé par le modèle User. Une langue explicitement demandée est toujours respectée.
 * Si APP_LOCALE n'est pas une langue installée, l'entrée n'est pas modifiée.
 */
final class LangueParDefaut implements CreatesUsers
{
    public function __construct(private readonly CreatesUsers $interieur) {}

    /** @param  array<string, mixed>  $input */
    public function create(array $input): User
    {
        $langue = $input['language'] ?? null;
        $vide = ! is_string($langue) || trim($langue) === '';

        if ($vide) {
            $defaut = config('app.locale');
            if (is_string($defaut) && array_key_exists($defaut, (new User)->getAvailableLanguages())) {
                $input['language'] = $defaut;
            }
        }

        return $this->interieur->create($input);
    }
}
