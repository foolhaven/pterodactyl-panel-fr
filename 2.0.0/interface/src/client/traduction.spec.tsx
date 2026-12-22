import { cleanup } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { ExtensionSetupContext } from '@pterodactyl/sdk';
import extension from './index';
import { traduire, traduireDate, traduireDuree, traduireLimite, traduireOctets } from './traducteur';

afterEach(() => cleanup());

it('traduit les dates affichées par dayjs', () => {
    expect(traduireDate('Nov 6, 2026')).toBe('6 nov. 2026');
    expect(traduireDate('Nov 6, 2026 18:05')).toBe('6 nov. 2026 à 18:05');
    expect(traduireDate('Fri, November 6, 2026 06:05:09')).toBe('ven. 6 novembre 2026 à 06:05:09');
    expect(traduireDate('Nov 6th at 6:05PM')).toBe('6 nov. à 18:05');
    expect(traduireDate('Java 21')).toBeNull();
    expect(traduireDate('Node 1')).toBeNull();
});

it('traduit les durées relatives', () => {
    expect(traduireDuree('an hour ago')).toBe('il y a une heure');
    expect(traduireDuree('3 days ago')).toBe('il y a 3 jours');
    expect(traduireDuree('a few seconds ago')).toBe('il y a quelques secondes');
    expect(traduireDuree('in 2 minutes')).toBe('dans 2 minutes');
    expect(traduireDuree('3 days')).toBeNull();
});

it('traduit les octets et les limites des cartes de serveurs', () => {
    expect(traduireOctets('1 Bytes')).toBe('1 octet');
    expect(traduireOctets('2 Bytes')).toBe('2 octets');
    expect(traduireOctets('512 Bytes')).toBe('512 octets');
    expect(traduireOctets('1.5 Bytes')).toBe('1.5 octet');
    expect(traduireOctets('2 GiB')).toBeNull();
    expect(traduire('0 Bytes')).toBe('0 octet');
    expect(traduire('2 Bytes')).toBe('2 octets');
    expect(traduire('3 MiB')).toBeNull();
    expect(traduire('of Unlimited')).toBe('sur Illimité');
    expect(traduire('of 12 GiB')).toBe('sur 12 GiB');
    expect(traduire('of 2 GiB')).toBe('sur 2 GiB');
    expect(traduire('of 100 %')).toBe('sur 100 %');
    expect(traduire('of 0 Bytes')).toBe('sur 0 octet');
    expect(traduireLimite('of the servers')).toBeNull();
    expect(traduire('of course')).toBeNull();
});

it('ne produit jamais de nombre à partir d’un texte sans correspondance', () => {
    expect(traduire('-16742.800000071526')).toBeNull();
    expect(traduire('16742.8')).toBeNull();
});

it('traduit l’administration et la console', () => {
    expect(traduire('Nodes')).toBe('Nœuds');
    expect(traduire('Start')).toBe('Démarrer');
    expect(traduire('Forcibly stopping a server can lead to data corruption.')).toBe(
        'Forcer l’arrêt d’un serveur peut corrompre des données.',
    );
    expect(traduire('Create a directory mount that can be attached to servers.')).toBe(
        'Créez un montage de dossier qui pourra être rattaché à des serveurs.',
    );
});

it('traduit un texte exact du dictionnaire, en gardant les espaces de bord', () => {
    expect(traduire('Clear filters')).toBe('Effacer les filtres');
    expect(traduire('  Create Database ')).toBe(' Créer la base de données ');
});

it('traduit les textes à valeurs variables', () => {
    expect(traduire('2 of 3 backups have been created for this server.')).toBe(
        '2 sur 3 sauvegardes ont été créées pour ce serveur.',
    );
    expect(traduire('Edit Survie')).toBe('Modifier Survie');
    expect(traduire('Admin · Mount · Données')).toBe('Administration · Montage · Données');
    expect(traduire('Unable to create mount')).toBe('Impossible de créer le montage');
});

it('laisse intact un texte inconnu ou saisi par un utilisateur', () => {
    expect(traduire('Mon serveur Survie')).toBeNull();
    expect(traduire('42')).toBeNull();
});

it('démarre le traducteur seulement si la page est en français', () => {
    document.documentElement.lang = 'en';
    document.body.innerHTML = '<button id="b">Start</button>';
    extension.setup({} as unknown as ExtensionSetupContext);
    expect(document.getElementById('b')!.textContent).toBe('Start');
});

it('traduit la page quand le Panel est en français', async () => {
    vi.resetModules();
    document.documentElement.lang = 'fr';
    document.body.innerHTML = '<button id="b">Start</button><input id="i" placeholder="Search servers">';
    const { demarrerTraducteur } = await import('./traducteur');
    demarrerTraducteur();
    expect(document.getElementById('b')!.textContent).toBe('Démarrer');
});
