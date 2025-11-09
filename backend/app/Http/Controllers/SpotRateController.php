<?php

namespace App\Http\Controllers;

use App\Models\HistoricalSpotRate;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class SpotRateController extends Controller
{
    /**
     * Get all historical spot rates
     */
    public function index(): JsonResponse
    {
        $rates = HistoricalSpotRate::orderBy('rate_date', 'desc')->get();

        return response()->json([
            'rates' => $rates->map(fn($rate) => [
                'id' => $rate->id,
                'rate_date' => $rate->rate_date->format('Y-m-d'),
                'rate' => (float) $rate->rate,
                'created_at' => $rate->created_at,
            ]),
        ]);
    }

    /**
     * Get spot rate for a specific date
     */
    public function show(string $date): JsonResponse
    {
        $rate = HistoricalSpotRate::where('rate_date', $date)->first();

        if (!$rate) {
            return response()->json([
                'message' => "No spot rate found for date: {$date}",
                'rate' => null,
            ], 404);
        }

        return response()->json([
            'rate_date' => $rate->rate_date->format('Y-m-d'),
            'rate' => (float) $rate->rate,
            'created_at' => $rate->created_at,
        ]);
    }

    /**
     * Create or update a spot rate for a date
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'rate_date' => 'required|date',
            'rate' => 'required|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $spotRate = HistoricalSpotRate::setRateForDate(
            $request->input('rate_date'),
            (float) $request->input('rate')
        );

        return response()->json([
            'message' => 'Spot rate saved successfully',
            'rate' => [
                'id' => $spotRate->id,
                'rate_date' => $spotRate->rate_date->format('Y-m-d'),
                'rate' => (float) $spotRate->rate,
                'created_at' => $spotRate->created_at,
            ],
        ], 201);
    }

    /**
     * Delete a spot rate
     */
    public function destroy(int $id): JsonResponse
    {
        $rate = HistoricalSpotRate::find($id);

        if (!$rate) {
            return response()->json([
                'message' => 'Spot rate not found',
            ], 404);
        }

        $rate->delete();

        return response()->json([
            'message' => 'Spot rate deleted successfully',
        ]);
    }
}
