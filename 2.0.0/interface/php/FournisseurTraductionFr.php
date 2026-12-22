<?php

declare(strict_types=1);

namespace Foolhaven\TraductionFr;

use Pterodactyl\Contracts\Users\CreatesUsers;
use Pterodactyl\Extensions\ExtensionProvider;

/**
 * Partie PHP de l'extension « traduction-fr » : le français devient la langue par défaut des
 * nouveaux comptes (voir LangueParDefaut). Rien d'autre n'est modifié ; l'anglais reste disponible.
 */
final class FournisseurTraductionFr extends ExtensionProvider
{
    public function register(): void {}

    public function boot(): void
    {
        $this->wrapAction(CreatesUsers::class, fn (CreatesUsers $interieur): CreatesUsers => new LangueParDefaut($interieur));
    }
}
