<?php

declare(strict_types=1);

// Traduction française (Pterodactyl Panel 2.0.0) — voir LICENSE.md pour la licence.
return [
    'validation' => [
        'fqdn_not_resolvable' => 'Le nom de domaine ou l’adresse IP fourni ne correspond à aucune adresse IP valide.',
        'fqdn_required_for_ssl' => 'Un nom de domaine complet pointant vers une adresse IP publique est nécessaire pour utiliser SSL sur ce nœud.',
    ],
    'notices' => [
        'allocations_added' => 'Les allocations ont été ajoutées à ce nœud.',
        'node_deleted' => 'Le nœud a été retiré du Panel.',
        'location_required' => 'Vous devez configurer au moins un emplacement avant d’ajouter un nœud à ce Panel.',
        'node_created' => 'Le nouveau nœud a été créé. Vous pouvez configurer automatiquement le démon sur cette machine depuis l’onglet « Configuration ». Avant d’ajouter des serveurs, vous devez attribuer au moins une adresse IP et un port.',
        'node_updated' => 'Les informations du nœud ont été mises à jour. Si des réglages du démon ont changé, redémarrez-le pour les appliquer.',
        'unallocated_deleted' => 'Tous les ports non attribués de <code>:ip</code> ont été supprimés.',
    ],
];
