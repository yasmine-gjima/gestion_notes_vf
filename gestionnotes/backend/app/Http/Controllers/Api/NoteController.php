<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreNoteRequest;
use App\Http\Requests\UpdateNoteRequest;
use App\Models\Note;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NoteController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $notes = $request->user()
            ->notes()
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (Note $note) => $this->notePayload($note));

        return response()->json(['data' => $notes]);
    }

    public function store(StoreNoteRequest $request): JsonResponse
    {
        $note = $request->user()->notes()->create($request->validated());

        return response()->json([
            'message' => 'Note créée.',
            'data' => $this->notePayload($note),
        ], 201);
    }

    public function update(UpdateNoteRequest $request, Note $note): JsonResponse
    {
        $note->update($request->validated());

        return response()->json([
            'message' => 'Note mise à jour.',
            'data' => $this->notePayload($note->fresh()),
        ]);
    }

    public function destroy(Note $note): JsonResponse
    {
        $note->delete();

        return response()->json(['message' => 'Note supprimée.']);
    }

    /**
     * @return array<string, mixed>
     */
    private function notePayload(Note $note): array
    {
        return [
            'id' => $note->id,
            'title' => $note->title,
            'content' => $note->content,
            'priority' => $note->priority,
            'created_at' => $note->created_at?->toIso8601String(),
            'created_at_formatted' => $note->created_at?->locale('fr')->translatedFormat('j F Y'),
            'updated_at' => $note->updated_at?->toIso8601String(),
        ];
    }
}
