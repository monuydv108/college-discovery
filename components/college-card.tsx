"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type College = {
  id: string;
  name: string;
  location: string;
  fees: number;
  rating: number;
  overview: string;
};

type CollegeCardProps = {
  college: College;
  isCompared: boolean;
  onCompareChange: (collegeId: string) => void;
};

export default function CollegeCard({
  college,
  isCompared,
  onCompareChange,
}: CollegeCardProps) {
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [checkingSaved, setCheckingSaved] = useState(true);

  // =========================================
  // CHECK WHETHER COLLEGE IS ALREADY SAVED
  // =========================================

  useEffect(() => {
    async function checkSavedCollege() {
      try {
        const response = await fetch(
          "/api/saved-colleges",
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        if (!response.ok) {
          setSaved(false);
          return;
        }

        const result = await response.json();

        if (
          !result.success ||
          !Array.isArray(result.data)
        ) {
          setSaved(false);
          return;
        }

        const alreadySaved = result.data.some(
          (item: { collegeId: string }) =>
            item.collegeId === college.id
        );

        setSaved(alreadySaved);
      } catch (error) {
        console.error(
          "Check saved college error:",
          error
        );

        setSaved(false);
      } finally {
        setCheckingSaved(false);
      }
    }

    checkSavedCollege();
  }, [college.id]);

  // =========================================
  // SAVE / REMOVE COLLEGE
  // =========================================

  async function handleSave() {
    if (saving || checkingSaved) {
      return;
    }

    try {
      setSaving(true);

      // =====================================
      // SAVE COLLEGE
      // =====================================

      if (!saved) {
        const response = await fetch(
          "/api/saved-colleges",
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              collegeId: college.id,
            }),
          }
        );

        const result = await response.json();

        if (
          !response.ok ||
          !result.success
        ) {
          alert(
            result.message ||
              "Failed to save college"
          );

          return;
        }

        setSaved(true);
      }

      // =====================================
      // REMOVE COLLEGE
      // =====================================

      else {
        const response = await fetch(
          `/api/saved-colleges/${college.id}`,
          {
            method: "DELETE",
            credentials: "include",
          }
        );

        const result = await response.json();

        if (
          !response.ok ||
          !result.success
        ) {
          alert(
            result.message ||
              "Failed to remove college"
          );

          return;
        }

        setSaved(false);
      }
    } catch (error) {
      console.error(
        "Save college error:",
        error
      );

      alert("Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">

      {/* =====================================
          HEADER
      ===================================== */}

      <div className="relative border-b bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-5">

        {/* College Information */}

        <div className="pr-14">
          <h2 className="break-words text-xl font-extrabold leading-tight text-gray-950">
            {college.name}
          </h2>

          <p className="mt-2 break-words text-sm font-medium text-gray-600">
            📍 {college.location}
          </p>
        </div>

        {/* =====================================
            HEART SAVE BUTTON
        ===================================== */}

        <button
          type="button"
          onClick={handleSave}
          disabled={
            saving || checkingSaved
          }
          title={
            saved
              ? "Remove from saved colleges"
              : "Save college"
          }
          aria-label={
            saved
              ? "Remove from saved colleges"
              : "Save college"
          }
          className={`absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border text-2xl shadow-sm transition duration-200 ${
            saved
              ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
              : "border-gray-200 bg-white text-gray-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          } disabled:cursor-not-allowed disabled:opacity-60`}
        >
          {checkingSaved
            ? "⋯"
            : saving
            ? "⋯"
            : saved
            ? "♥"
            : "♡"}
        </button>
      </div>

      {/* =====================================
          CARD CONTENT
      ===================================== */}

      <div className="flex flex-1 flex-col p-5">

        {/* =====================================
            FEES + RATING
        ===================================== */}

        <div className="mb-5 grid grid-cols-2 gap-3">

          {/* Fees */}

          <div className="rounded-xl bg-gray-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
              Fees
            </p>

            <p className="mt-1 break-words font-extrabold text-gray-900">
              ₹
              {college.fees.toLocaleString(
                "en-IN"
              )}
            </p>
          </div>

          {/* Rating */}

          <div className="rounded-xl bg-gray-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
              Rating
            </p>

            <p className="mt-1 font-extrabold text-gray-900">
              ⭐ {college.rating}
            </p>
          </div>
        </div>

        {/* =====================================
            OVERVIEW
        ===================================== */}

        <p className="mb-5 line-clamp-3 text-sm leading-6 text-gray-600">
          {college.overview}
        </p>

        {/* =====================================
            BUTTONS
        ===================================== */}

        <div className="mt-auto">

          {/* View Details */}

          <Link
            href={`/colleges/${college.id}`}
            className="block w-full rounded-xl bg-black px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-gray-800"
          >
            View Details →
          </Link>

          {/* Compare */}

          <button
            type="button"
            onClick={() =>
              onCompareChange(college.id)
            }
            className={`mt-3 flex w-full items-center justify-center gap-3 rounded-xl border px-4 py-3 text-sm font-bold transition duration-200 ${
              isCompared
                ? "border-blue-600 bg-blue-600 text-white shadow-sm hover:bg-blue-700"
                : "border-gray-300 bg-white text-gray-700 hover:border-blue-500 hover:bg-blue-50 hover:text-blue-700"
            }`}
          >
            {/* Checkbox-style indicator */}

            <span
              className={`flex h-5 w-5 items-center justify-center rounded border text-xs font-extrabold ${
                isCompared
                  ? "border-white bg-white text-blue-600"
                  : "border-gray-400 bg-white text-transparent"
              }`}
            >
              ✓
            </span>

            {isCompared
              ? "Selected for Compare"
              : "Compare College"}
          </button>
        </div>
      </div>
    </div>
  );
}