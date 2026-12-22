<?php

return [
    'notices' => [
        'created' => 'Le nouveau nest :name a été créé.',
        'deleted' => 'Le nest demandé a été supprimé du Panel.',
        'updated' => 'Les options de configuration du nest ont été mises à jour.',
    ],
    'eggs' => [
        'notices' => [
            'imported' => 'Cet egg et ses variables ont été importés.',
            'updated_via_import' => 'Cet egg a été mis à jour à partir du fichier fourni.',
            'deleted' => 'L’egg demandé a été supprimé du Panel.',
            'updated' => 'La configuration de l’egg a été mise à jour.',
            'script_updated' => 'Le script d’installation de l’egg a été mis à jour ; il s’exécutera à chaque installation de serveur.',
            'egg_created' => 'Le nouvel egg a bien été créé. Redémarrez les démons en marche pour appliquer ce nouvel egg.',
        ],
    ],
    'variables' => [
        'notices' => [
            'variable_deleted' => 'La variable « :variable » a été supprimée ; elle ne sera plus disponible pour les serveurs une fois reconstruits.',
            'variable_updated' => 'La variable « :variable » a été mise à jour. Reconstruisez les serveurs qui l’utilisent pour appliquer les modifications.',
            'variable_created' => 'La nouvelle variable a été créée et attribuée à cet egg.',
        ],
    ],
];
