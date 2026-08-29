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

type SavedCollege = {
  id: string;
  collegeId: string;
  college: College;
  createdAt: string;
};

export default function SavedCollegesPage() {
  const [savedColleges, setSavedColleges] = useState<SavedCollege[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState<string | null>(null);

  // Fetch saved colleges
  async function fetchSavedColleges() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/saved-colleges", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(
          result.message || "Unable to load saved colleges"
        );
        return;
      }

      setSavedColleges(result.data || []);
    } catch (error) {
      console.error("Saved colleges error:", error);
      setError("Unable to load saved colleges");
    } finally {
      setLoading(false);
    }
  }

  // Load saved colleges when page opens
  useEffect(() => {
    fetchSavedColleges();
  }, []);

  // Remove saved college
  async function handleRemove(collegeId: string) {
    try {
      setRemovingId(collegeId);

      const response = await fetch(
        `/api/saved-colleges/${collegeId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        alert(
          result.message || "Failed to remove college"
        );
        return;
      }

      // Remove immediately from UI
      setSavedColleges((previous) =>
        previous.filter(
          (saved) => saved.collegeId !== collegeId
        )
      );
    } catch (error) {
      console.error(
        "Remove saved college error:",
        error
      );

      alert("Something went wrong");
    } finally {
      setRemovingId(null);
    }
  }

  // Loading
  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-6 py-12">
        <div className="mx-auto max-w-7xl">
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />

            <p className="text-lg font-medium text-gray-600">
              Loading your saved colleges...
            </p>
          </div>
        </div>
      </main>
    );
  }

  // Error
  if (error) {
    return (
      <main className="min-h-screen bg-gray-50 px-6 py-12">
        <div className="mx-auto max-w-2xl rounded-2xl border border-red-200 bg-red-50 p-10 text-center">
          <div className="text-5xl">⚠️</div>

          <h1 className="mt-4 text-2xl font-bold text-red-800">
            Unable to load saved colleges
          </h1>

          <p className="mt-2 text-red-600">
            {error}
          </p>

          <button
            onClick={fetchSavedColleges}
            className="mt-6 rounded-lg bg-black px-6 py-3 font-bold text-white transition hover:bg-gray-800"
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <section className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-10">
          <div className="mb-3 inline-flex items-center rounded-full bg-red-100 px-4 py-2 text-sm font-bold text-red-700">
            ❤️ Your Collection
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-gray-950">
            Saved Colleges
          </h1>

          <p className="mt-3 max-w-2xl text-lg text-gray-600">
            Keep track of the colleges you're interested in
            and compare them whenever you're ready.
          </p>

          {/* Saved Count */}
          {savedColleges.length > 0 && (
            <div className="mt-5 inline-flex rounded-lg bg-white px-4 py-3 text-sm font-bold shadow-sm">
              {savedColleges.length}{" "}
              {savedColleges.length === 1
                ? "College"
                : "Colleges"}{" "}
              Saved
            </div>
          )}
        </div>

        {/* Empty State */}
        {savedColleges.length === 0 ? (
          <div className="rounded-2xl bg-white px-6 py-16 text-center shadow-sm">

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-4xl">
              ❤️
            </div>

            <h2 className="mt-6 text-2xl font-bold text-gray-900">
              No saved colleges yet
            </h2>

            <p className="mx-auto mt-3 max-w-md text-gray-500">
              When you find a college you like, save it here
              so you can easily come back to it later.
            </p>

            <Link
              href="/"
              className="mt-7 inline-block rounded-lg bg-black px-6 py-3 font-bold text-white shadow-md transition hover:bg-gray-800"
            >
              Explore Colleges
            </Link>
          </div>
        ) : (

          /* College Grid */
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

            {savedColleges.map((saved) => {
              const college = saved.college;

              return (
                <div
                  key={saved.id}
                  className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                >

                  {/* Top */}
                  <div className="border-b bg-gradient-to-br from-blue-50 to-white p-6">
                    <div className="flex items-start justify-between gap-4">

                      <div>
                        <h2 className="text-xl font-extrabold text-gray-950">
                          {college.name}
                        </h2>

                        <p className="mt-2 text-sm font-medium text-gray-600">
                          📍 {college.location}
                        </p>
                      </div>

                      {/* Rating */}
                      <div className="shrink-0 rounded-lg bg-white px-3 py-2 text-sm font-bold shadow-sm">
                        ⭐ {college.rating}
                      </div>

                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-6">

                    {/* Fees + Rating */}
                    <div className="grid grid-cols-2 gap-3">

                      <div className="rounded-lg bg-gray-50 p-4">
                        <p className="text-xs font-medium text-gray-500">
                          FEES
                        </p>

                        <p className="mt-1 font-bold text-gray-900">
                          ₹
                          {college.fees.toLocaleString(
                            "en-IN"
                          )}
                        </p>
                      </div>

                      <div className="rounded-lg bg-gray-50 p-4">
                        <p className="text-xs font-medium text-gray-500">
                          RATING
                        </p>

                        <p className="mt-1 font-bold text-gray-900">
                          ⭐ {college.rating}
                        </p>
                      </div>

                    </div>

                    {/* Overview */}
                    <p className="mt-5 line-clamp-3 text-sm leading-6 text-gray-600">
                      {college.overview}
                    </p>

                    {/* Buttons */}
                    <div className="mt-6 flex gap-3">

                      {/* View Details */}
                      <Link
                        href={`/colleges/${college.id}`}
                        className="flex-1 rounded-lg bg-black px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-gray-800"
                      >
                        View Details
                      </Link>

                      {/* Remove */}
                      <button
                        onClick={() =>
                          handleRemove(college.id)
                        }
                        disabled={
                          removingId === college.id
                        }
                        className="rounded-lg border border-red-200 px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {removingId === college.id
                          ? "Removing..."
                          : "Remove"}
                      </button>

                    </div>

                  </div>
                </div>
              );
            })}

          </div>
        )}

      </section>
    </main>
  );
}