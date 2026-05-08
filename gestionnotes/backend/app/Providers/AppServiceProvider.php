<?php

namespace App\Providers;

use App\Models\Note;
use Carbon\Carbon;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Carbon::setLocale(config('app.locale', 'fr'));

        Route::bind('note', function (string $value) {
            $user = auth()->user();
            if (! $user) {
                abort(401);
            }

            return Note::query()
                ->where('user_id', $user->id)
                ->whereKey($value)
                ->firstOrFail();
        });
    }
}
