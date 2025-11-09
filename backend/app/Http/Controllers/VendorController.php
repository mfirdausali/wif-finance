<?php

namespace App\Http\Controllers;

use App\Models\Vendor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class VendorController extends Controller
{
    /**
     * Get all vendors
     */
    public function index(): JsonResponse
    {
        $vendors = Vendor::orderBy('name')->get();

        return response()->json([
            'vendors' => $vendors,
        ]);
    }

    /**
     * Get a specific vendor
     */
    public function show(int $id): JsonResponse
    {
        $vendor = Vendor::find($id);

        if (!$vendor) {
            return response()->json([
                'message' => 'Vendor not found',
            ], 404);
        }

        return response()->json([
            'vendor' => $vendor,
        ]);
    }

    /**
     * Create a new vendor
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'country' => 'nullable|string|max:2',
            'contact_email' => 'nullable|email|max:255',
            'contact_phone' => 'nullable|string|max:50',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $vendor = Vendor::create($request->only([
            'name',
            'country',
            'contact_email',
            'contact_phone',
        ]));

        return response()->json([
            'message' => 'Vendor created successfully',
            'vendor' => $vendor,
        ], 201);
    }

    /**
     * Update a vendor
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $vendor = Vendor::find($id);

        if (!$vendor) {
            return response()->json([
                'message' => 'Vendor not found',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|required|string|max:255',
            'country' => 'nullable|string|max:2',
            'contact_email' => 'nullable|email|max:255',
            'contact_phone' => 'nullable|string|max:50',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $vendor->update($request->only([
            'name',
            'country',
            'contact_email',
            'contact_phone',
        ]));

        return response()->json([
            'message' => 'Vendor updated successfully',
            'vendor' => $vendor,
        ]);
    }

    /**
     * Delete a vendor
     */
    public function destroy(int $id): JsonResponse
    {
        $vendor = Vendor::find($id);

        if (!$vendor) {
            return response()->json([
                'message' => 'Vendor not found',
            ], 404);
        }

        $vendor->delete();

        return response()->json([
            'message' => 'Vendor deleted successfully',
        ]);
    }
}
