<?php

namespace App\Http\Controllers;

use App\Models\AdminRate;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class AdminRateController extends Controller
{
    /**
     * Get the current admin rate
     */
    public function index(): JsonResponse
    {
        $adminRate = AdminRate::first();

        if (!$adminRate) {
            return response()->json([
                'message' => 'Admin rate not found',
                'rate' => null,
            ], 404);
        }

        return response()->json([
            'rate' => (float) $adminRate->rate,
            'updated_at' => $adminRate->updated_at,
        ]);
    }

    /**
     * Update the admin rate
     */
    public function update(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'rate' => 'required|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        AdminRate::updateRate((float) $request->input('rate'));

        return response()->json([
            'message' => 'Admin rate updated successfully',
            'rate' => (float) $request->input('rate'),
        ]);
    }
}
