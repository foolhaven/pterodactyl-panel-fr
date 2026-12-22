<?php

declare(strict_types=1);

// Traduction française (Pterodactyl Panel 2.0.0) — voir LICENSE.md pour la licence.
return [
    'exceptions' => [
        'no_new_default_allocation' => 'Vous essayez de supprimer l’allocation par défaut de ce serveur, mais aucune autre allocation ne peut la remplacer.',
        'skipping_install_script' => 'Ce serveur est configuré pour ignorer le script d’installation de son egg. La réinstallation n’est pas disponible tant que ce réglage est actif.',
        'marked_as_failed' => 'Ce serveur est marqué comme ayant échoué à une installation précédente. Son état ne peut pas être modifié dans cette situation.',
        'bad_variable' => 'Erreur de validation sur la variable :name.',
        'daemon_exception' => 'Une exception est survenue lors de la communication avec le démon (code de réponse HTTP/:code). Elle a été enregistrée. (request id : :request_id)',
        'default_allocation_not_found' => 'L’allocation par défaut demandée ne fait pas partie des allocations de ce serveur.',
    ],
    'alerts' => [
        'startup_changed' => 'La configuration de démarrage de ce serveur a été mise à jour. Si son nest ou son egg a changé, une réinstallation est en cours.',
        'server_deleted' => 'Le serveur a été supprimé du système.',
        'server_created' => 'Le serveur a été créé dans le Panel. Laissez quelques minutes au démon pour terminer son installation.',
        'build_updated' => 'Les ressources de ce serveur ont été mises à jour. Certaines modifications nécessitent un redémarrage.',
        'suspension_toggled' => 'L’état de suspension du serveur est maintenant : :status.',
        'rebuild_on_boot' => 'Le conteneur Docker de ce serveur sera reconstruit au prochain démarrage.',
        'install_toggled' => 'L’état d’installation de ce serveur a été inversé.',
        'server_reinstalled' => 'La réinstallation de ce serveur a été mise en file d’attente et commence maintenant.',
        'details_updated' => 'Les informations du serveur ont été mises à jour.',
        'docker_image_updated' => 'L’image Docker par défaut de ce serveur a été changée. Un redémarrage est nécessaire pour l’appliquer.',
        'node_required' => 'Vous devez configurer au moins un nœud avant d’ajouter un serveur à ce Panel.',
        'transfer_nodes_required' => 'Vous devez configurer au moins deux nœuds pour transférer des serveurs.',
        'transfer_started' => 'Le transfert du serveur a commencé.',
        'transfer_not_viable' => 'Le nœud choisi ne dispose pas de l’espace disque ou de la mémoire nécessaires pour accueillir ce serveur.',
    ],
];
