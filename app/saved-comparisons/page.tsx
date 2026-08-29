"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type SavedComparison = {
  id: string;
  collegeIds: string[];
  createdAt: string;
};

type College = {
  id: string;
  name: string;
  location: string;
  fees: number;
  rating: number;
};

type ComparisonWithColleges = SavedComparison & {
  colleges: College[];
};

export default function SavedComparisonsPage() {
  const router = useRouter();

  const [comparisons, setComparisons] = useState<
    ComparisonWithColleges[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [deletingId, setDeletingId] = useState<string | null>(
    null
  );

  // -----------------------------------------
  // Fetch saved comparisons
  // -----------------------------------------
  useEffect(() => {
    async function fetchSavedComparisons() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "/api/saved-comparisons",
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        const result = await response.json();

        // Not logged in
        if (response.status === 401) {
          router.push("/login");
          return;
        }

        if (!response.ok || !result.success) {
          throw new Error(
            result.message ||
              "Failed to fetch saved comparisons"
          );
        }

        const savedComparisons: SavedComparison[] =
          result.data;

        // Fetch college details for every comparison
        const comparisonsWithColleges =
          await Promise.all(
            savedComparisons.map(
              async (comparison) => {
                const collegeResults =
                  await Promise.all(
                    comparison.collegeIds.map(
                      async (collegeId) => {
                        try {
                          const collegeResponse =
                            await fetch(
                              `/api/colleges/${collegeId}`,
                              {
                                cache: "no-store",
                              }
                            );

                          const collegeResult =
                            await collegeResponse.json();

                          if (
                            !collegeResponse.ok ||
                            !collegeResult.success
                          ) {
                            return null;
                          }

                          return collegeResult.data;
                        } catch (error) {
                          console.error(
                            "College fetch error:",
                            error
                          );

                          return null;
                        }
                      }
                    )
                  );

                return {
                  ...comparison,
                  colleges:
                    collegeResults.filter(
                      (
                        college
                      ): college is College =>
                        college !== null
                    ),
                };
              }
            )
          );

        setComparisons(
          comparisonsWithColleges
        );
      } catch (error) {
        console.error(
          "Saved comparisons error:",
          error
        );

        setError(
          "Unable to load saved comparisons"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchSavedComparisons();
  }, [router]);

  // -----------------------------------------
  // Open comparison
  // -----------------------------------------
  function handleOpenComparison(
    comparison: ComparisonWithColleges
  ) {
    if (comparison.colleges.length < 2) {
      alert(
        "This comparison cannot be opened because some colleges are no longer available."
      );
      return;
    }

    const ids = comparison.colleges
      .map((college) => college.id)
      .join(",");

    router.push(`/compare?ids=${ids}`);
  }

  // -----------------------------------------
  // Delete saved comparison
  // -----------------------------------------
  async function handleDeleteComparison(
    comparisonId: string
  ) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this saved comparison?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(comparisonId);

      const response = await fetch(
        `/api/saved-comparisons/${comparisonId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        if (response.status === 401) {
          router.push("/login");
          return;
        }

        alert(
          result.message ||
            "Failed to delete comparison"
        );

        return;
      }

      // Remove deleted comparison from UI
      setComparisons((previous) =>
        previous.filter(
          (comparison) =>
            comparison.id !== comparisonId
        )
      );
    } catch (error) {
      console.error(
        "Delete comparison error:",
        error
      );

      alert(
        "Unable to delete comparison. Please try again."
      );
    } finally {
      setDeletingId(null);
    }
  }

  // -----------------------------------------
  // Loading
  // -----------------------------------------
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="rounded-2xl bg-white px-10 py-12 text-center shadow-sm">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />

          <p className="mt-5 text-lg font-semibold text-gray-800">
            Loading saved comparisons...
          </p>

          <p className="mt-1 text-sm text-gray-500">
            Fetching your saved comparisons
          </p>
        </div>
      </main>
    );
  }

  // -----------------------------------------
  // Error
  // -----------------------------------------
  if (error) {
    return (
      <main className="min-h-screen bg-gray-50 p-6">
        <div className="mx-auto max-w-4xl rounded-2xl bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl">
            ⚠️
          </div>

          <p className="mt-4 text-red-600">
            {error}
          </p>

          <button
            onClick={() => router.push("/")}
            className="mt-5 rounded-xl bg-black px-6 py-3 font-bold text-white transition hover:bg-gray-800"
          >
            Explore Colleges
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <section className="mx-auto max-w-7xl px-6 py-10">

        {/* ===================================== */}
        {/* Header */}
        {/* ===================================== */}

        <div className="mb-8 rounded-2xl bg-white p-6 shadow-sm">

          <button
            onClick={() => router.back()}
            className="mb-5 text-sm font-semibold text-gray-600 transition hover:text-black"
          >
            ← Back
          </button>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

            <div>
              <div className="mb-3 inline-flex rounded-full bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700">
                📊 Saved Comparisons
              </div>

              <h1 className="text-3xl font-extrabold text-gray-950">
                Saved Comparisons
              </h1>

              <p className="mt-2 text-gray-500">
                View and manage your saved college comparisons.
              </p>
            </div>

            <button
              onClick={() => router.push("/")}
              className="rounded-xl bg-black px-5 py-3 font-bold text-white transition hover:bg-gray-800"
            >
              + Compare Colleges
            </button>

          </div>

        </div>

        {/* ===================================== */}
        {/* Empty State */}
        {/* ===================================== */}

        {comparisons.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-4xl">
              📊
            </div>

            <h2 className="mt-5 text-2xl font-extrabold text-gray-900">
              No saved comparisons
            </h2>

            <p className="mx-auto mt-2 max-w-md text-gray-500">
              Compare 2 or 3 colleges and save your
              comparison to see it here.
            </p>

            <button
              onClick={() => router.push("/")}
              className="mt-6 rounded-xl bg-black px-6 py-3 font-bold text-white transition hover:bg-gray-800"
            >
              Compare Colleges
            </button>

          </div>
        ) : (

          /* ===================================== */
          /* Saved Comparisons List */
          /* ===================================== */

          <div className="space-y-6">

            {comparisons.map(
              (comparison, index) => (

                <div
                  key={comparison.id}
                  className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
                >

                  {/* ===================================== */}
                  {/* Comparison Header */}
                  {/* ===================================== */}

                  <div className="mb-6 flex flex-col justify-between gap-4 border-b pb-5 sm:flex-row sm:items-center">

                    <div>
                      <div className="flex items-center gap-3">

                        <h2 className="text-xl font-extrabold text-gray-900">
                          Comparison #
                          {comparisons.length - index}
                        </h2>

                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                          {comparison.colleges.length} Colleges
                        </span>

                      </div>

                      <p className="mt-2 text-sm text-gray-500">
                        Saved on{" "}
                        {new Date(
                          comparison.createdAt
                        ).toLocaleDateString(
                          "en-IN",
                          {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          }
                        )}
                      </p>
                    </div>

                    {/* Actions */}

                    <div className="flex flex-col gap-2 sm:flex-row">

                      {/* View Comparison */}

                      <button
                        onClick={() =>
                          handleOpenComparison(
                            comparison
                          )
                        }
                        disabled={
                          comparison.colleges.length < 2
                        }
                        className="rounded-xl bg-black px-5 py-2.5 font-bold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        View Comparison →
                      </button>

                      {/* Delete */}

                      <button
                        onClick={() =>
                          handleDeleteComparison(
                            comparison.id
                          )
                        }
                        disabled={
                          deletingId === comparison.id
                        }
                        className="rounded-xl border border-red-200 bg-red-50 px-5 py-2.5 font-bold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {deletingId === comparison.id
                          ? "Deleting..."
                          : "🗑 Delete"}
                      </button>

                    </div>

                  </div>

                  {/* ===================================== */}
                  {/* College Cards */}
                  {/* ===================================== */}

                  {comparison.colleges.length === 0 ? (

                    <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-gray-500">
                      <p className="text-lg">
                        🏫
                      </p>

                      <p className="mt-2">
                        College information is no longer available.
                      </p>
                    </div>

                  ) : (

                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">

                      {comparison.colleges.map(
                        (college) => (

                          <div
                            key={college.id}
                            className="rounded-xl border border-gray-200 p-5 transition hover:border-blue-300 hover:shadow-sm"
                          >

                            {/* College Name */}

                            <h3 className="text-lg font-extrabold text-gray-900">
                              {college.name}
                            </h3>

                            {/* Location */}

                            <p className="mt-2 text-sm font-medium text-gray-500">
                              📍 {college.location}
                            </p>

                            {/* Fees + Rating */}

                            <div className="mt-4 grid grid-cols-2 gap-3">

                              <div className="rounded-lg bg-gray-50 p-3">

                                <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
                                  Fees
                                </p>

                                <p className="mt-1 text-sm font-extrabold text-gray-900">
                                  ₹
                                  {college.fees.toLocaleString(
                                    "en-IN"
                                  )}
                                </p>

                              </div>

                              <div className="rounded-lg bg-gray-50 p-3">

                                <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
                                  Rating
                                </p>

                                <p className="mt-1 text-sm font-extrabold text-gray-900">
                                  ⭐ {college.rating}
                                </p>

                              </div>

                            </div>

                            {/* View College */}

                            <button
                              onClick={() =>
                                router.push(
                                  `/colleges/${college.id}`
                                )
                              }
                              className="mt-4 w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-bold text-gray-700 transition hover:border-black hover:bg-gray-50 hover:text-black"
                            >
                              View College →
                            </button>

                          </div>

                        )
                      )}

                    </div>

                  )}

                </div>

              )
            )}

          </div>

        )}

      </section>
    </main>
  );
}