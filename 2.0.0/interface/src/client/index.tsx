import { definePterodactylExtension } from '@pterodactyl/sdk';
import { demarrerTraducteur } from './traducteur';

/**
 * Le cœur du Panel 2.x écrit presque tous les textes de l'interface en dur en anglais et le SDK ne
 * permet pas de les remplacer proprement : cette extension les traduit dans la page affichée
 * (voir traducteur.ts). Elle ne démarre que si le Panel est en français (balise html lang="fr"),
 * c'est-à-dire quand le compte a choisi « Français » ou que APP_LOCALE=fr.
 */
export default definePterodactylExtension({
    setup() {
        demarrerTraducteur();
    },
});
