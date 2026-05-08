<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Comptes de démonstration (à changer en production).
     * - demo@example.com  → DemoNotes2026!
     * - test@example.com  → TestNotes2026!
     */
    public function run(): void
    {
        $demo = User::factory()->create([
            'name' => 'Utilisateur démo',
            'email' => 'demo@example.com',
            'password' => 'DemoNotes2026!',
        ]);

        $demo->notes()->createMany([
            [
                'title' => 'Bienvenue sur vos notes',
                'content' => 'Connectez-vous et gérez vos idées comme des post-it.',
                'priority' => 'low',
            ],
            [
                'title' => 'Rappel cours CPI2',
                'content' => 'Préparer la démonstration du projet web.',
                'priority' => 'medium',
            ],
            [
                'title' => 'Urgent : rendu projet',
                'content' => 'Vérifier les validations API et les messages utilisateur.',
                'priority' => 'high',
            ],
        ]);

        $test = User::factory()->create([
            'name' => 'Utilisateur test',
            'email' => 'test@example.com',
            'password' => 'TestNotes2026!',
        ]);

        $test->notes()->createMany([
            [
                'title' => 'Compte test — note 1',
                'content' => 'Données d’exemple pour le compte test@example.com.',
                'priority' => 'low',
            ],
            [
                'title' => 'Check-list rapide',
                'content' => '• Export JSON/CSV\n• Thème clair/sombre\n• Modale de suppression',
                'priority' => 'medium',
            ],
        ]);
    }
}
